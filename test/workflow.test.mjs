import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { restoreVercelApiPath } from '../server/vercel-routing.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

test('Vercel rewrite restores nested API routes and preserves query parameters', () => {
  for (const [url, expected] of [
    [
      '/api/handler?__api_path=%2Fapi%2Fauth%2Fotp%2Frequest&date=2026-11-27',
      '/api/auth/otp/request?date=2026-11-27',
    ],
    [
      '/api/handler?__api_path=%2Fapi%2Freports%2Fdaily%2F&date=2026-11-27',
      '/api/reports/daily?date=2026-11-27',
    ],
  ]) {
    const request = { url, headers: { host: 'example.vercel.app' } };
    restoreVercelApiPath(request);
    assert.equal(request.url, expected);
  }
});

test('serverless runtime requires a configured PostgreSQL database', () => {
  const result = spawnSync(process.execPath, [
    '--input-type=module',
    '-e',
    "import('./server/database.mjs')",
  ], {
    cwd: projectRoot,
    encoding: 'utf8',
    env: {
      ...process.env,
      NODE_ENV: 'test',
      DEMO_MODE: 'false',
      DEMO_DATABASE_URL: '',
      ADMIN_PHONE: '9999999999',
      VERCEL: '1',
      DATABASE_URL: '',
      POSTGRES_URL: '',
      POSTGRES_URL_NON_POOLING: '',
    },
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Configure DATABASE_URL/);
});

test('Vercel demo mode rejects reuse of the operational database URL', () => {
  const result = spawnSync(process.execPath, [
    '--input-type=module',
    '-e',
    "import('./server/database.mjs')",
  ], {
    cwd: projectRoot,
    encoding: 'utf8',
    env: {
      ...process.env,
      NODE_ENV: 'test',
      DEMO_MODE: 'true',
      ADMIN_PHONE: '9999999999',
      VERCEL: '1',
      DATABASE_URL: 'postgresql://operational@ep-demo-pooler.neon.tech/neondb',
      DEMO_DATABASE_URL: 'postgresql://demo@ep-demo.neon.tech/neondb',
    },
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /requires a separate DEMO_DATABASE_URL/);
});

async function startServer(databasePath, {
  mode = 'test', adminPhone = '9999999999', demoMode = false,
} = {}) {
  const child = spawn(process.execPath, ['server/index.mjs'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      NODE_ENV: mode,
      DEMO_MODE: demoMode ? 'true' : 'false',
      DEMO_DATABASE_URL: '',
      HOST: '127.0.0.1',
      PORT: '0',
      ADMIN_PHONE: adminPhone,
      DATABASE_PATH: databasePath,
      DATABASE_URL: '',
      POSTGRES_URL: '',
      POSTGRES_URL_NON_POOLING: '',
      VERCEL: '',
      TWILIO_ACCOUNT_SID: '',
      TWILIO_AUTH_TOKEN: '',
      TWILIO_VERIFY_SERVICE_SID: '',
      WHATSAPP_APP_SECRET: 'test-meta-app-secret',
      WHATSAPP_VERIFY_TOKEN: 'test-webhook-verification-token',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('data', (text) => { output += text; });
  child.stderr.on('data', (text) => { output += text; });
  const startedAt = Date.now();
  while (Date.now() - startedAt < 8000) {
    const match = output.match(/listening at http:\/\/127\.0\.0\.1:(\d+)/);
    if (match) return { child, output: () => output, baseUrl: `http://127.0.0.1:${match[1]}` };
    if (child.exitCode !== null) throw new Error(`Server exited before startup:\n${output}`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  child.kill();
  throw new Error(`Server did not start:\n${output}`);
}

async function request(baseUrl, path, { method = 'GET', body, cookie, headers = {} } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, headers: response.headers, body: await response.json() };
}

async function createAccount(baseUrl, phone, role, profile) {
  const challenge = await request(baseUrl, '/api/auth/otp/request', {
    method: 'POST', body: { phone, intent: 'register', role, profile },
  });
  assert.equal(challenge.status, 200);
  assert.match(challenge.body.debugCode, /^\d{6}$/);
  return request(baseUrl, '/api/auth/otp/verify', {
    method: 'POST',
    body: { phone, challengeId: challenge.body.challengeId, code: challenge.body.debugCode },
  });
}

async function login(baseUrl, phone) {
  const challenge = await request(baseUrl, '/api/auth/otp/request', {
    method: 'POST', body: { phone, intent: 'login' },
  });
  assert.equal(challenge.status, 200);
  assert.match(challenge.body.debugCode, /^\d{6}$/);
  const verified = await request(baseUrl, '/api/auth/otp/verify', {
    method: 'POST',
    body: { phone, challengeId: challenge.body.challengeId, code: challenge.body.debugCode },
  });
  assert.equal(verified.status, 200);
  return {
    user: verified.body.user,
    cookie: verified.headers.get('set-cookie').split(';')[0],
  };
}

test('phone OTP, approvals, role permissions, pickup lifecycle, reports', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'hanumann-test-'));
  const server = await startServer(join(directory, 'test.sqlite'));
  t.after(async () => {
    server.child.kill();
    await once(server.child, 'exit');
    await rm(directory, { recursive: true, force: true });
  });

  test('demo mode seeds sample accounts and authenticates fixed codes without SMS', async (t) => {
    const directory = await mkdtemp(join(tmpdir(), 'hanumann-demo-test-'));
    const server = await startServer(join(directory, 'demo.sqlite'), {
      mode: 'test', demoMode: true,
    });
    t.after(async () => {
      server.child.kill();
      await once(server.child, 'exit');
      await rm(directory, { recursive: true, force: true });
    });

    const health = await request(server.baseUrl, '/api/health');
    assert.equal(health.body.demoMode, true);
    assert.equal(health.body.phoneOtp, 'demo');
    const unknownAccount = await request(server.baseUrl, '/api/auth/otp/request', {
      method: 'POST', body: { phone: '9000000000', intent: 'login' },
    });
    assert.equal(unknownAccount.status, 200);
    assert.equal(unknownAccount.body.challengeId, undefined);

    const accounts = [
      ['9999999999', '111111', 'owner'],
      ['8888888881', '222222', 'customer'],
      ['8888888882', '333333', 'customer'],
      ['4444444444', '444444', 'supervisor'],
      ['7777777701', '555555', 'driver'],
      ['7777777702', '555555', 'driver'],
      ['7777777703', '555555', 'driver'],
      ['6666666601', '555555', 'pickup_staff'],
      ['6666666602', '555555', 'pickup_staff'],
      ['5555555501', '555555', 'godown_staff'],
      ['5555555502', '555555', 'godown_staff'],
    ];
    const sessions = new Map();
    for (const [phone, code, role] of accounts) {
      const challenge = await request(server.baseUrl, '/api/auth/otp/request', {
        method: 'POST', body: { phone, intent: 'login' },
      });
      assert.equal(challenge.status, 200);
      assert.equal(challenge.body.debugCode, undefined);
      assert.ok(challenge.body.challengeId);
      if (phone === '9999999999') {
        const wrongCode = await request(server.baseUrl, '/api/auth/otp/verify', {
          method: 'POST',
          body: { phone, challengeId: challenge.body.challengeId, code: '000000' },
        });
        assert.equal(wrongCode.status, 400);
      }
      const verified = await request(server.baseUrl, '/api/auth/otp/verify', {
        method: 'POST', body: { phone, challengeId: challenge.body.challengeId, code },
      });
      assert.equal(verified.status, 200, phone);
      assert.equal(verified.body.user.role, role);
      if (role === 'owner') assert.equal(verified.body.user.name, 'Ramanjaneyulu');
      sessions.set(phone, verified.headers.get('set-cookie').split(';')[0]);
    }

    const ownerCookie = sessions.get('9999999999');
    const customers = await request(server.baseUrl, '/api/admin/customers', { cookie: ownerCookie });
    const madhusudhan = customers.body.customers.find((customer) => customer.phone === '8888888881');
    assert.equal(madhusudhan.name, 'Madhusudhan');
    assert.equal(madhusudhan.firmName, 'Madhusudhan Agencies');
    assert.equal(madhusudhan.area, 'Adi Murthy Nagar');
    assert.match(madhusudhan.landmark, /Little Flower School/);
    assert.equal(customers.body.customers.length, 2);

    const staffForbidden = await request(server.baseUrl, '/api/admin/users', {
      cookie: sessions.get('7777777701'),
    });
    assert.equal(staffForbidden.status, 403);
    const registration = await request(server.baseUrl, '/api/auth/otp/request', {
      method: 'POST',
      body: { phone: '9000000000', intent: 'register', role: 'customer' },
    });
    assert.equal(registration.status, 403);
    assert.equal(registration.body.error.code, 'demo_registration_disabled');
  });

  test('demo mode refuses to start with an existing non-demo account', async (t) => {
    const directory = await mkdtemp(join(tmpdir(), 'hanumann-demo-isolation-test-'));
    const databasePath = join(directory, 'existing.sqlite');
    const regularServer = await startServer(databasePath);
    regularServer.child.kill();
    await once(regularServer.child, 'exit');
    t.after(async () => rm(directory, { recursive: true, force: true }));

    const result = spawnSync(process.execPath, ['server/index.mjs'], {
      cwd: projectRoot,
      encoding: 'utf8',
      env: {
        ...process.env,
        NODE_ENV: 'test',
        DEMO_MODE: 'true',
        DEMO_DATABASE_URL: '',
        HOST: '127.0.0.1',
        PORT: '0',
        ADMIN_PHONE: '9999999999',
        DATABASE_PATH: databasePath,
        DATABASE_URL: '',
        POSTGRES_URL: '',
        POSTGRES_URL_NON_POOLING: '',
        VERCEL: '',
        TWILIO_ACCOUNT_SID: '',
        TWILIO_AUTH_TOKEN: '',
        TWILIO_VERIFY_SERVICE_SID: '',
      },
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /empty, dedicated demo database/);
  });

  test('production OTP fails closed when the SMS provider is missing', async (t) => {
    const directory = await mkdtemp(join(tmpdir(), 'hanumann-production-test-'));
    const server = await startServer(join(directory, 'production.sqlite'), {
      mode: 'production', adminPhone: '9988776655',
    });
    t.after(async () => {
      server.child.kill();
      await once(server.child, 'exit');
      await rm(directory, { recursive: true, force: true });
    });
    const health = await request(server.baseUrl, '/api/health');
    assert.equal(health.body.phoneOtp, 'not_configured');
    const otp = await request(server.baseUrl, '/api/auth/otp/request', {
      method: 'POST', body: { phone: '9988776655', intent: 'login' },
    });
    assert.equal(otp.status, 503);
    assert.equal(otp.body.error.code, 'otp_provider_unavailable');
    assert.equal(otp.body.debugCode, undefined);
  });

  const health = await request(server.baseUrl, '/api/health');
  assert.equal(health.status, 200, server.output());
  assert.equal(health.body.status, 'ok');
  assert.equal(health.body.database, 'sqlite');
  const verifiedWebhook = await fetch(`${server.baseUrl}/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=test-webhook-verification-token&hub.challenge=hello`);
  assert.equal(verifiedWebhook.status, 200);
  assert.equal(await verifiedWebhook.text(), 'hello');
  const owner = await login(server.baseUrl, '9999999999');

  const registration = await createAccount(server.baseUrl, '9876543210', 'customer', {
    name: 'Sita Rao', firmName: 'Sita Agencies', area: 'Anantapur',
    landmark: 'Clock tower', regularCustomer: true, paymentType: 'account',
  });
  assert.equal(registration.status, 201);
  assert.equal(registration.body.status, 'pending');
  assert.equal(registration.headers.get('set-cookie'), null);

  const pending = await request(server.baseUrl, '/api/admin/users?status=pending', { cookie: owner.cookie });
  assert.equal(pending.status, 200);
  const customer = pending.body.users.find((user) => user.phone === '9876543210');
  assert.ok(customer);
  const approval = await request(server.baseUrl, `/api/admin/users/${customer.id}/decision`, {
    method: 'POST', cookie: owner.cookie, body: { decision: 'approve' },
  });
  assert.equal(approval.body.user.status, 'approved');

  const customerSession = await login(server.baseUrl, '9876543210');
  const forbiddenAdminData = await request(server.baseUrl, '/api/admin/users', { cookie: customerSession.cookie });
  assert.equal(forbiddenAdminData.status, 403);
  const pickupDate = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const created = await request(server.baseUrl, '/api/pickups', {
    method: 'POST',
    cookie: customerSession.cookie,
    body: { area: 'Anantapur', landmark: 'Clock tower', boxes: 4, promisedAt: pickupDate, urgency: 'urgent' },
  });
  assert.equal(created.status, 201);
  assert.match(created.body.pickup.bookingId, /^PU-\d{6}-001\.ATP$/);
  assert.equal(created.body.pickup.status, 'new');
  assert.equal(created.body.messageDelivery.status, 'not_configured');

  const webhookBody = JSON.stringify({
    entry: [{ changes: [{ value: { messages: [{
      id: 'wamid.pickup.test-1', from: '919876543210', type: 'text',
      text: { body: 'PICKUP 2' },
    }] } }] }],
  });
  const signature = `sha256=${createHmac('sha256', 'test-meta-app-secret').update(webhookBody).digest('hex')}`;
  const invalidWebhook = await request(server.baseUrl, '/api/webhooks/whatsapp', {
    method: 'POST', body: JSON.parse(webhookBody), headers: { 'X-Hub-Signature-256': 'sha256=invalid' },
  });
  assert.equal(invalidWebhook.status, 401);
  const webhook = await request(server.baseUrl, '/api/webhooks/whatsapp', {
    method: 'POST', body: JSON.parse(webhookBody), headers: { 'X-Hub-Signature-256': signature },
  });
  assert.equal(webhook.status, 200);
  const duplicateWebhook = await request(server.baseUrl, '/api/webhooks/whatsapp', {
    method: 'POST', body: JSON.parse(webhookBody), headers: { 'X-Hub-Signature-256': signature },
  });
  assert.equal(duplicateWebhook.status, 200);

  const driverRegistration = await createAccount(server.baseUrl, '9123456780', 'driver', { name: 'Raju Driver' });
  assert.equal(driverRegistration.body.status, 'pending');
  const driverRequest = await request(server.baseUrl, '/api/admin/users?status=pending', { cookie: owner.cookie });
  const driver = driverRequest.body.users.find((user) => user.phone === '9123456780');
  assert.ok(driver);
  await request(server.baseUrl, `/api/admin/users/${driver.id}/decision`, {
    method: 'POST', cookie: owner.cookie, body: { decision: 'approve' },
  });
  const routeCreated = await request(server.baseUrl, '/api/admin/routes', {
    method: 'POST', cookie: owner.cookie,
    body: { code: 'R-01', name: 'Town route', primaryStaffId: driver.id },
  });
  assert.equal(routeCreated.status, 201);
  const routeUpdated = await request(server.baseUrl, `/api/admin/routes/${routeCreated.body.route.id}`, {
    method: 'PATCH', cookie: owner.cookie,
    body: { code: 'R-01A', name: 'Updated town route', primaryStaffId: driver.id },
  });
  assert.equal(routeUpdated.body.route.code, 'R-01A');
  const driverSession = await login(server.baseUrl, '9123456780');
  const availableForDriver = await request(server.baseUrl, '/api/pickups', { cookie: driverSession.cookie });
  assert.equal(availableForDriver.body.pickups.some((pickup) => pickup.id === created.body.pickup.id), true);
  const assigned = await request(server.baseUrl, `/api/pickups/${created.body.pickup.id}/assign`, {
    method: 'POST', cookie: owner.cookie, body: { staffId: driver.id },
  });
  assert.equal(assigned.body.pickup.assignedStaffId, driver.id);
  const unauthorizedDecision = await request(server.baseUrl, '/api/admin/users', { cookie: driverSession.cookie });
  assert.equal(unauthorizedDecision.status, 403);

  const accept = await request(server.baseUrl, `/api/pickups/${created.body.pickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie, body: { action: 'accept' },
  });
  assert.equal(accept.body.pickup.status, 'accepted');
  const way = await request(server.baseUrl, `/api/pickups/${created.body.pickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie, body: { action: 'on_the_way' },
  });
  assert.equal(way.body.pickup.status, 'on_the_way');
  const picked = await request(server.baseUrl, `/api/pickups/${created.body.pickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie, body: { action: 'picked_up', actualBoxes: 4 },
  });
  assert.equal(picked.body.pickup.status, 'picked_up');
  assert.equal(picked.body.pickup.actualBoxes, 4);
  const allPickups = await request(server.baseUrl, '/api/pickups', { cookie: owner.cookie });
  const followupPickup = allPickups.body.pickups.find((pickup) => pickup.id !== created.body.pickup.id);
  assert.ok(followupPickup);
  await request(server.baseUrl, `/api/pickups/${followupPickup.id}/assign`, {
    method: 'POST', cookie: owner.cookie, body: { staffId: driver.id },
  });
  const secondAccept = await request(server.baseUrl, `/api/pickups/${followupPickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie, body: { action: 'accept' },
  });
  assert.equal(secondAccept.body.pickup.status, 'accepted');
  const issueWithoutReason = await request(server.baseUrl, `/api/pickups/${followupPickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie, body: { action: 'issue' },
  });
  assert.equal(issueWithoutReason.status, 400);
  const issueMissingOtherNotes = await request(server.baseUrl, `/api/pickups/${followupPickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie, body: { action: 'issue', reason: 'other' },
  });
  assert.equal(issueMissingOtherNotes.status, 400);
  const issue = await request(server.baseUrl, `/api/pickups/${followupPickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie,
    body: {
      action: 'issue', reason: 'other', notes: 'Customer was unavailable.',
      estimatedFreightValue: 500, complaint: 'Customer requested a return call.',
      correctiveAction: 'Reschedule for tomorrow.',
    },
  });
  assert.equal(issue.body.pickup.status, 'other_issue');
  assert.equal(issue.body.pickup.estimatedFreightValue, 500);

  const godownRegistration = await createAccount(server.baseUrl, '9000000011', 'godown_staff', { name: 'Mohan Store' });
  const godownRequest = await request(server.baseUrl, '/api/admin/users?status=pending', { cookie: owner.cookie });
  const godownUser = godownRequest.body.users.find((user) => user.phone === '9000000011');
  assert.equal(godownRegistration.body.status, 'pending');
  await request(server.baseUrl, `/api/admin/users/${godownUser.id}/decision`, {
    method: 'POST', cookie: owner.cookie, body: { decision: 'approve' },
  });
  const godownSession = await login(server.baseUrl, '9000000011');
  const mismatchWithoutNote = await request(server.baseUrl, `/api/pickups/${created.body.pickup.id}/action`, {
    method: 'POST', cookie: godownSession.cookie,
    body: { action: 'godown_received', receivedBoxes: 3 },
  });
  assert.equal(mismatchWithoutNote.status, 400);
  const received = await request(server.baseUrl, `/api/pickups/${created.body.pickup.id}/action`, {
    method: 'POST', cookie: godownSession.cookie,
    body: { action: 'godown_received', receivedBoxes: 3, remarks: 'One box missing.' },
  });
  assert.equal(received.body.pickup.status, 'godown_received');
  assert.equal(received.body.pickup.mismatch, true);

  const latePickup = await request(server.baseUrl, '/api/pickups', {
    method: 'POST', cookie: customerSession.cookie,
    body: {
      area: 'Anantapur', landmark: 'Clock tower', boxes: 1,
      promisedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
  });
  const assignedLatePickup = await request(
    server.baseUrl, `/api/pickups/${latePickup.body.pickup.id}/assign`,
    { method: 'POST', cookie: owner.cookie, body: { staffId: driver.id } },
  );
  assert.equal(assignedLatePickup.body.pickup.status, 'assigned');
  await request(server.baseUrl, `/api/pickups/${latePickup.body.pickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie, body: { action: 'accept' },
  });
  await request(server.baseUrl, `/api/pickups/${latePickup.body.pickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie, body: { action: 'on_the_way' },
  });
  const latePicked = await request(server.baseUrl, `/api/pickups/${latePickup.body.pickup.id}/action`, {
    method: 'POST', cookie: driverSession.cookie, body: { action: 'picked_up', actualBoxes: 1 },
  });
  assert.equal(latePicked.body.pickup.status, 'picked_up');

  const quietCustomerRegistration = await createAccount(server.baseUrl, '9876543211', 'customer', {
    name: 'Lakshmi Traders', firmName: 'Lakshmi Traders', area: 'Anantapur',
    regularCustomer: true, paymentType: 'paid',
  });
  assert.equal(quietCustomerRegistration.body.status, 'pending');
  const quietCustomerRequest = await request(server.baseUrl, '/api/admin/users?status=pending', { cookie: owner.cookie });
  const quietCustomer = quietCustomerRequest.body.users.find((user) => user.phone === '9876543211');
  assert.ok(quietCustomer);
  await request(server.baseUrl, `/api/admin/users/${quietCustomer.id}/decision`, {
    method: 'POST', cookie: owner.cookie, body: { decision: 'approve' },
  });

  const report = await request(server.baseUrl, '/api/reports/daily', { cookie: owner.cookie });
  assert.equal(report.status, 200, server.output());
  assert.equal(report.body.total, 3);
  assert.equal(report.body.completed, 2);
  assert.equal(report.body.pending, 0);
  assert.equal(report.body.late, 1);
  assert.equal(report.body.missed, 1);
  assert.equal(report.body.estimatedFreightLoss, 500);
  const customerActivity = report.body.customers.find((item) => item.firmName === 'Sita Agencies');
  assert.deepEqual({
    bookings: customerActivity.bookings,
    bookedBoxes: customerActivity.bookedBoxes,
    pickedBoxes: customerActivity.pickedBoxes,
    receivedBoxes: customerActivity.receivedBoxes,
    regularCustomer: customerActivity.regularCustomer,
  }, {
    bookings: 3, bookedBoxes: 7, pickedBoxes: 5, receivedBoxes: 3, regularCustomer: true,
  });
  const shopReport = await request(server.baseUrl, '/api/reports/daily?shop=Sita%20Agen', { cookie: owner.cookie });
  assert.equal(shopReport.body.total, 3);
  assert.equal(shopReport.body.customers.length, 1);
  assert.equal(shopReport.body.customers[0].customerId, customerActivity.customerId);
  const noBookingReport = await request(server.baseUrl, '/api/reports/daily?shop=Lakshmi%20Traders', { cookie: owner.cookie });
  assert.equal(noBookingReport.body.total, 0);
  assert.equal(noBookingReport.body.customers.length, 1);
  assert.equal(noBookingReport.body.customers[0].bookings, 0);
  assert.equal(noBookingReport.body.customers[0].regularCustomer, true);
  const invalidDailyDate = await request(server.baseUrl, '/api/reports/daily?date=2026-02-31', { cookie: owner.cookie });
  assert.equal(invalidDailyDate.status, 400);
  const monthParts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit',
  }).formatToParts(new Date()).map(({ type, value }) => [type, value]));
  const yearMonth = `${monthParts.year}-${monthParts.month}`;
  const monthlyReport = await request(server.baseUrl, `/api/reports/monthly?month=${yearMonth}`, { cookie: owner.cookie });
  assert.equal(monthlyReport.body.total, 3);
  assert.equal(monthlyReport.body.completed, 2);
  assert.equal(monthlyReport.body.pending, 0);
  assert.equal(monthlyReport.body.late, 1);
  assert.equal(monthlyReport.body.onTimeRate, 50);
  const monthlyCustomer = monthlyReport.body.customers.find((item) => item.firmName === 'Sita Agencies');
  assert.equal(monthlyCustomer.bookings, 3);
  assert.equal(monthlyReport.body.pickups.length, 3);
  const monthlyShopReport = await request(
    server.baseUrl, `/api/reports/monthly?month=${yearMonth}&shop=Lakshmi`, { cookie: owner.cookie },
  );
  assert.equal(monthlyShopReport.body.total, 0);
  assert.equal(monthlyShopReport.body.customers[0].bookings, 0);
  const invalidMonthlyDate = await request(server.baseUrl, '/api/reports/monthly?month=2026-13', { cookie: owner.cookie });
  assert.equal(invalidMonthlyDate.status, 400);
});
