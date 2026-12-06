import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

import { applyMigrations } from '~/lib/db/migrations/runner';
import type { DbMigration } from '~/lib/db/migrations/types';

import shippedMigrationHashes from './fixtures/shippedMigrationHashes.json';

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn() }));
jest.mock('~/lib/db/normalizeCurrencies', () => ({ normalizeCurrencyColumns: jest.fn() }));
jest.mock('~/lib/db/normalizeIcons', () => ({ normalizeIconColumns: jest.fn() }));

const MIGRATIONS_DIR = join(__dirname, '../../lib/db/migrations');
// The same rule as lib/db/migrations/index.ts, so no file the app runs is skipped here.
const MIGRATION_FILE = /^\d{3}_[a-z0-9_-]+\.(ts|js)$/i;

const migrationFiles = readdirSync(MIGRATIONS_DIR)
  .filter((file) => MIGRATION_FILE.test(file))
  .sort();

/**
 * Columns a migration created that schema.ts no longer reads. SQLite cannot
 * drop a column cheaply, so retiring one means leaving it in the database and
 * deleting it from schema.ts; list it here when you do.
 */
const RETIRED_COLUMNS: Record<string, string[]> = {
  accounts: ['auto_log_identifiers_json'],
  settings: [
    'ads_enabled',
    'ai_chat_default_account_id',
    'ai_chat_default_income_category_id',
    'ai_chat_enabled',
    'center_add_button_opens_ai_chat',
    'ai_chat_default_expense_category_id',
  ],
};

/**
 * Columns schema.ts marks NOT NULL that a migration added as nullable (SQLite
 * cannot add a NOT NULL column without a default); the migration fills every
 * row, so the app never reads a null.
 */
const BACKFILLED_NOT_NULL: Record<string, string[]> = {
  settings: ['app_user_id'],
};

/** Tables migrations create that the app reads with raw SQL, not Drizzle. */
const RAW_SQL_TABLES = new Set<string>([
  'merchant_categories',
  'shared_ledgers',
  'sync_media_missing',
  'sync_media_pending',
  'sync_outbox',
  'sync_row_meta',
  'sync_state',
]);

function migratedDatabase() {
  const connection = new DatabaseSync(':memory:');
  const flat = (params: unknown[]) => params.flat() as (string | number | null)[];
  const db = {
    execSync: (sql: string) => connection.exec(sql),
    getAllSync: (sql: string, ...params: unknown[]) => connection.prepare(sql).all(...flat(params)),
    getFirstSync: (sql: string, ...params: unknown[]) =>
      connection.prepare(sql).get(...flat(params)) ?? null,
    runSync: (sql: string, ...params: unknown[]) => connection.prepare(sql).run(...flat(params)),
    withTransactionSync: (task: () => void) => {
      connection.exec('BEGIN');
      try {
        task();
        connection.exec('COMMIT');
      } catch (error) {
        connection.exec('ROLLBACK');
        throw error;
      }
    },
  } as unknown as SQLiteDatabase;
  const migrations = migrationFiles.map(
    (file) => (require(join(MIGRATIONS_DIR, file)) as { default: DbMigration }).default,
  );
  applyMigrations(db, migrations);
  return connection;
}

type DrizzleColumn = { name: string; notNull: boolean };

function drizzleTables(): Map<string, DrizzleColumn[]> {
  // Jest maps drizzle to a stub (__tests__/__mocks__/drizzle.ts); read
  // schema.ts with the real table builders instead.
  const real = join(__dirname, '../../node_modules/drizzle-orm/sqlite-core/index.cjs');
  const core = jest.requireActual(real) as {
    getTableConfig: (table: unknown) => { name: string; columns: DrizzleColumn[] };
    SQLiteTable: new (...args: never[]) => unknown;
  };
  let schema: Record<string, unknown> = {};
  jest.isolateModules(() => {
    jest.doMock('drizzle-orm/sqlite-core', () => core);
    schema = require('~/lib/db/schema') as Record<string, unknown>;
  });
  const tables = new Map<string, DrizzleColumn[]>();
  for (const value of Object.values(schema)) {
    if (!(value instanceof core.SQLiteTable)) continue;
    const config = core.getTableConfig(value);
    tables.set(config.name, config.columns);
  }
  return tables;
}

describe('schema.ts and the migrations describe the same database', () => {
  const connection = migratedDatabase();
  afterAll(() => connection.close());
  const tables = drizzleTables();
  const columnsOf = (table: string) =>
    connection.prepare(`PRAGMA table_info(${table})`).all() as {
      name: string;
      notnull: number;
      pk: number;
    }[];

  it('finds the tables', () => {
    expect(tables.size).toBeGreaterThan(10);
  });

  it.each([...tables.keys()])(
    '%s: every schema.ts column exists after the migrations, with the same NOT NULL',
    (table) => {
      const actual = new Map(columnsOf(table).map((column) => [column.name, column]));
      const mismatches = tables.get(table)!.flatMap((column) => {
        const real = actual.get(column.name);
        if (!real) return [`${column.name}: in schema.ts, but no migration adds it`];
        const realNotNull = real.notnull === 1 || real.pk === 1;
        const backfilled = BACKFILLED_NOT_NULL[table]?.includes(column.name);
        return realNotNull === column.notNull || (backfilled && column.notNull)
          ? []
          : [
              `${column.name}: schema.ts says notNull=${column.notNull}, the migrations ${realNotNull}`,
            ];
      });
      expect(mismatches).toEqual([]);
    },
  );

  it.each([...tables.keys()])('%s: every migrated column is in schema.ts or retired', (table) => {
    const declared = new Set(tables.get(table)!.map((column) => column.name));
    const retired = new Set(RETIRED_COLUMNS[table] ?? []);
    const undeclared = columnsOf(table)
      .map((column) => column.name)
      .filter((name) => !declared.has(name) && !retired.has(name));
    expect(undeclared).toEqual([]);
  });

  it('declares every table the migrations create (or lists it as raw SQL)', () => {
    const created = (
      connection
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
        .all() as { name: string }[]
    ).map((row) => row.name);
    expect(created.filter((name) => !tables.has(name) && !RAW_SQL_TABLES.has(name))).toEqual([]);
  });
});

// A shipped migration has already run on users' phones: changing it makes their
// database differ from a new install's. Add a new numbered migration instead.
// A new migration file is added to the fixture by running
//   UPDATE_MIGRATION_HASHES=1 pnpm exec jest schemaMatchesMigrations
describe('shipped migrations never change', () => {
  let hashes = shippedMigrationHashes as Record<string, string>;
  const current = Object.fromEntries(
    migrationFiles.map((file) => [
      file,
      createHash('sha256')
        .update(readFileSync(join(MIGRATIONS_DIR, file)))
        .digest('hex'),
    ]),
  );

  if (process.env.UPDATE_MIGRATION_HASHES) {
    // Appends new files only; an edited shipped file still fails below.
    const next = { ...current, ...hashes };
    require('node:fs').writeFileSync(
      join(__dirname, 'fixtures/shippedMigrationHashes.json'),
      `${JSON.stringify(next, null, 2)}\n`,
    );
    hashes = next;
  }

  it.each(Object.keys(hashes))('%s is unchanged', (file) => {
    // Failing? Do not edit a shipped migration; add a new one. Only a migration
    // that is new in this branch (not on main yet) may change: delete its line
    // from fixtures/shippedMigrationHashes.json and re-run with
    // UPDATE_MIGRATION_HASHES=1.
    expect(current[file]).toBe(hashes[file]);
  });

  it('lists every migration file (UPDATE_MIGRATION_HASHES=1 adds new ones)', () => {
    expect(migrationFiles.filter((file) => !(file in hashes))).toEqual([]);
  });
});
