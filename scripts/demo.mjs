import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const demoDirectory = await mkdtemp(join(tmpdir(), 'hanumann-pickup-demo-'));
const databasePath = join(demoDirectory, 'demo.sqlite');
const environment = {
  ...process.env,
  NODE_ENV: 'development',
  DEMO_MODE: 'false',
  DEMO_DATABASE_URL: '',
  HOST: '0.0.0.0',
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
};
const server = spawn(process.execPath, ['server/index.mjs'], {
  cwd: projectRoot,
  env: environment,
  stdio: ['ignore', 'pipe', 'pipe'],
});

let serverOutput = '';
server.stdout.setEncoding('utf8');
server.stderr.setEncoding('utf8');
for (const stream of [server.stdout, server.stderr]) {
  stream.on('data', (text) => {
    serverOutput += text;
    process.stdout.write(text);
  });
}

async function waitForServer() {
  const startedAt = Date.now();
  while (Date.now() - startedAt < 10000) {
    const match = serverOutput.match(/listening at http:\/\/0\.0\.0\.0:(\d+)/);
    if (match) return `http://127.0.0.1:${match[1]}`;
    if (server.exitCode !== null || server.signalCode !== null) {
      throw new Error('Demo server exited before starting.');
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error('Demo server did not start within 10 seconds.');
}

function getPrivateIpv4Addresses() {
  const addresses = [];
  for (const entries of Object.values(networkInterfaces())) {
    for (const entry of entries || []) {
      if (entry.family !== 'IPv4' || entry.internal) continue;
      if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(entry.address)) {
        addresses.push(entry.address);
      }
    }
  }
  return [...new Set(addresses)];
}

async function api(baseUrl, path, { method = 'GET', body, cookie } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(`${method} ${path} failed (${response.status}): ${result.error?.message || 'Unknown error'}`);
  }
  return { result, response };
}

async function register(baseUrl, phone, role, profile, ownerCookie) {
  const { result: challenge } = await api(baseUrl, '/api/auth/otp/request', {
    method: 'POST',
    body: { phone, intent: 'register', role, profile },
  });
  await api(baseUrl, '/api/auth/otp/verify', {
    method: 'POST',
    body: { phone, challengeId: challenge.challengeId, code: challenge.debugCode },
  });
  const { result } = await api(baseUrl, '/api/admin/users?status=pending', { cookie: ownerCookie });
  const account = result.users.find((user) => user.phone === phone);
  if (!account) throw new Error(`Could not find the newly registered demo account ending ${phone.slice(-4)}.`);
  return account;
}

async function login(baseUrl, phone) {
  const { result: challenge } = await api(baseUrl, '/api/auth/otp/request', {
    method: 'POST',
    body: { phone, intent: 'login' },
  });
  const { result, response } = await api(baseUrl, '/api/auth/otp/verify', {
    method: 'POST',
    body: { phone, challengeId: challenge.challengeId, code: challenge.debugCode },
  });
  return {
    user: result.user,
    cookie: response.headers.get('set-cookie').split(';')[0],
  };
}

async function prepareDemo(baseUrl) {
  const owner = await login(baseUrl, '9999999999');
  const customer = await register(baseUrl, '9000000001', 'customer', {
    name: 'Sita Rao',
    firmName: 'Sita Agencies',
    area: 'Anantapur',
    landmark: 'Near Clock Tower',
    regularCustomer: true,
    paymentType: 'paid',
  }, owner.cookie);
  const supervisor = await register(baseUrl, '9000000002', 'supervisor', {
    name: 'Ramesh Supervisor',
  }, owner.cookie);
  const driver = await register(baseUrl, '9000000003', 'driver', {
    name: 'Raju Auto Driver',
  }, owner.cookie);

  for (const account of [customer, supervisor, driver]) {
    await api(baseUrl, `/api/admin/users/${encodeURIComponent(account.id)}/decision`, {
      method: 'POST',
      cookie: owner.cookie,
      body: { decision: 'approve' },
    });
  }

  const customerSession = await login(baseUrl, '9000000001');
  const pickupDate = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  const { result: booking } = await api(baseUrl, '/api/pickups', {
    method: 'POST',
    cookie: customerSession.cookie,
    body: {
      area: 'Anantapur',
      landmark: 'Near Clock Tower',
      boxes: 3,
      promisedAt: pickupDate,
      urgency: 'normal',
      remarks: 'Demo booking. Please call on arrival.',
    },
  });

  const supervisorSession = await login(baseUrl, '9000000002');
  const { result: assignment } = await api(baseUrl, `/api/pickups/${encodeURIComponent(booking.pickup.id)}/assign`, {
    method: 'POST',
    cookie: supervisorSession.cookie,
    body: { staffId: driver.id },
  });

  return {
    booking: assignment.pickup,
    customer: customer.name,
    customerSession,
    driver: driver.name,
    driverPhone: '9000000003',
    supervisor: supervisor.name,
    supervisorSession,
  };
}

async function checkDemo(baseUrl, booking, customerSession, supervisorSession, driverPhone) {
  const driverSession = await login(baseUrl, driverPhone);
  const sessions = [customerSession, supervisorSession, driverSession];
  const rolePickups = await Promise.all(sessions.map(async (session) => {
    const { result } = await api(baseUrl, '/api/pickups', { cookie: session.cookie });
    return result.pickups.find((pickup) => pickup.id === booking.id);
  }));
  assert.ok(rolePickups.every((pickup) => pickup?.status === 'assigned'), 'All three roles should see the assigned pickup.');

  await api(baseUrl, `/api/pickups/${encodeURIComponent(booking.id)}/action`, {
    method: 'POST',
    cookie: sessions[2].cookie,
    body: { action: 'accept' },
  });
  const updatedViews = await Promise.all([sessions[0], sessions[1]].map(async (session) => {
    const { result } = await api(baseUrl, '/api/pickups', { cookie: session.cookie });
    return result.pickups.find((pickup) => pickup.id === booking.id);
  }));
  assert.ok(updatedViews.every((pickup) => pickup?.status === 'accepted'), 'Customer and supervisor should see the driver update.');
}

async function cleanUp() {
  if (server.exitCode === null && server.signalCode === null) {
    server.kill();
    await once(server, 'exit');
  }
  await rm(demoDirectory, { recursive: true, force: true });
}

let stopping = false;
function stop() {
  if (!stopping) {
    stopping = true;
    if (server.exitCode === null && server.signalCode === null) server.kill();
  }
}

process.once('SIGINT', stop);
process.once('SIGTERM', stop);

try {
  const baseUrl = await waitForServer();
  const {
    booking, customer, customerSession, driver, driverPhone, supervisor, supervisorSession,
  } = await prepareDemo(baseUrl);
  const phoneAddresses = getPrivateIpv4Addresses();
  const serverExit = once(server, 'exit');
  console.log(`
Demo is ready for your phone:
${phoneAddresses.length ? phoneAddresses.map((address) => `  http://${address}:${new URL(baseUrl).port}`).join('\n') : `  No private Wi-Fi address detected. On the laptop use ${baseUrl}`}

Laptop-only address: ${baseUrl}
Keep the laptop running and connect your phone to the same Wi-Fi.
If Windows Firewall asks, allow Node.js on private networks only.

Sign in using the phone number for each role; the development OTP appears on the sign-in page.

Customer:    9000000001 (${customer} / Sita Agencies)
Supervisor:  9000000002 (${supervisor})
Auto driver: 9000000003 (${driver})
Owner:       9999999999

Pickup ${booking.bookingId} is booked and assigned to ${driver}; current status: ${booking.status}.
Sign in as the driver and accept it, then sign in as the customer or supervisor to view the updated status.
Use separate browser profiles/incognito windows to keep role sessions open at the same time.

`);
  if (process.argv.includes('--check')) {
  await checkDemo(baseUrl, booking, customerSession, supervisorSession, driverPhone);
    console.log('Demo check passed: customer, supervisor, and driver saw the assignment; customer and supervisor saw the accepted status.');
    stop();
  } else {
    console.log('Press Ctrl+C to stop the demo. Its temporary database will be deleted; your regular app database is untouched.\n');
  }
  await serverExit;
} catch (error) {
  console.error(`Could not prepare the demo: ${error.message}`);
  process.exitCode = 1;
} finally {
  await cleanUp();
}
