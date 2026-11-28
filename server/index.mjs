import './env.mjs';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import {
  db, databaseType, nowIso, recordNotification, seedDemoAccounts, seedOwner, writePickupEvent,
} from './database.mjs';
import {
  authenticate,
  clearSessionCookie,
  createOtpChallenge,
  HttpError,
  normalizePhone,
  removeSession,
  requireUser,
  sessionCookie,
  smsProviderStatus,
  verifyOtpChallenge,
} from './auth.mjs';
import { sendPickupMessage, sendWhatsAppText, whatsappStatus } from './whatsapp.mjs';

const adminPhone = normalizePhone(process.env.ADMIN_PHONE || '9999999999');
const demoMode = process.env.DEMO_MODE === 'true';
if (demoMode) await seedDemoAccounts();
else await seedOwner(adminPhone);

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const publicRoot = resolve(import.meta.dirname, '..', 'public');
const activeStatuses = ['new', 'assigned', 'accepted', 'on_the_way', 'picked_up'];
const pendingStatuses = ['new', 'assigned', 'accepted', 'on_the_way'];
const completedStatuses = ['picked_up', 'godown_received'];
const exceptionStatuses = [
  'not_picked', 'customer_cancelled', 'parcel_not_ready', 'vehicle_issue',
  'rate_issue', 'wrong_location', 'other_issue',
];
const issueReasons = [
  'customer_unavailable', 'parcel_not_ready', 'vehicle_delayed', 'staff_issue',
  'location_issue', 'rate_issue', 'customer_cancelled', 'other',
];
const pickupRoles = ['driver', 'pickup_staff'];
const managementRoles = ['owner', 'supervisor'];
const operationalRoles = ['owner', 'supervisor', 'booking_staff'];
const shopMatchSql = databaseType === 'postgresql'
  ? "strpos(lower(COALESCE(u.firm_name, '')), lower(?)) > 0 OR strpos(lower(u.name), lower(?)) > 0"
  : "instr(lower(COALESCE(u.firm_name, '')), lower(?)) > 0 OR instr(lower(u.name), lower(?)) > 0";

function userView(row) {
  if (!row) return null;
  return {
    id: row.id,
    phone: row.phone,
    name: row.name,
    role: row.role,
    status: row.status,
    firmName: row.firm_name || null,
    area: row.area || null,
    landmark: row.landmark || null,
    routeId: row.route_id || null,
    regularCustomer: Boolean(row.regular_customer),
    usualPickupTime: row.usual_pickup_time || null,
    averageBoxes: row.average_boxes ?? null,
    category: row.category || null,
    primaryStaffId: row.primary_staff_id || null,
    backupStaffId: row.backup_staff_id || null,
    paymentType: row.payment_type || null,
    notes: row.notes || null,
    createdAt: row.created_at,
  };
}

function pickupView(row) {
  return {
    id: row.id,
    bookingId: row.booking_id,
    branchCode: row.branch_code,
    customerId: row.customer_id,
    customerName: row.customer_name,
    firmName: row.firm_name,
    customerPhone: row.customer_phone,
    area: row.area,
    landmark: row.landmark,
    routeId: row.route_id,
    routeName: row.route_name || null,
    assignedStaffId: row.assigned_staff_id,
    assignedStaffName: row.staff_name || null,
    assignedStaffPhone: row.staff_phone || null,
    boxes: row.boxes,
    approximateWeight: row.approximate_weight,
    destination: row.destination,
    promisedAt: row.promised_at,
    urgency: row.urgency,
    remarks: row.remarks,
    status: row.status,
    actualBoxes: row.actual_boxes,
    receivedBoxes: row.received_boxes,
    mismatch: Boolean(row.mismatch),
    issueReason: row.issue_reason,
    issueNotes: row.issue_notes,
    estimatedFreightValue: row.estimated_freight_value,
    complaint: row.complaint,
    correctiveAction: row.corrective_action,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    acceptedAt: row.accepted_at,
    onTheWayAt: row.on_the_way_at,
    pickedUpAt: row.picked_up_at,
    receivedAt: row.received_at,
  };
}

const pickupSelect = `
  SELECT p.*, p.estimated_freight_value, p.complaint, p.corrective_action,
    u.name AS customer_name, u.firm_name, u.phone AS customer_phone,
    r.name AS route_name, s.name AS staff_name, s.phone AS staff_phone
  FROM pickups p
  JOIN users u ON u.id = p.customer_id
  LEFT JOIN routes r ON r.id = p.route_id
  LEFT JOIN users s ON s.id = p.assigned_staff_id
`;

async function reportCustomerActivity(pickups, shopFilter) {
  const customers = await db.prepare(`
    SELECT u.id, u.name, u.firm_name, u.area, u.regular_customer,
      (SELECT MAX(p.created_at) FROM pickups p WHERE p.customer_id = u.id) AS last_booking_at
    FROM users u
    WHERE u.role = 'customer' AND u.status = 'approved'
      AND (? = '' OR ${shopMatchSql})
    ORDER BY lower(COALESCE(u.firm_name, u.name)), lower(u.name)
  `).all(shopFilter, shopFilter, shopFilter);
  const activityByCustomer = new Map();
  for (const pickup of pickups) {
    let activity = activityByCustomer.get(pickup.customerId);
    if (!activity) {
      activity = {
        bookings: 0,
        bookedBoxes: 0,
        pickedBoxes: 0,
        receivedBoxes: 0,
        lastBookingInPeriod: null,
        lastBookingStatus: null,
      };
      activityByCustomer.set(pickup.customerId, activity);
    }
    activity.bookings++;
    activity.bookedBoxes += pickup.boxes;
    if (['picked_up', 'godown_received'].includes(pickup.status)) {
      activity.pickedBoxes += pickup.actualBoxes ?? 0;
    }
    if (pickup.status === 'godown_received') activity.receivedBoxes += pickup.receivedBoxes ?? 0;
    if (!activity.lastBookingInPeriod || pickup.createdAt > activity.lastBookingInPeriod) {
      activity.lastBookingInPeriod = pickup.createdAt;
      activity.lastBookingStatus = pickup.status;
    }
  }
  return customers.map((customer) => {
    const activity = activityByCustomer.get(customer.id);
    return {
      customerId: customer.id,
      customerName: customer.name,
      firmName: customer.firm_name,
      area: customer.area,
      regularCustomer: Boolean(customer.regular_customer),
      bookings: activity?.bookings || 0,
      bookedBoxes: activity?.bookedBoxes || 0,
      pickedBoxes: activity?.pickedBoxes || 0,
      receivedBoxes: activity?.receivedBoxes || 0,
      lastBookingInPeriod: activity?.lastBookingInPeriod || null,
      lastBookingStatus: activity?.lastBookingStatus || null,
      lastBookingAt: customer.last_booking_at || null,
    };
  });
}

async function getPickup(id) {
  return db.prepare(`${pickupSelect} WHERE p.id = ?`).get(id);
}

function parseDate(value, field = 'date') {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) throw new HttpError(400, `Enter a valid ${field}.`, 'invalid_date');
  return date.toISOString();
}

function requiredText(value, label, max = 200) {
  const text = String(value || '').trim();
  if (!text || text.length > max) throw new HttpError(400, `${label} is required (maximum ${max} characters).`, 'invalid_input');
  return text;
}

function canSeePickup(user, row) {
  return ['owner', 'supervisor', 'booking_staff', 'godown_staff'].includes(user.role)
    || (user.role === 'customer' && row.customer_id === user.id)
    || (pickupRoles.includes(user.role) && row.assigned_staff_id === user.id);
}

function ensureSameOrigin(request) {
  const origin = request.headers.origin;
  if (origin && new URL(origin).host !== request.headers.host) {
    throw new HttpError(403, 'Cross-origin requests are not allowed.', 'origin_rejected');
  }
}

function clientIp(request) {
  if (process.env.VERCEL) {
    const forwardedFor = String(request.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (forwardedFor) return forwardedFor;
  }
  return request.socket.remoteAddress || 'unknown';
}

async function readJson(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 32 * 1024) throw new HttpError(413, 'Request is too large.', 'body_too_large');
    chunks.push(chunk);
  }
  if (!length) {
    request.rawBody = Buffer.alloc(0);
    return {};
  }
  request.rawBody = Buffer.concat(chunks);
  try {
    return JSON.parse(request.rawBody.toString('utf8'));
  } catch {
    throw new HttpError(400, 'Request body must be valid JSON.', 'invalid_json');
  }
}

function sendJson(response, status, value, extraHeaders = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  response.end(JSON.stringify(value));
}

function dateInAnantapur(value = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(value);
  const part = Object.fromEntries(parts.map(({ type, value: partValue }) => [type, partValue]));
  return `${part.year}-${part.month}-${part.day}`;
}

function reportPickupIsLate(pickup) {
  const promisedAt = Date.parse(pickup.promisedAt);
  if (completedStatuses.includes(pickup.status)) {
    return Date.parse(pickup.pickedUpAt || pickup.updatedAt) > promisedAt;
  }
  return pendingStatuses.includes(pickup.status) && promisedAt < Date.now();
}

function writeAudit(userId, action, details) {
  console.log(JSON.stringify({ type: 'audit', at: nowIso(), actorId: userId, action, details }));
}

function validWhatsAppSignature(request) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  const signature = request.headers['x-hub-signature-256'];
  if (!secret || typeof signature !== 'string' || !request.rawBody) return false;
  const expected = `sha256=${createHmac('sha256', secret).update(request.rawBody).digest('hex')}`;
  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(signature);
  return expectedBuffer.length === suppliedBuffer.length && timingSafeEqual(expectedBuffer, suppliedBuffer);
}

async function processWhatsAppWebhook(payload) {
  const messages = [];
  for (const entry of payload.entry || []) {
    for (const change of entry.changes || []) {
      for (const message of change.value?.messages || []) messages.push(message);
    }
  }
  for (const message of messages) {
    if (!message.id || message.type !== 'text') continue;
    if (await db.prepare('SELECT message_id FROM whatsapp_webhook_events WHERE message_id = ?').get(message.id)) continue;
    let phone;
    try {
      phone = normalizePhone(message.from);
    } catch (error) {
      console.warn('Ignoring WhatsApp message with invalid sender phone:', message.id, error.message);
      continue;
    }
    const customer = await db.prepare(`
      SELECT * FROM users WHERE phone = ? AND role = 'customer' AND status = 'approved'
    `).get(phone);
    if (!customer) {
      await db.prepare('INSERT OR IGNORE INTO whatsapp_webhook_events (message_id, received_at) VALUES (?, ?)')
        .run(message.id, nowIso());
      await recordNotification({
        eventType: 'inbound_unknown_customer', status: 'needs_review',
        details: `WhatsApp pickup request from an unregistered or unapproved phone ending ${phone.slice(-4)}.`,
      });
      continue;
    }
    const text = String(message.text?.body || '').trim();
    const command = text.match(/^(?:pickup|pick\s*up)(?:\s+(\d{1,4}))?$/i);
    if (!command) {
      await db.prepare('INSERT OR IGNORE INTO whatsapp_webhook_events (message_id, received_at) VALUES (?, ?)')
        .run(message.id, nowIso());
      await sendWhatsAppText(phone, 'To request a pickup, reply PICKUP followed by the number of boxes, for example: PICKUP 4.', null, customer.id, 'pickup_instructions');
      continue;
    }
    const boxes = Number(command[1] || customer.average_boxes || 0);
    if (!boxes) {
      await db.prepare('INSERT OR IGNORE INTO whatsapp_webhook_events (message_id, received_at) VALUES (?, ?)')
        .run(message.id, nowIso());
      await sendWhatsAppText(phone, 'Please send the number of boxes, for example: PICKUP 4.', null, customer.id, 'pickup_box_count_required');
      continue;
    }
    const assignedStaffId = customer.primary_staff_id || (
      customer.route_id
        ? (await db.prepare('SELECT primary_staff_id FROM routes WHERE id = ?').get(customer.route_id))?.primary_staff_id
        : null
    );
    const promisedAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const created = await createPickupRecord({
      customerId: customer.id,
      createdBy: customer.id,
      input: {
        area: customer.area, landmark: customer.landmark, boxes, promisedAt,
        urgency: 'normal', remarks: 'Requested through official WhatsApp.',
      },
      assignedStaffId,
      routeId: customer.route_id,
      customer,
      webhookMessageId: message.id,
    });
    if (created.duplicate) continue;
    const textDelivery = await sendWhatsAppText(
      phone,
      `HANUMANN pickup booked: ${created.bookingId}. ${boxes} boxes at ${customer.area}. Expected pickup within about one hour.`,
      created.pickup.id,
      customer.id,
      'booking_webhook_confirmation'
    );
    if (textDelivery.status !== 'sent') {
      console.warn('WhatsApp booking was saved but confirmation was not delivered:', created.bookingId, textDelivery.status);
    }
  }
}

async function createPickupRecord({ customerId, createdBy, input, assignedStaffId, routeId, customer, webhookMessageId = null }) {
  const boxes = Number(input.boxes);
  if (!Number.isInteger(boxes) || boxes < 1 || boxes > 10000) {
    throw new HttpError(400, 'Enter a number of boxes from 1 to 10,000.', 'invalid_boxes');
  }
  const promisedAt = parseDate(input.promisedAt, 'promised pickup time');
  const urgency = input.urgency === 'urgent' ? 'urgent' : 'normal';
  const id = randomUUID();
  const branch = 'ATP';
  const datePart = dateInAnantapur().replaceAll('-', '').slice(2);
  return db.withTransaction(async () => {
    if (databaseType === 'postgresql') {
      await db.prepare('SELECT pg_advisory_xact_lock(hashtext(?))').get(`pickup:${branch}:${datePart}`);
    }
    if (webhookMessageId) {
      const event = await db.prepare(`
        INSERT OR IGNORE INTO whatsapp_webhook_events (message_id, received_at) VALUES (?, ?)
      `).run(webhookMessageId, nowIso());
      if (!event.changes) {
        return { duplicate: true, pickup: null, bookingId: null };
      }
    }
    const sequenceResult = await db.prepare(`
      SELECT COUNT(*) AS count FROM pickups
      WHERE branch_code = ? AND booking_id LIKE ?
    `).get(branch, `PU-${datePart}-%`);
    const sequence = Number(sequenceResult.count) + 1;
    const bookingId = `PU-${datePart}-${String(sequence).padStart(3, '0')}.${branch}`;
    const status = assignedStaffId ? 'assigned' : 'new';
    const createdAt = nowIso();
    await db.prepare(`
      INSERT INTO pickups (
        id, booking_id, branch_code, customer_id, created_by, area, landmark, route_id,
        assigned_staff_id, boxes, approximate_weight, destination, promised_at, urgency,
        remarks, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, bookingId, branch, customerId, createdBy,
      requiredText(input.area || customer.area, 'Pickup area', 100),
      String(input.landmark ?? customer.landmark ?? '').trim().slice(0, 200) || null,
      routeId || null, assignedStaffId || null, boxes,
      input.approximateWeight === '' || input.approximateWeight == null ? null : Number(input.approximateWeight),
      String(input.destination || '').trim().slice(0, 200) || null,
      promisedAt, urgency, String(input.remarks || '').trim().slice(0, 500) || null,
      status, createdAt, createdAt
    );
    await writePickupEvent(id, createdBy, 'booking_created', { bookingId, assignedStaffId: assignedStaffId || null });
    if (assignedStaffId) {
      await recordNotification({
        userId: assignedStaffId, pickupId: id, channel: 'in_app',
        eventType: 'booking_assigned', status: 'created', details: `Pickup ${bookingId} is assigned to you.`,
      });
    }
    return { pickup: await getPickup(id), bookingId };
  });
}

async function notify(pickup, eventType) {
  try {
    return await sendPickupMessage(pickup, eventType);
  } catch (error) {
    console.error('WhatsApp notification failed:', error);
    await recordNotification({
      userId: pickup.customer_id, pickupId: pickup.id,
      eventType, status: 'failed', details: error.message || 'Unknown WhatsApp delivery error.',
    });
    return { status: 'failed', message: 'The operation was saved, but WhatsApp notification failed.' };
  }
}

function makeRoute(pattern, method, handler, roles = []) {
  return { pattern, method, handler, roles };
}

const routes = [
  makeRoute(/^\/api\/health$/, 'GET', async () => ({
    status: 'ok',
    branch: 'Anantapur',
    database: databaseType,
    phoneOtp: smsProviderStatus(),
    demoMode,
    whatsapp: whatsappStatus(),
  })),
  makeRoute(/^\/api\/auth\/otp\/request$/, 'POST', async ({ body, request }) => ({
    status: 200,
    data: await createOtpChallenge(body, clientIp(request)),
  })),
  makeRoute(/^\/api\/auth\/otp\/verify$/, 'POST', async ({ body }) => {
    const result = await verifyOtpChallenge(body);
    if (result.authenticated) {
      return {
        status: 200, data: { authenticated: true, user: result.user },
        headers: { 'Set-Cookie': sessionCookie(result.session.token) },
      };
    }
    return { status: 201, data: result };
  }),
  makeRoute(/^\/api\/auth\/logout$/, 'POST', async ({ request }) => {
    await removeSession(request);
    return { status: 200, data: { signedOut: true }, headers: { 'Set-Cookie': clearSessionCookie() } };
  }),
  makeRoute(/^\/api\/me$/, 'GET', async ({ user }) => ({
    user: user ? userView(await db.prepare('SELECT * FROM users WHERE id = ?').get(user.id)) : null,
  })),
  makeRoute(/^\/api\/dashboard$/, 'GET', async ({ user }) => {
    const isCustomer = user.role === 'customer';
    const isPickup = pickupRoles.includes(user.role);
    const where = isCustomer ? 'WHERE p.customer_id = ?'
      : isPickup ? "WHERE (p.assigned_staff_id = ? OR (p.status = 'new' AND p.assigned_staff_id IS NULL))"
        : '';
    const rows = await db.prepare(`${pickupSelect} ${where} ORDER BY p.created_at DESC LIMIT 200`)
      .all(...(isCustomer || isPickup ? [user.id] : []));
    const pickups = rows.map(pickupView);
    const today = dateInAnantapur();
    const todayRows = pickups.filter((pickup) => dateInAnantapur(new Date(pickup.createdAt)) === today);
    const open = todayRows.filter((pickup) => activeStatuses.includes(pickup.status));
    const lateRows = todayRows.filter((pickup) => activeStatuses.includes(pickup.status) && Date.parse(pickup.promisedAt) < Date.now());
    const exceptions = todayRows.filter((pickup) => exceptionStatuses.includes(pickup.status));
    const followUps = user.role === 'owner' ? (await db.prepare(`
      SELECT u.id, u.name, u.firm_name, u.phone, u.area, u.usual_pickup_time,
        MAX(p.created_at) AS last_pickup_at
      FROM users u LEFT JOIN pickups p ON p.customer_id = u.id
      WHERE u.role = 'customer' AND u.status = 'approved' AND u.regular_customer = 1
      GROUP BY u.id
      HAVING MAX(p.created_at) IS NULL OR MAX(p.created_at) < ?
      ORDER BY last_pickup_at ASC LIMIT 100
    `).all(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString())).map((customer) => ({
      id: customer.id, name: customer.name, firmName: customer.firm_name,
      phone: customer.phone, area: customer.area, usualPickupTime: customer.usual_pickup_time,
      lastPickupAt: customer.last_pickup_at,
    })) : undefined;
    return {
      user: userView(await db.prepare('SELECT * FROM users WHERE id = ?').get(user.id)),
      metrics: {
        total: todayRows.length,
        new: todayRows.filter((pickup) => pickup.status === 'new' || pickup.status === 'assigned').length,
        onTheWay: todayRows.filter((pickup) => pickup.status === 'on_the_way').length,
        pickedUp: todayRows.filter((pickup) => pickup.status === 'picked_up' || pickup.status === 'godown_received').length,
        godownReceived: todayRows.filter((pickup) => pickup.status === 'godown_received').length,
        pending: open.length,
        late: lateRows.length,
        missed: exceptions.length,
        onTimeRate: todayRows.filter((pickup) => ['picked_up', 'godown_received'].includes(pickup.status)).length
          ? Math.round(100 * todayRows.filter((pickup) => ['picked_up', 'godown_received'].includes(pickup.status)
            && Date.parse(pickup.pickedUpAt || pickup.updatedAt) <= Date.parse(pickup.promisedAt)).length
            / todayRows.filter((pickup) => ['picked_up', 'godown_received'].includes(pickup.status)).length)
          : null,
      },
      pickups,
      attention: user.role === 'owner'
        ? todayRows.filter((pickup) => exceptionStatuses.includes(pickup.status)
          || (activeStatuses.includes(pickup.status) && Date.parse(pickup.promisedAt) < Date.now()))
        : undefined,
      followUps,
    };
  }),
  makeRoute(/^\/api\/pickups$/, 'GET', async ({ user, url }) => {
    const status = url.searchParams.get('status');
    const day = url.searchParams.get('date');
    const conditions = [];
    const parameters = [];
    if (user.role === 'customer') {
      conditions.push('p.customer_id = ?');
      parameters.push(user.id);
    } else if (pickupRoles.includes(user.role)) {
      conditions.push("(p.assigned_staff_id = ? OR (p.status = 'new' AND p.assigned_staff_id IS NULL))");
      parameters.push(user.id);
    }
    if (status) {
      if (![...activeStatuses, ...exceptionStatuses, 'godown_received'].includes(status)) {
        throw new HttpError(400, 'Unknown pickup status.', 'invalid_status');
      }
      conditions.push('p.status = ?');
      parameters.push(status);
    }
    if (day) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new HttpError(400, 'Use YYYY-MM-DD for the date.', 'invalid_date');
      const dayStart = new Date(`${day}T00:00:00+05:30`).toISOString();
      const nextDay = new Date(Date.parse(dayStart) + 24 * 60 * 60 * 1000).toISOString();
      conditions.push('p.created_at >= ? AND p.created_at < ?');
      parameters.push(dayStart, nextDay);
    }
    const rows = await db.prepare(`${pickupSelect} ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''} ORDER BY p.created_at DESC LIMIT 500`)
      .all(...parameters);
    return { pickups: rows.map(pickupView) };
  }),
  makeRoute(/^\/api\/pickups$/, 'POST', async ({ user, body }) => {
    requireUser(user, ['customer', ...operationalRoles]);
    let customer;
    if (user.role === 'customer') {
      customer = await db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    } else {
      const customerId = requiredText(body.customerId, 'Customer', 100);
      customer = await db.prepare("SELECT * FROM users WHERE id = ? AND role = 'customer' AND status = 'approved'").get(customerId);
      if (!customer) throw new HttpError(404, 'Approved customer not found.', 'customer_not_found');
    }
    const routeId = body.routeId || customer.route_id || null;
    if (routeId && !await db.prepare('SELECT id FROM routes WHERE id = ?').get(routeId)) {
      throw new HttpError(400, 'Choose an existing route.', 'invalid_route');
    }
    let assignedStaffId = body.assignedStaffId || customer.primary_staff_id || null;
    if (routeId && !body.assignedStaffId && !customer.primary_staff_id) {
      assignedStaffId = (await db.prepare('SELECT primary_staff_id FROM routes WHERE id = ?').get(routeId))?.primary_staff_id || null;
    }
    if (assignedStaffId) {
      const staff = await db.prepare("SELECT id FROM users WHERE id = ? AND role IN ('driver','pickup_staff') AND status = 'approved'").get(assignedStaffId);
      if (!staff) throw new HttpError(400, 'Choose an approved pickup person.', 'invalid_staff');
    }
    if (body.approximateWeight !== '' && body.approximateWeight != null
      && (!Number.isFinite(Number(body.approximateWeight)) || Number(body.approximateWeight) < 0)) {
      throw new HttpError(400, 'Enter a valid non-negative estimated weight.', 'invalid_weight');
    }
    const created = await createPickupRecord({
      customerId: customer.id, createdBy: user.id, input: body,
      assignedStaffId, routeId, customer,
    });
    writeAudit(user.id, 'pickup_created', { bookingId: created.bookingId });
    const message = await notify(created.pickup, 'booking');
    return { status: 201, data: { pickup: pickupView(created.pickup), messageDelivery: message } };
  }, ['customer', ...operationalRoles]),
  makeRoute(/^\/api\/pickups\/([^/]+)\/action$/, 'POST', async ({ user, body, match }) => {
    const pickup = await db.prepare('SELECT * FROM pickups WHERE id = ?').get(decodeURIComponent(match[1]));
    if (!pickup) throw new HttpError(404, 'Pickup not found.', 'pickup_not_found');
    const action = String(body.action || '');
    const now = nowIso();
    await db.withTransaction(async () => {
      const latest = await db.prepare('SELECT * FROM pickups WHERE id = ?').get(pickup.id);
      if (!latest) throw new HttpError(404, 'Pickup not found.', 'pickup_not_found');
      if (action === 'cancel') {
        if (latest.customer_id !== user.id && !managementRoles.includes(user.role)) {
          throw new HttpError(403, 'Only the customer or branch management can cancel this pickup.', 'permission_denied');
        }
        if (!['new', 'assigned'].includes(latest.status)) {
          throw new HttpError(409, 'This pickup can no longer be cancelled.', 'invalid_transition');
        }
        await db.prepare("UPDATE pickups SET status = 'customer_cancelled', updated_at = ?, issue_reason = 'customer_cancelled' WHERE id = ?")
          .run(now, pickup.id);
      } else if (action === 'accept') {
        requireUser(user, pickupRoles);
        if (!['new', 'assigned'].includes(latest.status)) throw new HttpError(409, 'This pickup is not available to accept.', 'invalid_transition');
        if (latest.assigned_staff_id && latest.assigned_staff_id !== user.id) throw new HttpError(403, 'This pickup is assigned to another staff member.', 'wrong_assignee');
        const busy = await db.prepare(`
          SELECT booking_id FROM pickups
          WHERE assigned_staff_id = ? AND status IN ('accepted','on_the_way') AND id <> ?
          LIMIT 1
        `).get(user.id, pickup.id);
        if (busy) throw new HttpError(409, 'Complete your current pickup before accepting another.', 'staff_busy');
        await db.prepare("UPDATE pickups SET status = 'accepted', assigned_staff_id = ?, accepted_at = ?, updated_at = ? WHERE id = ?")
          .run(user.id, now, now, pickup.id);
      } else if (action === 'on_the_way') {
        requireUser(user, pickupRoles);
        if (latest.assigned_staff_id !== user.id || latest.status !== 'accepted') throw new HttpError(409, 'Accept this assigned pickup before starting the trip.', 'invalid_transition');
        await db.prepare("UPDATE pickups SET status = 'on_the_way', on_the_way_at = ?, updated_at = ? WHERE id = ?")
          .run(now, now, pickup.id);
      } else if (action === 'picked_up') {
        requireUser(user, pickupRoles);
        if (latest.assigned_staff_id !== user.id || latest.status !== 'on_the_way') throw new HttpError(409, 'Mark the vehicle on the way before confirming pickup.', 'invalid_transition');
        const actualBoxes = Number(body.actualBoxes);
        if (!Number.isInteger(actualBoxes) || actualBoxes < 0 || actualBoxes > 10000) {
          throw new HttpError(400, 'Enter the actual box count (0 to 10,000).', 'invalid_boxes');
        }
        await db.prepare("UPDATE pickups SET status = 'picked_up', actual_boxes = ?, picked_up_at = ?, updated_at = ? WHERE id = ?")
          .run(actualBoxes, now, now, pickup.id);
      } else if (action === 'godown_received') {
        requireUser(user, ['godown_staff', ...managementRoles]);
        if (latest.status !== 'picked_up') throw new HttpError(409, 'Only a picked-up parcel can be received at the godown.', 'invalid_transition');
        const receivedBoxes = Number(body.receivedBoxes);
        if (!Number.isInteger(receivedBoxes) || receivedBoxes < 0 || receivedBoxes > 10000) {
          throw new HttpError(400, 'Enter the received box count (0 to 10,000).', 'invalid_boxes');
        }
        const mismatch = receivedBoxes !== latest.actual_boxes;
        if (mismatch && !String(body.remarks || '').trim()) {
          throw new HttpError(400, 'Explain the box-count mismatch before confirming receipt.', 'mismatch_reason_required');
        }
        await db.prepare("UPDATE pickups SET status = 'godown_received', received_boxes = ?, mismatch = ?, received_at = ?, updated_at = ?, issue_notes = CASE WHEN ? THEN ? ELSE issue_notes END WHERE id = ?")
          .run(receivedBoxes, mismatch ? 1 : 0, now, now, mismatch ? 1 : 0, String(body.remarks || '').trim().slice(0, 500), pickup.id);
      } else if (action === 'issue') {
        requireUser(user, [...pickupRoles, ...operationalRoles]);
        if (latest.assigned_staff_id !== user.id && !operationalRoles.includes(user.role)) {
          throw new HttpError(403, 'Only the assigned pickup person or branch operations can report an issue.', 'wrong_assignee');
        }
        if (!activeStatuses.includes(latest.status)) throw new HttpError(409, 'This pickup cannot be marked as an issue now.', 'invalid_transition');
        const reason = String(body.reason || '');
        if (!issueReasons.includes(reason)) throw new HttpError(400, 'Choose a valid reason for the missed pickup.', 'invalid_issue_reason');
        const notes = String(body.notes || '').trim().slice(0, 500);
        if (reason === 'other' && !notes) throw new HttpError(400, 'Add a note when selecting Other.', 'issue_notes_required');
        const estimatedFreightValue = body.estimatedFreightValue === '' || body.estimatedFreightValue == null
          ? null : Number(body.estimatedFreightValue);
        if (estimatedFreightValue != null
          && (!Number.isFinite(estimatedFreightValue) || estimatedFreightValue < 0)) {
          throw new HttpError(400, 'Enter a valid non-negative estimated freight value.', 'invalid_freight_value');
        }
        const statusByReason = {
          customer_unavailable: 'not_picked', parcel_not_ready: 'parcel_not_ready',
          vehicle_delayed: 'vehicle_issue', staff_issue: 'vehicle_issue',
          location_issue: 'wrong_location', rate_issue: 'rate_issue',
          customer_cancelled: 'customer_cancelled', other: 'other_issue',
        };
        await db.prepare(`
          UPDATE pickups SET status = ?, issue_reason = ?, issue_notes = ?, responsible_staff_id = ?,
            estimated_freight_value = ?, complaint = ?, corrective_action = ?, updated_at = ?
          WHERE id = ?
        `).run(
          statusByReason[reason], reason, notes || null, latest.assigned_staff_id,
          estimatedFreightValue, String(body.complaint || '').trim().slice(0, 500) || null,
          String(body.correctiveAction || '').trim().slice(0, 500) || null, now, pickup.id
        );
      } else {
        throw new HttpError(400, 'Choose a supported pickup action.', 'invalid_action');
      }
      await writePickupEvent(pickup.id, user.id, action, {
        actualBoxes: body.actualBoxes, receivedBoxes: body.receivedBoxes,
        reason: body.reason, notes: body.notes || body.remarks,
        estimatedFreightValue: body.estimatedFreightValue,
      });
    });
    const updated = await getPickup(pickup.id);
    writeAudit(user.id, `pickup_${action}`, { bookingId: updated.booking_id });
    const eventType = action === 'on_the_way' ? 'on_the_way'
      : action === 'picked_up' ? 'picked_up'
        : action === 'godown_received' ? 'godown' : null;
    const messageDelivery = eventType ? await notify(updated, eventType) : null;
    return { pickup: pickupView(updated), messageDelivery };
  }),
  makeRoute(/^\/api\/pickups\/([^/]+)\/assign$/, 'POST', async ({ user, body, match }) => {
    requireUser(user, managementRoles);
    const id = decodeURIComponent(match[1]);
    const pickup = await db.prepare('SELECT * FROM pickups WHERE id = ?').get(id);
    if (!pickup) throw new HttpError(404, 'Pickup not found.', 'pickup_not_found');
    if (!['new', 'assigned'].includes(pickup.status)) throw new HttpError(409, 'Only new pickups can be reassigned.', 'invalid_transition');
    const staffId = requiredText(body.staffId, 'Pickup staff', 100);
    const staff = await db.prepare("SELECT id FROM users WHERE id = ? AND role IN ('driver','pickup_staff') AND status = 'approved'").get(staffId);
    if (!staff) throw new HttpError(400, 'Choose an approved driver or pickup worker.', 'invalid_staff');
    await db.prepare("UPDATE pickups SET status = 'assigned', assigned_staff_id = ?, updated_at = ? WHERE id = ?")
      .run(staffId, nowIso(), id);
    await writePickupEvent(id, user.id, 'staff_assigned', { staffId });
    await recordNotification({
      userId: staffId, pickupId: id, channel: 'in_app', eventType: 'booking_assigned',
      status: 'created', details: `Pickup ${pickup.booking_id} is assigned to you.`,
    });
    return { pickup: pickupView(await getPickup(id)) };
  }, managementRoles),
  makeRoute(/^\/api\/pickups\/([^/]+)\/events$/, 'GET', async ({ user, match }) => {
    const pickup = await db.prepare('SELECT * FROM pickups WHERE id = ?').get(decodeURIComponent(match[1]));
    if (!pickup || !canSeePickup(user, pickup)) throw new HttpError(404, 'Pickup not found.', 'pickup_not_found');
    const events = (await db.prepare(`
      SELECT e.id, e.event_type, e.details_json, e.created_at, u.name AS actor_name, u.role AS actor_role
      FROM pickup_events e JOIN users u ON u.id = e.actor_id
      WHERE e.pickup_id = ? ORDER BY e.created_at
    `).all(pickup.id)).map((event) => ({
      id: event.id, type: event.event_type, details: JSON.parse(event.details_json),
      createdAt: event.created_at, actorName: event.actor_name, actorRole: event.actor_role,
    }));
    return { events };
  }),
  makeRoute(/^\/api\/admin\/users$/, 'GET', async ({ user, url }) => {
    requireUser(user, managementRoles);
    const status = url.searchParams.get('status') || 'pending';
    const rows = await db.prepare(`
      SELECT * FROM users
      WHERE status = ? AND role <> 'owner'
      ORDER BY created_at ASC LIMIT 500
    `).all(status);
    const visible = user.role === 'supervisor'
      ? rows.filter((row) => row.role !== 'supervisor')
      : rows;
    return { users: visible.map(userView) };
  }, managementRoles),
  makeRoute(/^\/api\/admin\/users\/([^/]+)\/decision$/, 'POST', async ({ user, body, match }) => {
    requireUser(user, managementRoles);
    const id = decodeURIComponent(match[1]);
    const target = await db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!target || target.role === 'owner') throw new HttpError(404, 'Account request not found.', 'user_not_found');
    if (user.role === 'supervisor' && target.role === 'supervisor') {
      throw new HttpError(403, 'Only the owner can approve another supervisor.', 'permission_denied');
    }
    if (!['approve', 'reject'].includes(body.decision)) throw new HttpError(400, 'Choose approve or reject.', 'invalid_decision');
    const status = body.decision === 'approve' ? 'approved' : 'rejected';
    await db.prepare('UPDATE users SET status = ?, approved_by = ?, approved_at = ? WHERE id = ?')
      .run(status, user.id, status === 'approved' ? nowIso() : null, id);
    writeAudit(user.id, `user_${body.decision}`, { targetId: id, role: target.role });
    return { user: userView(await db.prepare('SELECT * FROM users WHERE id = ?').get(id)) };
  }, managementRoles),
  makeRoute(/^\/api\/admin\/staff$/, 'GET', async ({ user }) => {
    requireUser(user, [...managementRoles, 'booking_staff']);
    const staff = (await db.prepare(`
      SELECT * FROM users WHERE status = 'approved' AND role IN ('supervisor','booking_staff','driver','pickup_staff','godown_staff')
      ORDER BY name
    `).all()).map(userView);
    return { staff };
  }, [...managementRoles, 'booking_staff']),
  makeRoute(/^\/api\/admin\/customers$/, 'GET', async ({ user }) => {
    requireUser(user, [...operationalRoles, 'godown_staff']);
    const customers = (await db.prepare("SELECT * FROM users WHERE status = 'approved' AND role = 'customer' ORDER BY firm_name, name")
      .all()).map(userView);
    return { customers };
  }, [...operationalRoles, 'godown_staff']),
  makeRoute(/^\/api\/admin\/customers\/([^/]+)\/assign$/, 'POST', async ({ user, body, match }) => {
    requireUser(user, managementRoles);
    const customerId = decodeURIComponent(match[1]);
    const customer = await db.prepare("SELECT id FROM users WHERE id = ? AND role = 'customer' AND status = 'approved'").get(customerId);
    if (!customer) throw new HttpError(404, 'Customer not found.', 'customer_not_found');
    const routeId = body.routeId ? String(body.routeId) : null;
    if (routeId && !await db.prepare('SELECT id FROM routes WHERE id = ?').get(routeId)) {
      throw new HttpError(400, 'Choose an existing route.', 'invalid_route');
    }
    const staffId = body.primaryStaffId ? String(body.primaryStaffId) : null;
    const backupId = body.backupStaffId ? String(body.backupStaffId) : null;
    for (const staffIdToCheck of [staffId, backupId].filter(Boolean)) {
      if (!await db.prepare("SELECT id FROM users WHERE id = ? AND role IN ('driver','pickup_staff') AND status = 'approved'").get(staffIdToCheck)) {
        throw new HttpError(400, 'Primary and backup staff must be approved pickup staff.', 'invalid_staff');
      }
    }
    await db.prepare('UPDATE users SET route_id = ?, primary_staff_id = ?, backup_staff_id = ? WHERE id = ?')
      .run(routeId, staffId, backupId, customerId);
    writeAudit(user.id, 'customer_assignment_updated', { customerId, routeId, staffId, backupId });
    return { customer: userView(await db.prepare('SELECT * FROM users WHERE id = ?').get(customerId)) };
  }, managementRoles),
  makeRoute(/^\/api\/admin\/routes$/, 'GET', async ({ user }) => {
    requireUser(user, [...managementRoles, 'booking_staff']);
    const routesList = (await db.prepare(`
      SELECT r.*, p.name AS primary_name, b.name AS backup_name
      FROM routes r LEFT JOIN users p ON p.id = r.primary_staff_id
      LEFT JOIN users b ON b.id = r.backup_staff_id ORDER BY r.code
    `).all()).map((route) => ({
      id: route.id, code: route.code, name: route.name,
      primaryStaffId: route.primary_staff_id, primaryStaffName: route.primary_name,
      backupStaffId: route.backup_staff_id, backupStaffName: route.backup_name,
    }));
    return { routes: routesList };
  }, [...managementRoles, 'booking_staff']),
  makeRoute(/^\/api\/admin\/routes$/, 'POST', async ({ user, body }) => {
    requireUser(user, managementRoles);
    const code = requiredText(body.code, 'Route code', 20).toUpperCase();
    const name = requiredText(body.name, 'Route name', 100);
    const primaryStaffId = body.primaryStaffId || null;
    const backupStaffId = body.backupStaffId || null;
    for (const staffId of [primaryStaffId, backupStaffId].filter(Boolean)) {
      if (!await db.prepare("SELECT id FROM users WHERE id = ? AND role IN ('driver','pickup_staff') AND status = 'approved'").get(staffId)) {
        throw new HttpError(400, 'Route staff must be approved pickup staff.', 'invalid_staff');
      }
    }
    try {
      const id = randomUUID();
      await db.prepare(`
        INSERT INTO routes (id, code, name, primary_staff_id, backup_staff_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, code, name, primaryStaffId, backupStaffId, nowIso());
      writeAudit(user.id, 'route_created', { id, code });
      return { status: 201, data: { route: { id, code, name, primaryStaffId, backupStaffId } } };
    } catch (error) {
      if (error.code === '23505' || error.errcode === 2067 || error.message?.includes('UNIQUE constraint failed')) {
        throw new HttpError(409, 'That route code already exists.', 'route_exists');
      }
      throw error;
    }
  }, managementRoles),
  makeRoute(/^\/api\/admin\/routes\/([^/]+)$/, 'PATCH', async ({ user, body, match }) => {
    requireUser(user, managementRoles);
    const id = decodeURIComponent(match[1]);
    if (!await db.prepare('SELECT id FROM routes WHERE id = ?').get(id)) {
      throw new HttpError(404, 'Route not found.', 'route_not_found');
    }
    const code = requiredText(body.code, 'Route code', 20).toUpperCase();
    const name = requiredText(body.name, 'Route name', 100);
    const primaryStaffId = body.primaryStaffId || null;
    const backupStaffId = body.backupStaffId || null;
    for (const staffId of [primaryStaffId, backupStaffId].filter(Boolean)) {
      if (!await db.prepare("SELECT id FROM users WHERE id = ? AND role IN ('driver','pickup_staff') AND status = 'approved'").get(staffId)) {
        throw new HttpError(400, 'Route staff must be approved pickup staff.', 'invalid_staff');
      }
    }
    try {
      await db.prepare(`
        UPDATE routes SET code = ?, name = ?, primary_staff_id = ?, backup_staff_id = ? WHERE id = ?
      `).run(code, name, primaryStaffId, backupStaffId, id);
    } catch (error) {
      if (error.code === '23505' || error.errcode === 2067 || error.message?.includes('UNIQUE constraint failed')) {
        throw new HttpError(409, 'That route code already exists.', 'route_exists');
      }
      throw error;
    }
    writeAudit(user.id, 'route_updated', { id, code });
    const route = await db.prepare(`
      SELECT r.*, p.name AS primary_name, b.name AS backup_name
      FROM routes r LEFT JOIN users p ON p.id = r.primary_staff_id
      LEFT JOIN users b ON b.id = r.backup_staff_id WHERE r.id = ?
    `).get(id);
    return {
      route: {
        id: route.id, code: route.code, name: route.name,
        primaryStaffId: route.primary_staff_id, primaryStaffName: route.primary_name,
        backupStaffId: route.backup_staff_id, backupStaffName: route.backup_name,
      },
    };
  }, managementRoles),
  makeRoute(/^\/api\/reports\/daily$/, 'GET', async ({ user, url }) => {
    requireUser(user, managementRoles);
    const day = url.searchParams.get('date') || dateInAnantapur();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new HttpError(400, 'Use YYYY-MM-DD for the report date.', 'invalid_date');
    const shopFilter = String(url.searchParams.get('shop') || '').trim().slice(0, 100);
    const dayStartDate = new Date(`${day}T00:00:00+05:30`);
    if (Number.isNaN(dayStartDate.getTime()) || dateInAnantapur(dayStartDate) !== day) {
      throw new HttpError(400, 'Enter a real calendar date.', 'invalid_date');
    }
    const dayStart = dayStartDate.toISOString();
    const nextDay = new Date(Date.parse(dayStart) + 24 * 60 * 60 * 1000).toISOString();
    const rows = (await db.prepare(`${pickupSelect}
      WHERE p.created_at >= ? AND p.created_at < ?
        AND (? = '' OR ${shopMatchSql})
      ORDER BY p.created_at
    `).all(dayStart, nextDay, shopFilter, shopFilter, shopFilter)).map(pickupView);
    const complete = rows.filter((pickup) => completedStatuses.includes(pickup.status));
    const counts = Object.fromEntries([...activeStatuses, ...exceptionStatuses, 'godown_received'].map((status) => [
      status, rows.filter((pickup) => pickup.status === status).length,
    ]));
    const staffTotals = new Map();
    for (const pickup of rows) {
      if (!pickup.assignedStaffId) continue;
      const total = staffTotals.get(pickup.assignedStaffId) || {
        staffId: pickup.assignedStaffId, name: pickup.assignedStaffName,
        phone: pickup.assignedStaffPhone, accepted: 0, pickedUp: 0,
      };
      if (['accepted', 'on_the_way', 'picked_up', 'godown_received'].includes(pickup.status)) total.accepted += pickup.boxes;
      if (['picked_up', 'godown_received'].includes(pickup.status)) total.pickedUp += pickup.actualBoxes ?? pickup.boxes;
      staffTotals.set(pickup.assignedStaffId, total);
    }
    return {
      date: day, total: rows.length, completed: complete.length,
      pending: rows.filter((pickup) => pendingStatuses.includes(pickup.status)).length,
      late: rows.filter(reportPickupIsLate).length,
      missed: rows.filter((pickup) => exceptionStatuses.includes(pickup.status)).length,
      estimatedFreightLoss: rows.reduce((total, pickup) =>
        exceptionStatuses.includes(pickup.status) ? total + Number(pickup.estimatedFreightValue || 0) : total, 0),
      onTimeRate: complete.length
        ? Math.round(100 * complete.filter((pickup) => Date.parse(pickup.pickedUpAt || pickup.updatedAt) <= Date.parse(pickup.promisedAt)).length / complete.length)
        : null,
      counts, staff: [...staffTotals.values()], pickups: rows,
      customers: await reportCustomerActivity(rows, shopFilter),
    };
  }, managementRoles),
  makeRoute(/^\/api\/reports\/monthly$/, 'GET', async ({ user, url }) => {
    requireUser(user, managementRoles);
    const month = url.searchParams.get('month') || dateInAnantapur().slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) throw new HttpError(400, 'Use YYYY-MM for the report month.', 'invalid_month');
    const shopFilter = String(url.searchParams.get('shop') || '').trim().slice(0, 100);
    const monthStartDate = new Date(`${month}-01T00:00:00+05:30`);
    if (Number.isNaN(monthStartDate.getTime()) || dateInAnantapur(monthStartDate).slice(0, 7) !== month) {
      throw new HttpError(400, 'Enter a real calendar month.', 'invalid_month');
    }
    const monthStart = monthStartDate.toISOString();
    const [year, monthNumber] = month.split('-').map(Number);
    const nextMonth = new Date(Date.UTC(year, monthNumber, 1) - 330 * 60 * 1000).toISOString();
    const rows = (await db.prepare(`${pickupSelect}
      WHERE p.created_at >= ? AND p.created_at < ?
        AND (? = '' OR ${shopMatchSql})
      ORDER BY p.created_at
    `).all(monthStart, nextMonth, shopFilter, shopFilter, shopFilter)).map(pickupView);
    const completed = rows.filter((pickup) => completedStatuses.includes(pickup.status));
    const perDay = new Map();
    const perStaff = new Map();
    for (const pickup of rows) {
      const day = dateInAnantapur(new Date(pickup.createdAt));
      const currentDay = perDay.get(day) || { date: day, total: 0, completed: 0, missed: 0 };
      currentDay.total++;
      if (['picked_up', 'godown_received'].includes(pickup.status)) currentDay.completed++;
      if (exceptionStatuses.includes(pickup.status)) currentDay.missed++;
      perDay.set(day, currentDay);
      if (pickup.assignedStaffId) {
        const staff = perStaff.get(pickup.assignedStaffId) || {
          staffId: pickup.assignedStaffId, name: pickup.assignedStaffName,
          phone: pickup.assignedStaffPhone, activeDays: new Set(), pickedBoxes: 0,
        };
        staff.activeDays.add(day);
        if (['picked_up', 'godown_received'].includes(pickup.status)) staff.pickedBoxes += pickup.actualBoxes ?? pickup.boxes;
        perStaff.set(pickup.assignedStaffId, staff);
      }
    }
    return {
      month, total: rows.length,
      completed: completed.length,
      pending: rows.filter((pickup) => pendingStatuses.includes(pickup.status)).length,
      late: rows.filter(reportPickupIsLate).length,
      missed: rows.filter((pickup) => exceptionStatuses.includes(pickup.status)).length,
      estimatedFreightLoss: rows.reduce((total, pickup) =>
        exceptionStatuses.includes(pickup.status)
          ? total + Number(pickup.estimatedFreightValue || 0)
          : total, 0),
      perDay: [...perDay.values()],
      staff: [...perStaff.values()].map(({ activeDays, ...staff }) => ({ ...staff, activeDays: activeDays.size })),
      onTimeRate: completed.length
        ? Math.round(100 * completed.filter((pickup) =>
          Date.parse(pickup.pickedUpAt || pickup.updatedAt) <= Date.parse(pickup.promisedAt)).length / completed.length)
        : null,
      pickups: rows,
      customers: await reportCustomerActivity(rows, shopFilter),
    };
  }, managementRoles),
  makeRoute(/^\/api\/admin\/notifications$/, 'GET', async ({ user }) => {
    requireUser(user, managementRoles);
    const notifications = (await db.prepare(`
      SELECT n.*, p.booking_id, u.name AS recipient_name
      FROM notifications n LEFT JOIN pickups p ON p.id = n.pickup_id
      LEFT JOIN users u ON u.id = n.user_id
      ORDER BY n.created_at DESC LIMIT 100
    `).all()).map((item) => ({
      id: item.id, channel: item.channel, eventType: item.event_type, status: item.status,
      details: item.details, createdAt: item.created_at, bookingId: item.booking_id,
      recipientName: item.recipient_name,
    }));
    return { notifications, whatsapp: whatsappStatus() };
  }, managementRoles),
  makeRoute(/^\/api\/webhooks\/whatsapp$/, 'POST', async ({ request, body }) => {
    if (!validWhatsAppSignature(request)) {
      throw new HttpError(401, 'WhatsApp webhook signature is missing or invalid.', 'invalid_webhook_signature');
    }
    await processWhatsAppWebhook(body);
    return { received: true };
  }),
];

function serveStatic(request, response, pathname) {
  let relativePath;
  try {
    relativePath = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).slice(1);
  } catch {
    sendJson(response, 400, { error: { code: 'invalid_path', message: 'Page path is invalid.' } });
    return;
  }
  const file = resolve(publicRoot, relativePath);
  if (!file.startsWith(`${publicRoot}${sep}`) || !existsSync(file) || !statSync(file).isFile()) {
    sendJson(response, 404, { error: { code: 'not_found', message: 'Page not found.' } });
    return;
  }
  const contentTypes = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon', '.png': 'image/png',
  };
  response.writeHead(200, {
    'Content-Type': contentTypes[extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  createReadStream(file).pipe(response);
}

export function createAppServer() {
  return createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'same-origin');
    if (process.env.NODE_ENV === 'production') {
      response.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    response.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    try {
      const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
      if (url.pathname === '/api/webhooks/whatsapp' && request.method === 'GET') {
        const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
        if (verifyToken && url.searchParams.get('hub.mode') === 'subscribe'
          && url.searchParams.get('hub.verify_token') === verifyToken) {
          response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
          response.end(url.searchParams.get('hub.challenge') || '');
        } else {
          sendJson(response, 403, { error: { code: 'webhook_verification_failed', message: 'WhatsApp webhook verification failed.' } });
        }
        return;
      }
      if (!url.pathname.startsWith('/api/')) {
        if (request.method !== 'GET' && request.method !== 'HEAD') throw new HttpError(405, 'Method not allowed.', 'method_not_allowed');
        serveStatic(request, response, url.pathname);
        return;
      }
      const route = routes.find((candidate) => candidate.method === request.method && candidate.pattern.test(url.pathname));
      if (!route) throw new HttpError(404, 'API endpoint not found.', 'not_found');
      ensureSameOrigin(request);
      const match = url.pathname.match(route.pattern);
      const user = await authenticate(request);
      const publicRoute = [
        /^\/api\/health$/,
        /^\/api\/auth\/otp\/request$/,
        /^\/api\/auth\/otp\/verify$/,
        /^\/api\/auth\/logout$/,
        /^\/api\/me$/,
        /^\/api\/webhooks\/whatsapp$/,
      ].some((pattern) => pattern.test(url.pathname));
      if (!publicRoute) requireUser(user);
      if (route.roles.length) requireUser(user, route.roles);
      const body = ['POST', 'PUT', 'PATCH'].includes(request.method) ? await readJson(request) : {};
      const result = await route.handler({ request, response, user, body, url, match });
      const status = Number.isInteger(result?.status) ? result.status : 200;
      const data = Object.hasOwn(result || {}, 'data') ? result.data : result;
      sendJson(response, status, data, result?.headers);
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(response, error.status, { error: { code: error.code, message: error.message } });
        return;
      }
      console.error('Unhandled request error:', error);
      sendJson(response, 500, { error: { code: 'internal_error', message: 'The server could not complete this request.' } });
    }
  });
}

export const app = createAppServer();
if (!process.env.VERCEL) {
  app.listen(port, host, () => {
    const address = app.address();
    console.log(`Hanuman Parcel Service listening at http://${host}:${address.port}`);
    console.log(`Phone OTP provider: ${smsProviderStatus()}`);
    const wa = whatsappStatus();
    console.log(`WhatsApp Cloud API: ${wa.configured ? 'configured' : 'not configured'}`);
  });
}

function shutdown() {
  app.close(() => {
    db.close().catch((error) => console.error('Database shutdown failed:', error));
    process.exit(0);
  });
}

if (!process.env.VERCEL) {
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
