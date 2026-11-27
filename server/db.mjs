import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const databasePath = resolve(process.env.DATABASE_PATH || './data/hanumann.sqlite');
mkdirSync(dirname(databasePath), { recursive: true });

export const db = new DatabaseSync(databasePath);
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    phone TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('owner','supervisor','booking_staff','driver','pickup_staff','godown_staff','customer')),
    status TEXT NOT NULL CHECK (status IN ('pending','approved','rejected','inactive')),
    firm_name TEXT,
    area TEXT,
    landmark TEXT,
    route_id TEXT,
    regular_customer INTEGER NOT NULL DEFAULT 0,
    usual_pickup_time TEXT,
    average_boxes INTEGER,
    category TEXT,
    primary_staff_id TEXT,
    backup_staff_id TEXT,
    payment_type TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    approved_at TEXT,
    approved_by TEXT,
    FOREIGN KEY (route_id) REFERENCES routes(id),
    FOREIGN KEY (primary_staff_id) REFERENCES users(id),
    FOREIGN KEY (backup_staff_id) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS routes (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    primary_staff_id TEXT,
    backup_staff_id TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (primary_staff_id) REFERENCES users(id),
    FOREIGN KEY (backup_staff_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS otp_challenges (
    id TEXT PRIMARY KEY,
    phone TEXT NOT NULL,
    intent TEXT NOT NULL CHECK (intent IN ('login','register')),
    role TEXT,
    profile_json TEXT,
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    consumed_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS demo_credentials (
    user_id TEXT PRIMARY KEY,
    code_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS pickups (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL UNIQUE,
    branch_code TEXT NOT NULL DEFAULT 'ATP',
    customer_id TEXT NOT NULL,
    created_by TEXT NOT NULL,
    area TEXT NOT NULL,
    landmark TEXT,
    route_id TEXT,
    assigned_staff_id TEXT,
    boxes INTEGER NOT NULL,
    approximate_weight REAL,
    destination TEXT,
    promised_at TEXT NOT NULL,
    urgency TEXT NOT NULL CHECK (urgency IN ('normal','urgent')),
    remarks TEXT,
    status TEXT NOT NULL,
    actual_boxes INTEGER,
    received_boxes INTEGER,
    mismatch INTEGER NOT NULL DEFAULT 0,
    issue_reason TEXT,
    issue_notes TEXT,
    responsible_staff_id TEXT,
    estimated_freight_value REAL,
    complaint TEXT,
    corrective_action TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    accepted_at TEXT,
    on_the_way_at TEXT,
    picked_up_at TEXT,
    received_at TEXT,
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (route_id) REFERENCES routes(id),
    FOREIGN KEY (assigned_staff_id) REFERENCES users(id),
    FOREIGN KEY (responsible_staff_id) REFERENCES users(id)
  );
  CREATE INDEX IF NOT EXISTS pickups_status_created ON pickups(status, created_at);
  CREATE INDEX IF NOT EXISTS pickups_staff_status ON pickups(assigned_staff_id, status);
  CREATE INDEX IF NOT EXISTS pickups_customer_created ON pickups(customer_id, created_at);

  CREATE TABLE IF NOT EXISTS pickup_events (
    id TEXT PRIMARY KEY,
    pickup_id TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    details_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    FOREIGN KEY (pickup_id) REFERENCES pickups(id) ON DELETE CASCADE,
    FOREIGN KEY (actor_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    pickup_id TEXT,
    channel TEXT NOT NULL,
    event_type TEXT NOT NULL,
    status TEXT NOT NULL,
    details TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (pickup_id) REFERENCES pickups(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS whatsapp_webhook_events (
    message_id TEXT PRIMARY KEY,
    received_at TEXT NOT NULL
  );
`);

const pickupColumns = new Set(db.prepare('PRAGMA table_info(pickups)').all().map((column) => column.name));
for (const [name, definition] of [
  ['responsible_staff_id', 'TEXT REFERENCES users(id)'],
  ['estimated_freight_value', 'REAL'],
  ['complaint', 'TEXT'],
  ['corrective_action', 'TEXT'],
]) {
  if (!pickupColumns.has(name)) db.exec(`ALTER TABLE pickups ADD COLUMN ${name} ${definition}`);
}

