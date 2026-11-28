import './env.mjs';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomUUID } from 'node:crypto';

const demoMode = process.env.DEMO_MODE === 'true';
const standardConnectionString = process.env.DATABASE_URL
  || process.env.POSTGRES_URL
  || process.env.POSTGRES_URL_NON_POOLING;
const demoConnectionString = process.env.DEMO_DATABASE_URL;
const operationalConnectionStrings = [
  process.env.DATABASE_URL,
  process.env.POSTGRES_URL,
  process.env.POSTGRES_URL_NON_POOLING,
].filter(Boolean);
const productionRuntime = Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production';

function databaseIdentity(connectionString) {
  try {
    const url = new URL(connectionString);
    const host = url.hostname.toLowerCase().replace(/-pooler(?=\.|$)/, '');
    const database = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
    return `${host}/${database}`;
  } catch {
    return connectionString;
  }
}

if (demoMode && productionRuntime
  && (!demoConnectionString || operationalConnectionStrings
    .some((value) => databaseIdentity(value) === databaseIdentity(demoConnectionString)))) {
  throw new Error('Production demo mode requires a separate DEMO_DATABASE_URL. Do not reuse the operational database.');
}
const connectionString = demoMode
  ? demoConnectionString || (!productionRuntime ? standardConnectionString : '')
  : standardConnectionString;
const usePostgres = Boolean(connectionString);
const transactionContext = new AsyncLocalStorage();
const SQLITE_TRANSACTION = Symbol('sqlite transaction');
let sqliteStore;
let pool;
let sqliteQueue = Promise.resolve();

if (process.env.VERCEL && !usePostgres) {
  throw new Error(demoMode
    ? 'Configure DEMO_DATABASE_URL with a separate Neon PostgreSQL database before deploying a demo.'
    : 'Configure DATABASE_URL with a Neon PostgreSQL connection string before deploying to Vercel.');
}

if (usePostgres) {
  const { Pool } = await import('@neondatabase/serverless');
  pool = new Pool({
    connectionString,
    max: 1,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 10000,
  });
  await initializePostgres();
} else {
  sqliteStore = await import('./db.mjs');
}

export const databaseType = usePostgres ? 'postgresql' : 'sqlite';

function toPostgresSql(source) {
  const ignoreConflicts = /^\s*INSERT\s+OR\s+IGNORE\s+INTO\b/i.test(source);
  let sql = source.replace(/INSERT\s+OR\s+IGNORE\s+INTO\b/i, 'INSERT INTO');
  let parameterIndex = 0;
  sql = sql.replace(/\?/g, () => `$${++parameterIndex}`);
  if (ignoreConflicts) {
    sql = `${sql.trim().replace(/;$/, '')} ON CONFLICT DO NOTHING`;
  }
  return sql;
}

async function withSqliteLock(operation) {
  const previous = sqliteQueue;
  let release;
  sqliteQueue = new Promise((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await operation();
  } finally {
    release();
  }
}

async function runSqlite(operation) {
  if (transactionContext.getStore() === SQLITE_TRANSACTION) return operation();
  return withSqliteLock(operation);
}

async function runPostgres(sql, values) {
  const transactionClient = transactionContext.getStore();
  return transactionClient
    ? transactionClient.query(toPostgresSql(sql), values)
    : pool.query(toPostgresSql(sql), values);
}

export const db = {
  prepare(sql) {
    if (usePostgres) {
      return {
        async get(...values) {
          const result = await runPostgres(sql, values);
          return result.rows[0];
        },
        async all(...values) {
          const result = await runPostgres(sql, values);
          return result.rows;
        },
        async run(...values) {
          const result = await runPostgres(sql, values);
          return { changes: result.rowCount || 0 };
        },
      };
    }

    const statement = sqliteStore.db.prepare(sql);
    return {
      get(...values) {
        return runSqlite(() => statement.get(...values));
      },
      all(...values) {
        return runSqlite(() => statement.all(...values));
      },
      run(...values) {
        return runSqlite(() => statement.run(...values));
      },
    };
  },

  async exec(sql) {
    if (usePostgres) {
      await runPostgres(sql, []);
      return;
    }
    return runSqlite(() => sqliteStore.db.exec(sql));
  },

  async withTransaction(operation) {
    if (usePostgres) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await transactionContext.run(client, operation);
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    }

    if (transactionContext.getStore() === SQLITE_TRANSACTION) {
      throw new Error('Nested database transactions are not supported.');
    }
    return withSqliteLock(async () => {
      sqliteStore.db.exec('BEGIN IMMEDIATE');
      try {
        const result = await transactionContext.run(SQLITE_TRANSACTION, operation);
        sqliteStore.db.exec('COMMIT');
        return result;
      } catch (error) {
        sqliteStore.db.exec('ROLLBACK');
        throw error;
      }
    });
  },

  async close() {
    if (usePostgres) {
      await pool.end();
      return;
    }
    await withSqliteLock(() => sqliteStore.db.close());
  },
};

async function initializePostgres() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('hanumann-schema-v1'))");
    const statements = [
      `CREATE TABLE IF NOT EXISTS routes (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        primary_staff_id TEXT,
        backup_staff_id TEXT,
        created_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS users (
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
        approved_by TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS otp_challenges (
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
      )`,
      `CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS demo_credentials (
        user_id TEXT PRIMARY KEY,
        code_hash TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS pickups (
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
        approximate_weight DOUBLE PRECISION,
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
        estimated_freight_value DOUBLE PRECISION,
        complaint TEXT,
        corrective_action TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        accepted_at TEXT,
        on_the_way_at TEXT,
        picked_up_at TEXT,
        received_at TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS pickup_events (
        id TEXT PRIMARY KEY,
        pickup_id TEXT NOT NULL,
        actor_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        details_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        pickup_id TEXT,
        channel TEXT NOT NULL,
        event_type TEXT NOT NULL,
        status TEXT NOT NULL,
        details TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS whatsapp_webhook_events (
        message_id TEXT PRIMARY KEY,
        received_at TEXT NOT NULL
      )`,
      `ALTER TABLE pickups ADD COLUMN IF NOT EXISTS responsible_staff_id TEXT`,
      `ALTER TABLE pickups ADD COLUMN IF NOT EXISTS estimated_freight_value DOUBLE PRECISION`,
      `ALTER TABLE pickups ADD COLUMN IF NOT EXISTS complaint TEXT`,
      `ALTER TABLE pickups ADD COLUMN IF NOT EXISTS corrective_action TEXT`,
      `CREATE INDEX IF NOT EXISTS pickups_status_created ON pickups(status, created_at)`,
      `CREATE INDEX IF NOT EXISTS pickups_staff_status ON pickups(assigned_staff_id, status)`,
      `CREATE INDEX IF NOT EXISTS pickups_customer_created ON pickups(customer_id, created_at)`,
    ];
    for (const statement of statements) await client.query(statement);

    const foreignKeys = [
      ['users', 'users_route_id_fkey', 'route_id', 'routes', 'id', ''],
      ['users', 'users_primary_staff_id_fkey', 'primary_staff_id', 'users', 'id', ''],
      ['users', 'users_backup_staff_id_fkey', 'backup_staff_id', 'users', 'id', ''],
      ['users', 'users_approved_by_fkey', 'approved_by', 'users', 'id', ''],
      ['routes', 'routes_primary_staff_id_fkey', 'primary_staff_id', 'users', 'id', ''],
      ['routes', 'routes_backup_staff_id_fkey', 'backup_staff_id', 'users', 'id', ''],
      ['sessions', 'sessions_user_id_fkey', 'user_id', 'users', 'id', ' ON DELETE CASCADE'],
      ['pickups', 'pickups_customer_id_fkey', 'customer_id', 'users', 'id', ''],
      ['pickups', 'pickups_created_by_fkey', 'created_by', 'users', 'id', ''],
      ['pickups', 'pickups_route_id_fkey', 'route_id', 'routes', 'id', ''],
      ['pickups', 'pickups_assigned_staff_id_fkey', 'assigned_staff_id', 'users', 'id', ''],
      ['pickups', 'pickups_responsible_staff_id_fkey', 'responsible_staff_id', 'users', 'id', ''],
      ['pickup_events', 'pickup_events_pickup_id_fkey', 'pickup_id', 'pickups', 'id', ' ON DELETE CASCADE'],
      ['pickup_events', 'pickup_events_actor_id_fkey', 'actor_id', 'users', 'id', ''],
      ['notifications', 'notifications_user_id_fkey', 'user_id', 'users', 'id', ''],
      ['notifications', 'notifications_pickup_id_fkey', 'pickup_id', 'pickups', 'id', ' ON DELETE CASCADE'],
    ];
    for (const [table, name, column, parentTable, parentColumn, onDelete] of foreignKeys) {
      const existing = await client.query(
        'SELECT 1 FROM pg_constraint WHERE conname = $1 AND conrelid = $2::regclass',
        [name, table],
      );
      if (existing.rowCount === 0) {
        await client.query(
          `ALTER TABLE ${table} ADD CONSTRAINT ${name} FOREIGN KEY (${column}) REFERENCES ${parentTable}(${parentColumn})${onDelete} DEFERRABLE INITIALLY DEFERRED`,
        );
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export function nowIso() {
  return new Date().toISOString();
}

export async function seedOwner(phone) {
  let normalizedPhone = String(phone || '').replace(/\D/g, '');
  if (normalizedPhone.startsWith('0091')) normalizedPhone = normalizedPhone.slice(4);
  else if (normalizedPhone.startsWith('91') && normalizedPhone.length === 12) normalizedPhone = normalizedPhone.slice(2);
  else if (normalizedPhone.startsWith('0') && normalizedPhone.length === 11) normalizedPhone = normalizedPhone.slice(1);
  if (!/^\d{10,15}$/.test(normalizedPhone)) {
    throw new Error('ADMIN_PHONE must contain 10 to 15 digits.');
  }

  const existingOwner = await db.prepare("SELECT id, phone FROM users WHERE role = 'owner' LIMIT 1").get();
  if (existingOwner) {
    if (process.env.NODE_ENV === 'production' && existingOwner.phone !== normalizedPhone) {
      throw new Error('The saved owner phone differs from ADMIN_PHONE. Update the existing owner through a controlled account transfer before deploying.');
    }
    return;
  }

  const inserted = await db.prepare(`
    INSERT INTO users (id, phone, name, role, status, created_at, approved_at)
    VALUES (?, ?, 'Branch Owner', 'owner', 'approved', ?, ?)
    ON CONFLICT (phone) DO NOTHING
  `).run(randomUUID(), normalizedPhone, nowIso(), nowIso());
  const owner = await db.prepare("SELECT phone FROM users WHERE role = 'owner' LIMIT 1").get();
  if (!owner || (process.env.NODE_ENV === 'production' && owner.phone !== normalizedPhone)) {
    throw new Error('Could not seed the configured owner account.');
  }
  if (inserted.changes) {
    console.log(`Initial owner created for phone ending ${normalizedPhone.slice(-4)}.`);
  }
}

const demoAccounts = [
  { phone: '9999999999', code: '111111', name: 'Ramanjaneyulu', role: 'owner' },
  {
    phone: '8888888881', code: '222222', name: 'Madhusudhan', role: 'customer',
    firmName: 'Madhusudhan Agencies', area: 'Adi Murthy Nagar',
    landmark: 'Opposite Little Flower School, Madhusudhan Agencies',
    regularCustomer: 1, usualPickupTime: '10:00', averageBoxes: 8, category: 'A', paymentType: 'account',
  },
  {
    phone: '8888888882', code: '333333', name: 'Srinivas', role: 'customer',
    firmName: 'Sri Lakshmi Traders', area: 'Tadipatri Road',
    landmark: 'Near RTC Bus Stand', regularCustomer: 1,
    usualPickupTime: '14:00', averageBoxes: 5, category: 'B', paymentType: 'to_pay',
  },
  { phone: '4444444444', code: '444444', name: 'Ramesh', role: 'supervisor' },
  { phone: '7777777701', code: '555555', name: 'Raju', role: 'driver' },
  { phone: '7777777702', code: '555555', name: 'Suresh', role: 'driver' },
  { phone: '7777777703', code: '555555', name: 'Babu', role: 'driver' },
  { phone: '6666666601', code: '555555', name: 'Anil', role: 'pickup_staff' },
  { phone: '6666666602', code: '555555', name: 'Kiran', role: 'pickup_staff' },
  { phone: '5555555501', code: '555555', name: 'Murali', role: 'godown_staff' },
  { phone: '5555555502', code: '555555', name: 'Prasad', role: 'godown_staff' },
];

export async function seedDemoAccounts() {
  const unmarkedUsers = await db.prepare(`
    SELECT u.phone FROM users u
    LEFT JOIN demo_credentials d ON d.user_id = u.id
    WHERE d.user_id IS NULL
  `).all();
  const existingDemoAccounts = await db.prepare('SELECT COUNT(*) AS count FROM demo_credentials').get();
  const existingRoutes = await db.prepare('SELECT COUNT(*) AS count FROM routes').get();
  if (unmarkedUsers.length || (!Number(existingDemoAccounts.count) && Number(existingRoutes.count))) {
    throw new Error('Demo mode can only use an empty, dedicated demo database. Configure a separate database and do not use operational data.');
  }

  await db.withTransaction(async () => {
    for (const account of demoAccounts) {
      await db.prepare(`
        INSERT OR IGNORE INTO users (
          id, phone, name, role, status, firm_name, area, landmark, regular_customer,
          usual_pickup_time, average_boxes, category, payment_type, created_at, approved_at
        ) VALUES (?, ?, ?, ?, 'approved', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        randomUUID(), account.phone, account.name, account.role,
        account.firmName || null, account.area || null, account.landmark || null,
        account.regularCustomer || 0, account.usualPickupTime || null, account.averageBoxes ?? null,
        account.category || null, account.paymentType || null, nowIso(), nowIso(),
      );
      const user = await db.prepare('SELECT id, role FROM users WHERE phone = ?').get(account.phone);
      if (!user || user.role !== account.role) {
        throw new Error(`Demo account phone ${account.phone} is already assigned to a different role.`);
      }
      if (account.role === 'owner') {
        await db.prepare('UPDATE users SET name = ? WHERE id = ?').run(account.name, user.id);
      }
      const codeHash = createHash('sha256').update(account.code).digest('hex');
      await db.prepare(`
        INSERT INTO demo_credentials (user_id, code_hash, created_at) VALUES (?, ?, ?)
        ON CONFLICT (user_id) DO UPDATE SET code_hash = excluded.code_hash
      `).run(user.id, codeHash, nowIso());
    }
  });

  const unexpectedUsers = await db.prepare(`
    SELECT u.phone FROM users u
    LEFT JOIN demo_credentials d ON d.user_id = u.id
    WHERE d.user_id IS NULL
  `).all();
  if (unexpectedUsers.length) {
    throw new Error('Demo database contains accounts that are not part of the demo roster.');
  }
}

export async function writePickupEvent(pickupId, actorId, eventType, details = {}) {
  await db.prepare(`
    INSERT INTO pickup_events (id, pickup_id, actor_id, event_type, details_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(randomUUID(), pickupId, actorId, eventType, JSON.stringify(details), nowIso());
}

export async function recordNotification({ userId = null, pickupId = null, eventType, status, details, channel = 'whatsapp' }) {
  await db.prepare(`
    INSERT INTO notifications (id, user_id, pickup_id, channel, event_type, status, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(randomUUID(), userId, pickupId, channel, eventType, status, details, nowIso());
}
