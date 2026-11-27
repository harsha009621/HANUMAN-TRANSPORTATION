import './env.mjs';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const connectionString = process.env.DATABASE_URL
  || process.env.POSTGRES_URL
  || process.env.POSTGRES_URL_NON_POOLING;
if (!connectionString) {
  throw new Error('Set DATABASE_URL (or POSTGRES_URL) to the target Neon PostgreSQL connection string.');
}
if (!process.argv.includes('--confirm')) {
  throw new Error('This copies SQLite data into PostgreSQL. Back up both databases, review the target, then rerun with --confirm.');
}

const sourcePath = resolve(process.env.DATABASE_PATH || './data/hanumann.sqlite');
if (!existsSync(sourcePath)) throw new Error(`SQLite source database does not exist: ${sourcePath}`);

const { databaseType, db } = await import('../server/database.mjs');
if (databaseType !== 'postgresql') throw new Error('The migration target did not initialize as PostgreSQL.');

const tables = [
  'routes',
  'users',
  'otp_challenges',
  'sessions',
  'pickups',
  'pickup_events',
  'notifications',
  'whatsapp_webhook_events',
];
const source = new DatabaseSync(sourcePath);
const migrated = {};

try {
  const rowsByTable = new Map(tables.map((table) => [
    table,
    source.prepare(`SELECT * FROM "${table}"`).all(),
  ]));
  await db.withTransaction(async () => {
    for (const table of tables) {
      const rows = rowsByTable.get(table);
      if (!rows.length) {
        migrated[table] = 0;
        continue;
      }
      const columns = Object.keys(rows[0]);
      const columnList = columns.map((column) => `"${column}"`).join(', ');
      const placeholders = columns.map(() => '?').join(', ');
      const insert = db.prepare(
        `INSERT INTO "${table}" (${columnList}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`,
      );
      let inserted = 0;
      for (const row of rows) {
        const result = await insert.run(...columns.map((column) => row[column]));
        inserted += result.changes;
      }
      migrated[table] = inserted;
    }
  });
} finally {
  source.close();
}

console.log(`Copied rows from ${sourcePath} into PostgreSQL (existing conflicting rows were left unchanged):`);
for (const [table, count] of Object.entries(migrated)) console.log(`  ${table}: ${count}`);
