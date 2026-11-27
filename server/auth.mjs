import {
  createHash,
  randomBytes,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';
import { db, nowIso } from './database.mjs';

const otpLifetimeMs = 5 * 60 * 1000;
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const allowedSignupRoles = new Set([
  'customer', 'driver', 'pickup_staff', 'booking_staff', 'godown_staff', 'supervisor',
]);
const otpRequestsByIp = new Map();

export class HttpError extends Error {
  constructor(status, message, code = 'request_failed') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function normalizePhone(value) {
  let phone = String(value || '').replace(/[\s()+-]/g, '');
  if (phone.startsWith('0091')) phone = phone.slice(4);
  else if (phone.startsWith('91') && phone.length === 12) phone = phone.slice(2);
  else if (phone.startsWith('0') && phone.length === 11) phone = phone.slice(1);
  if (!/^\d{10,15}$/.test(phone)) {
    throw new HttpError(400, 'Enter a valid phone number, including country code if needed.', 'invalid_phone');
  }
  return phone;
}

function hash(value) {
  return createHash('sha256').update(value).digest('hex');
}

function secretEquals(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function twilioConfigured() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_VERIFY_SERVICE_SID
  );
}

export function smsProviderStatus() {
  if (process.env.DEMO_MODE === 'true') return 'demo';
  return twilioConfigured() ? 'twilio_verify' : process.env.NODE_ENV === 'production' ? 'not_configured' : 'development';
}

async function requestProviderOtp(phone) {
  if (!twilioConfigured()) {
    if (process.env.NODE_ENV === 'production') {
      throw new HttpError(503, 'Phone verification is unavailable. Configure Twilio Verify before enabling production login.', 'otp_provider_unavailable');
    }
    return { debugCode: String(randomInt(100000, 1000000)) };
  }

  const url = `https://verify.twilio.com/v2/Services/${encodeURIComponent(process.env.TWILIO_VERIFY_SERVICE_SID)}/Verifications`;
  const internationalPhone = phone.length === 10 ? `+91${phone}` : `+${phone}`;
  const body = new URLSearchParams({ To: internationalPhone, Channel: 'sms' });
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error('Twilio Verify request failed:', response.status, detail.slice(0, 500));
    throw new HttpError(502, 'The SMS provider could not send a verification code. Try again shortly.', 'otp_send_failed');
  }
  return {};
}

async function verifyProviderOtp(phone, code) {
  if (!twilioConfigured()) return false;
  const url = `https://verify.twilio.com/v2/Services/${encodeURIComponent(process.env.TWILIO_VERIFY_SERVICE_SID)}/VerificationCheck`;
  const internationalPhone = phone.length === 10 ? `+91${phone}` : `+${phone}`;
  const body = new URLSearchParams({ To: internationalPhone, Code: code });
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error('Twilio Verify check failed:', response.status, detail.slice(0, 500));
    throw new HttpError(502, 'The SMS provider could not verify this code. Try again shortly.', 'otp_check_failed');
  }
  const result = await response.json();
  return result.status === 'approved';
}

function validateProfile(role, profile) {
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    throw new HttpError(400, 'Complete the required account details.', 'invalid_profile');
  }
  const name = String(profile.name || '').trim().slice(0, 100);
  if (name.length < 2) throw new HttpError(400, 'Enter your name.', 'invalid_profile');
  const data = { name };
  if (role === 'customer') {
    const firmName = String(profile.firmName || '').trim().slice(0, 120);
    const area = String(profile.area || '').trim().slice(0, 100);
    if (!firmName || !area) throw new HttpError(400, 'Business name and area are required.', 'invalid_profile');
    data.firmName = firmName;
    data.area = area;
    data.landmark = String(profile.landmark || '').trim().slice(0, 200);
    data.regularCustomer = Boolean(profile.regularCustomer);
    data.usualPickupTime = String(profile.usualPickupTime || '').slice(0, 20);
    data.averageBoxes = Number.isInteger(Number(profile.averageBoxes)) && Number(profile.averageBoxes) >= 0
      ? Number(profile.averageBoxes) : null;
    data.category = ['A', 'B', 'C'].includes(profile.category) ? profile.category : 'C';
    data.paymentType = ['paid', 'to_pay', 'account'].includes(profile.paymentType) ? profile.paymentType : 'paid';
    data.notes = String(profile.notes || '').trim().slice(0, 500);
  }
  return data;
}

export async function createOtpChallenge(input, requestIp) {
  const phone = normalizePhone(input.phone);
  const intent = input.intent === 'register' ? 'register' : 'login';
  const demoMode = process.env.DEMO_MODE === 'true';
  if (demoMode && intent === 'register') {
    throw new HttpError(403, 'Registration is disabled for this demo. Use one of the provided demo accounts.', 'demo_registration_disabled');
  }
  const ipEntry = otpRequestsByIp.get(requestIp);
  if (ipEntry && Date.now() - ipEntry.startedAt < 60 * 60 * 1000 && ipEntry.count >= 20) {
    throw new HttpError(429, 'Too many verification requests from this connection. Try again later.', 'otp_ip_rate_limited');
  }
  if (!ipEntry || Date.now() - ipEntry.startedAt >= 60 * 60 * 1000) {
    otpRequestsByIp.set(requestIp, { startedAt: Date.now(), count: 1 });
  } else {
    ipEntry.count++;
  }
  if (otpRequestsByIp.size > 5000) {
    for (const [ip, entry] of otpRequestsByIp) {
      if (Date.now() - entry.startedAt >= 60 * 60 * 1000) otpRequestsByIp.delete(ip);
    }
  }
  const recent = await db.prepare(`
    SELECT COUNT(*) AS count FROM otp_challenges
    WHERE phone = ? AND created_at > ?
  `).get(phone, new Date(Date.now() - 60 * 60 * 1000).toISOString());
  if (Number(recent.count) >= 5) throw new HttpError(429, 'Too many codes requested. Try again in an hour.', 'otp_rate_limited');
  const last = await db.prepare(`
    SELECT created_at FROM otp_challenges WHERE phone = ? AND intent = ? ORDER BY created_at DESC LIMIT 1
  `).get(phone, intent);
  if (last && Date.now() - Date.parse(last.created_at) < 60 * 1000) {
    throw new HttpError(429, 'Wait a minute before requesting another code.', 'otp_resend_wait');
  }

  let role = null;
  let profile = null;
  const unavailableAccountMessage = demoMode
    ? 'If this number has demo access, use its listed demo code.'
    : 'If this number has an approved account, a code will be sent.';
  if (intent === 'register') {
    role = String(input.role || '');
    if (!allowedSignupRoles.has(role)) throw new HttpError(400, 'Choose a supported account type.', 'invalid_role');
    profile = validateProfile(role, input.profile);
    const existing = await db.prepare('SELECT id FROM users WHERE phone = ?').get(phone);
    if (existing) throw new HttpError(409, 'An account already uses this phone number. Sign in or contact the branch owner.', 'account_exists');
  } else {
    const account = await db.prepare('SELECT status FROM users WHERE phone = ?').get(phone);
    if (!account || account.status !== 'approved') {
      return { accepted: true, message: unavailableAccountMessage };
    }
  }

  let provider;
  if (demoMode) {
    const account = await db.prepare(`
      SELECT d.code_hash FROM demo_credentials d
      JOIN users u ON u.id = d.user_id
      WHERE u.phone = ? AND u.status = 'approved'
    `).get(phone);
    if (!account) {
      return { accepted: true, message: unavailableAccountMessage };
    }
    provider = { codeHash: account.code_hash };
  } else {
    provider = await requestProviderOtp(phone);
  }
  const id = randomUUID();
  const debugCode = provider.debugCode;
  const digest = provider.codeHash || (debugCode ? hash(`${id}:${debugCode}`) : hash(`${id}:provider-verified`));
  const createdAt = nowIso();
  await db.prepare(`
    INSERT INTO otp_challenges (id, phone, intent, role, profile_json, code_hash, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, phone, intent, role, profile ? JSON.stringify(profile) : null,
    digest, new Date(Date.now() + otpLifetimeMs).toISOString(), createdAt
  );
  if (debugCode) {
    console.log(`Development OTP for ${phone.slice(0, 3)}******${phone.slice(-2)}: ${debugCode} (request ${requestIp})`);
  }
  return {
    accepted: true,
    challengeId: id,
    message: 'A verification code has been sent to your phone.',
    ...(debugCode && process.env.NODE_ENV !== 'production' ? { debugCode } : {}),
  };
}

async function makeSession(userId) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + sessionLifetimeMs).toISOString();
  await db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .run(hash(token), userId, expiresAt, nowIso());
  return { token, expiresAt };
}

export async function verifyOtpChallenge({ challengeId, phone: inputPhone, code }) {
  const phone = normalizePhone(inputPhone);
  const challenge = await db.prepare(`
    SELECT * FROM otp_challenges WHERE id = ? AND phone = ? AND consumed_at IS NULL
  `).get(String(challengeId || ''), phone);
  if (!challenge || Date.parse(challenge.expires_at) < Date.now()) {
    throw new HttpError(400, 'That code has expired. Request a new one.', 'otp_expired');
  }
  if (challenge.attempts >= 5) throw new HttpError(429, 'Too many incorrect codes. Request a new one.', 'otp_attempts_exceeded');
  if (!/^\d{6}$/.test(String(code || ''))) {
    await db.prepare('UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?').run(challenge.id);
    throw new HttpError(400, 'Enter the 6-digit code.', 'invalid_otp');
  }
  const valid = process.env.DEMO_MODE === 'true'
    ? secretEquals(challenge.code_hash, hash(String(code)))
    : twilioConfigured()
      ? await verifyProviderOtp(phone, code)
      : secretEquals(challenge.code_hash, hash(`${challenge.id}:${code}`));
  if (!valid) {
    await db.prepare('UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?').run(challenge.id);
    throw new HttpError(400, 'That code is not correct.', 'invalid_otp');
  }

  await db.prepare('UPDATE otp_challenges SET consumed_at = ? WHERE id = ?').run(nowIso(), challenge.id);
  if (challenge.intent === 'register') {
    const profile = JSON.parse(challenge.profile_json);
    const id = randomUUID();
    const columns = [
      'id', 'phone', 'name', 'role', 'status', 'firm_name', 'area', 'landmark',
      'regular_customer', 'usual_pickup_time', 'average_boxes', 'category',
      'payment_type', 'notes', 'created_at',
    ];
    const values = [
      id, phone, profile.name, challenge.role, 'pending', profile.firmName || null,
      profile.area || null, profile.landmark || null, profile.regularCustomer ? 1 : 0,
      profile.usualPickupTime || null, profile.averageBoxes ?? null, profile.category || null,
      profile.paymentType || null, profile.notes || null, nowIso(),
    ];
    try {
      await db.prepare(`INSERT INTO users (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`).run(...values);
    } catch (error) {
      if (error.code === '23505' || error.code === 'ERR_SQLITE_CONSTRAINT_UNIQUE') {
        throw new HttpError(409, 'An account already uses this phone number. Sign in or contact the branch owner.', 'account_exists');
      }
      throw error;
    }
    return {
      registered: true,
      status: 'pending',
      message: 'Your phone is verified. The branch owner must approve your account before you can sign in.',
    };
  }

  const user = await db.prepare(`
    SELECT id, phone, name, role, status, firm_name, area FROM users WHERE phone = ?
  `).get(phone);
  if (!user || user.status !== 'approved') {
    throw new HttpError(403, 'Your account is not approved for access.', 'account_not_approved');
  }
  const session = await makeSession(user.id);
  return { authenticated: true, user, session };
}

export function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map((part) => {
    const index = part.indexOf('=');
    if (index < 0) return ['', ''];
    return [part.slice(0, index).trim(), part.slice(index + 1).trim()];
  }).filter(([key]) => key));
}

export async function authenticate(request) {
  const token = parseCookies(request.headers.cookie).hanumann_session;
  if (!token) return null;
  const session = await db.prepare(`
    SELECT u.id, u.phone, u.name, u.role, u.status, u.firm_name, u.area
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ?
  `).get(hash(token), nowIso());
  return session?.status === 'approved' ? { ...session, sessionToken: token } : null;
}

export async function removeSession(request) {
  const token = parseCookies(request.headers.cookie).hanumann_session;
  if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(token));
}

export function sessionCookie(token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `hanumann_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(sessionLifetimeMs / 1000)}${secure}`;
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `hanumann_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`;
}

export function requireUser(user, roles = []) {
  if (!user) throw new HttpError(401, 'Sign in with your phone number to continue.', 'authentication_required');
  if (roles.length && !roles.includes(user.role)) {
    throw new HttpError(403, 'Your account does not have permission for this action.', 'permission_denied');
  }
  return user;
}
