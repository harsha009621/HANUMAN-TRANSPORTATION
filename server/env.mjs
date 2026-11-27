import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const envFile = resolve(process.cwd(), '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || Object.hasOwn(process.env, match[1])) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== 'true') {
  let ownerPhone = String(process.env.ADMIN_PHONE || '').replace(/\D/g, '');
  if (ownerPhone.startsWith('0091')) ownerPhone = ownerPhone.slice(4);
  else if (ownerPhone.startsWith('91') && ownerPhone.length === 12) ownerPhone = ownerPhone.slice(2);
  else if (ownerPhone.startsWith('0') && ownerPhone.length === 11) ownerPhone = ownerPhone.slice(1);
  if (!ownerPhone || ownerPhone === '9999999999') {
    throw new Error('Set ADMIN_PHONE to the owner’s real phone number before starting in production.');
  }
}
