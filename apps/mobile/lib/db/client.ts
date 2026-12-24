import { and, eq, isNull } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { Logger } from 'drizzle-orm/logger';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_APP_ICON_ID } from '~/constants/appIcons';
import { getDeviceLocale } from '~/lib/i18n';
import { getLocaleCurrencyCode, getLocaleCurrencySymbol } from '~/utils/formatters';
import { newAppUserId, nowIso } from '~/utils/id';

import { backfillFirstAppOpen } from './backfillFirstAppOpen';
import { busyWaitSync } from './busyWaitSync';
import { finalizingConnection } from './finalizingConnection';
import { DEFAULT_LEDGER_ID, setActiveLedgerId } from './ledgerScope';
import { type MigrationRunResult, runMigrations } from './migrations';
import { settingsTable } from './schema';

const DB_NAME = 'money2time.db';

let sqlite: SQLiteDatabase | null = null;

// Dev-only SQL logger. Prints every Drizzle query to the Metro console with a
// since-boot timestamp and a running count, so query storms (e.g. an N+1) are
// obvious while developing. Compiled out of release builds via __DEV__. Params
// are intentionally omitted to keep the log readable and avoid logging any
// financial data.
let devSqlCount = 0;
const DEV_SQL_START = Date.now();
const devSqlLogger: Logger | undefined = __DEV__
  ? {
      logQuery(query: string): void {
        devSqlCount += 1;
        console.warn(`[sql #${devSqlCount} +${Date.now() - DEV_SQL_START}ms] ${query}`);
      },
    }
  : undefined;

/** Seeds the settings row when there is none; returns whether it did. */
function ensureCoreData(): boolean {
  const db = getDb();
  const now = nowIso();

  const settingsRow = db
    .select()
    .from(settingsTable)
    .where(and(eq(settingsTable.id, 'primary'), isNull(settingsTable.deletedAt)))
    .get();

  if (!settingsRow) {
    const localeCurrencyCode = getLocaleCurrencyCode();
    const localeCurrencySymbol = getLocaleCurrencySymbol();
    db.insert(settingsTable)
      .values({
        id: 'primary',
        appUserId: newAppUserId(),
        locale: getDeviceLocale(),
        currencyCode: localeCurrencyCode,
        currencySymbol: localeCurrencySymbol,
        displayMode: 'money',
        workdayDisplayEnabled: false,
        workingHoursPerDay: 8,
        hapticsEnabled: true,
        themeMode: 'system',
        themeColor: 'rosewood',
        iconStyle: 'clay',
        appIcon: DEFAULT_APP_ICON_ID,
        insightsPrefsJson: null,
        notificationPrefsJson: null,
        quickEntryPrefsJson: null,
        calendarPrefsJson: null,
        onboardingCompleted: false,
        weekStartsOn: 1,
        firstDayOfMonth: 1,
        firstDayOverridesJson: null,
        autoBackupEnabled: true,
        autoBackupTarget: 'local',
        lastAutoBackupAt: null,
        lastAutoBackupError: null,
        firstAppOpen: now,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
      .run();
    return true;
  }
  return false;
}

/** Retries for the pragma setup below; see the comment inside `applyPragmas`. */
const MAX_PRAGMA_ATTEMPTS = 5;

/** Gap before each retry (index 0 = before attempt 2, ...). */
const PRAGMA_RETRY_DELAYS_MS = [20, 60, 150, 400];

function applyPragmas(db: SQLiteDatabase, sleep: (ms: number) => void = busyWaitSync) {
  // WAL persists on the DB file once set; the rest are per-connection and must
  // be reapplied on every open. NORMAL synchronous is the recommended WAL pairing
  // (durable across app crashes, only loses data on full OS/power loss). mmap +
  // larger cache + in-memory temp store cut read latency on the activity/insights
  // hot paths that scan the transactions table.
  const sql = `
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;
    PRAGMA temp_store = MEMORY;
    PRAGMA mmap_size = 134217728;
    PRAGMA cache_size = -8000;
  `;

  // SQLite reports a bare `disk I/O error` (SQLITE_IOERR) for several transient
  // conditions unrelated to real disk failure, most commonly another process
  // (an iCloud/Google Drive backup restore, a Spotlight-style file indexer)
  // briefly holding the DB file lock right after the connection opens. That was
  // fatal to `initializeDatabase` immediately after the identical, already-retried
  // `PRAGMA user_version` read in the migration runner succeeded (Sentry
  // MONEY2TIME-2G: both errors seen back-to-back in the same launch/retry
  // session). A genuine failure (corruption, real I/O failure) still throws
  // after they're spent. The statements are idempotent pragmas, so re-running
  // them is safe.
  //
  // The retries here originally fired back-to-back with no gap, which (per the
  // identical bug in the migration runner's own retry, Sentry MONEY2TIME-1X /
  // MONEY2TIME-2S) exhausts all attempts within microseconds, not enough time
  // for another process to actually release the lock. A short real pause
  // between attempts, matching the migration runner's fix, is cheap insurance
  // against that window.
  //
  // 3 attempts capped at 60ms of total pause still wasn't enough: MONEY2TIME-2G
  // kept recurring on the same device sessions that also hit the migration
  // runner's and SettingsRepository's identical retries (Sentry MONEY2TIME-2S,
  // MONEY2TIME-2H), meaning the lock can outlast that whole window. 5 attempts
  // with a growing gap give a contending process up to ~630ms to clear before
  // this gives up, at the cost of blocking the JS thread that long only in the
  // rare case every earlier attempt already failed.
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_PRAGMA_ATTEMPTS; attempt++) {
    try {
      db.execSync(sql);
      return;
    } catch (error) {
      lastError = error;
      const delay = PRAGMA_RETRY_DELAYS_MS[attempt - 1];
      if (delay !== undefined) sleep(delay);
    }
  }
  throw lastError;
}

export function getSQLite(): SQLiteDatabase {
  if (!sqlite) {
    const opened = openDatabaseSync(DB_NAME);
    try {
      applyPragmas(opened);
    } catch (error) {
      // Only cache a connection we actually managed to configure. Assigning
      // before the pragmas ran meant a failed `applyPragmas` still left the
      // connection memoized, so every later `getSQLite()` — including the one
      // behind the user's own Retry tap — handed back a connection with
      // `foreign_keys` OFF and no WAL, silently, for the rest of the session.
      // The pragmas are per-connection and there is no second chance to apply
      // them, so a connection that failed here is not usable: drop it and let
      // the next call open a fresh one.
      try {
        opened.closeSync();
      } catch {
        // Closing a connection that never finished opening can throw too;
        // the original pragma failure is the one worth surfacing.
      }
      throw error;
    }
    sqlite = opened;
  }
  return sqlite;
}

/**
 * A backup can yield between batches without mixing in concurrent writes.
 * Keep the read transaction off the app connection so edits still commit
 * normally in WAL mode. Closing also rolls back a failed read.
 */
export async function withReadSnapshot<T>(read: (db: SQLiteDatabase) => Promise<T>): Promise<T> {
  const db = openDatabaseSync(DB_NAME, { useNewConnection: true });
  try {
    db.execSync('PRAGMA query_only = ON; BEGIN');
    const result = await read(db);
    db.execSync('COMMIT');
    return result;
  } finally {
    db.closeSync();
  }
}

let drizzleDb: ReturnType<typeof drizzle> | null = null;
let drizzleConnection: SQLiteDatabase | null = null;

/**
 * The Drizzle wrapper for the open connection. One per connection: every
 * repository call asks for it, and building a new dialect and session each
 * time was pure overhead.
 */
export function getDb() {
  const connection = getSQLite();
  if (!drizzleDb || drizzleConnection !== connection) {
    drizzleDb = drizzle(
      finalizingConnection(connection),
      devSqlLogger ? { logger: devSqlLogger } : undefined,
    );
    drizzleConnection = connection;
  }
  return drizzleDb;
}

export interface DatabaseInitResult extends MigrationRunResult {
  /**
   * This call created the settings row, and with it the install's `appUserId`:
   * the first launch of a new install (or of one whose database was lost).
   * True for exactly one call per install, so it is the first-open signal.
   */
  isNewInstall: boolean;
}

/**
 * Point the repositories at the ledger stored as open. A stored ledger that no
 * longer exists (deleted on this phone, or missing after a restore) falls back
 * to the default ledger, and the fallback is stored.
 */
function openStoredLedger(sqliteDb: SQLiteDatabase): void {
  const row = sqliteDb.getFirstSync<{ id: string | null }>(
    `SELECT l.id AS id FROM settings s
       JOIN ledgers l ON l.id = s.active_ledger_id AND l.deleted_at IS NULL
     WHERE s.id = 'primary'`,
  );
  const ledgerId = row?.id ?? DEFAULT_LEDGER_ID;
  if (ledgerId === DEFAULT_LEDGER_ID) {
    sqliteDb.runSync(
      "UPDATE settings SET active_ledger_id = NULL WHERE id = 'primary' AND active_ledger_id IS NOT NULL",
    );
  }
  setActiveLedgerId(ledgerId);
}

export function initializeDatabase(): DatabaseInitResult {
  const sqliteDb = getSQLite();
  const result = runMigrations(sqliteDb);
  const isNewInstall = ensureCoreData();
  backfillFirstAppOpen(sqliteDb);
  // A database newer than this build has the ledger tables too: migrations
  // only ever add.
  openStoredLedger(sqliteDb);
  return { ...result, isNewInstall };
}
