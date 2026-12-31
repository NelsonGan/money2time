import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

import {
  downloadMedia as apiDownloadMedia,
  existingMedia as apiExistingMedia,
  uploadMedia as apiUploadMedia,
} from '~/features/cloudSync/services/cloudSyncApi';
import {
  removeSharedLedger,
  saveSharedLedger,
} from '~/features/cloudSync/services/sharedLedgerStore';
import {
  enableCapture,
  pendingChannels,
  SyncEngine,
} from '~/features/cloudSync/services/syncEngine';
import { getSQLite } from '~/lib/db/client';
import weekdaysMigration from '~/lib/db/migrations/125_notes_weekdays_fees';
import { applyMigrations } from '~/lib/db/migrations/runner';

// What one sync round costs on the wire: one pull, a push only with
// something to send, a replacement of the cloud copy that writes only what
// differs, and the replica's WAL kept small. The fake replica is a SQLite
// database with the cloud's tables and counts what the engine asks of
// Turso.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn() }));
const files = new Set<string>();
jest.mock('expo-file-system', () => ({
  Paths: { document: {} },
  File: class {
    path: string;
    constructor(...parts: unknown[]) {
      this.path = parts.filter((part) => typeof part === 'string').join('/');
    }
    get exists() {
      return files.has(this.path);
    }
    get parentDirectory() {
      return { exists: true, create: () => undefined };
    }
    delete() {
      files.delete(this.path);
    }
    moveSync(to: { path: string }) {
      files.delete(this.path);
      files.add(to.path);
    }
  },
  Directory: class {},
}));
jest.mock('~/services/userAssets', () => ({
  assetRelativePathFromRef: (value: string) => value,
  invalidateCustomUriCache: jest.fn(),
}));
jest.mock('~/services/userAssetGc', () => ({ collectReferencedAssetPaths: () => new Set() }));
jest.mock('~/features/cloudSync/services/cloudSyncApi', () => ({
  existingMedia: jest.fn(async () => new Set()),
  uploadMedia: jest.fn(async () => undefined),
  downloadMedia: jest.fn(async () => undefined),
}));

const now = '2026-11-05T00:00:00.000Z';
let app: DatabaseSync;
let cloud: DatabaseSync;
let engine: SyncEngine;
let calls: string[];
let unpushed: number;
let walSize: number;
let pushError: Error | null;
/** The cloud as the last successful push left it (`cloud` also holds unpushed writes). */
let pushedRows: Map<string, Record<string, unknown>>;
/** The next pull brings a change (another phone wrote to `cloud`). */
let remoteChanged: boolean;
/** What other phones wrote, which reaches this phone's replica with its next pull. */
let arriving: (() => void) | null;
/** Runs once inside the next replica transaction: a save while a sync is under way. */
let duringFlush: (() => void) | null;
/** Turso's engine refuses every pull into this replica (see stuckReplica.test.ts). */
let stuckPull: boolean;
const STUCK = 'database sync engine error: unable to checkpoint synced portion of WAL';
/** A replica restored from an older copy of its files (see stuckReplica.test.ts). */
const RESTORED =
  'database sync engine error: protocol error: remote_pull_gen > local_pull_gen: 11 > 10';
let stuckMessage: string;

function addTransaction(id: string, amount: number, extra: Record<string, string> = {}) {
  const columns = [
    'id',
    'ledger_id',
    'type',
    'amount',
    'currency',
    'date',
    'created_at',
    'updated_at',
    ...Object.keys(extra),
  ];
  app
    .prepare(
      `INSERT INTO transactions (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    )
    .run(id, 'default', 'expense', amount, 'USD', '2026-11-05', now, now, ...Object.values(extra));
}

function cloudSnapshot(): Map<string, Record<string, unknown>> {
  return new Map(
    cloud
      .prepare('SELECT row_id, data FROM sync_rows')
      .all()
      .map((row) => [String(row.row_id), JSON.parse(String(row.data))]),
  );
}

function pushedRow(id: string): Record<string, unknown> | null {
  return pushedRows.get(id) ?? null;
}

function cloudRow(id: string): Record<string, unknown> | null {
  const row = cloud.prepare('SELECT data, rev FROM sync_rows WHERE row_id = ?').get(id);
  return row ? { ...JSON.parse(String(row.data)), rev: row.rev } : null;
}

beforeEach(() => {
  files.clear();
  jest.clearAllMocks();
  app = new DatabaseSync(':memory:');
  cloud = new DatabaseSync(':memory:');
  const flat = (args: unknown[]) => args.flat() as (string | number | null)[];
  const db = {
    execSync: (sql: string) => app.exec(sql),
    getAllSync: (sql: string, ...args: unknown[]) => app.prepare(sql).all(...flat(args)),
    getFirstSync: (sql: string, ...args: unknown[]) => app.prepare(sql).get(...flat(args)) ?? null,
    runSync: (sql: string, ...args: unknown[]) => app.prepare(sql).run(...flat(args)),
    withTransactionSync: (fn: () => void) => {
      app.exec('BEGIN');
      try {
        fn();
        app.exec('COMMIT');
      } catch (error) {
        app.exec('ROLLBACK');
        throw error;
      }
    },
  } as unknown as SQLiteDatabase;
  (getSQLite as jest.Mock).mockReturnValue(db);
  const dir = join(__dirname, '../../../lib/db/migrations');
  applyMigrations(
    db,
    readdirSync(dir)
      .filter((file) => /^\d{3}_.+\.ts$/.test(file))
      .sort()
      .map((file) => require(join(dir, file)).default),
  );
  app.exec(
    `INSERT INTO settings (id, app_user_id, created_at, updated_at) VALUES ('primary', 'rc-test', '${now}', '${now}');
     INSERT OR IGNORE INTO ledgers (id, sort_order, created_at, updated_at) VALUES ('default', 0, '${now}', '${now}');`,
  );
  // Signed in: edits are recorded from the start.
  enableCapture();
  cloud.exec(
    'CREATE TABLE sync_rows (table_name TEXT, row_id TEXT, data TEXT, rev TEXT, origin TEXT, updated_at INTEGER, PRIMARY KEY(table_name,row_id)); CREATE TABLE sync_info (key TEXT PRIMARY KEY, value TEXT);',
  );
  calls = [];
  unpushed = 0;
  walSize = 0;
  pushError = null;
  remoteChanged = false;
  arriving = null;
  duringFlush = null;
  stuckPull = false;
  stuckMessage = STUCK;
  pushedRows = new Map();
  const write = (sql: string, args: (string | number | null)[] = []) => {
    calls.push(sql.trim().split(/\s+/).slice(0, 3).join(' ').toUpperCase());
    unpushed += 1;
    return cloud.prepare(sql).run(...args);
  };
  const replica = {
    all: async (sql: string, args: (string | number | null)[] = []) =>
      cloud.prepare(sql).all(...args),
    run: async (sql: string, args: (string | number | null)[] = []) => write(sql, args),
    exec: async (sql: string) => {
      if (/^\s*(DELETE|INSERT|UPDATE)/i.test(sql)) unpushed += 1;
      cloud.exec(sql);
    },
    transaction: async (fn: () => Promise<void>) => {
      cloud.exec('BEGIN');
      try {
        await fn();
        duringFlush?.();
        duringFlush = null;
        cloud.exec('COMMIT');
      } catch (error) {
        cloud.exec('ROLLBACK');
        throw error;
      }
    },
    pull: async () => {
      calls.push('pull');
      if (stuckPull) throw new Error(stuckMessage);
      arriving?.();
      arriving = null;
      const changed = remoteChanged;
      remoteChanged = false;
      return changed;
    },
    push: async () => {
      calls.push('push');
      if (pushError) throw pushError;
      unpushed = 0;
      pushedRows = cloudSnapshot();
    },
    stats: async () => ({ cdcOperations: unpushed, mainWalSize: walSize }),
    checkpoint: async () => {
      calls.push('checkpoint');
      walSize = 0;
    },
  };
  engine = new SyncEngine({
    userId: 'test-user',
    channel: 'personal',
    url: 'local-test',
    getTursoToken: async () => 'local-test',
    getSessionToken: async () => 'local-test',
    mediaPath: '/v1/media',
    deviceName: 'Test',
  });
  Object.assign(engine, { replica });
});

afterEach(() => {
  removeSharedLedger('family');
  app.close();
  cloud.close();
});

const rounds = () => calls.filter((call) => call === 'pull' || call === 'push');

it('pulls once and pushes nothing when there is nothing to send', async () => {
  await engine.syncNow();
  calls = [];
  await engine.syncNow();
  expect(rounds()).toEqual(['pull']);
});

it('pulls once, then pushes, for an edit', async () => {
  await engine.syncNow();
  calls = [];
  addTransaction('lunch', 12);
  const outcome = await engine.syncNow();
  expect(rounds()).toEqual(['pull', 'push']);
  expect(outcome.pushed).toBe(true);
  expect(cloudRow('lunch')?.amount).toBe(12);
});

it('pushes nothing when only a device-local setting and the row stamp changed', async () => {
  await engine.uploadAllReplacingCloud();
  expect(cloudRow('primary')).not.toBeNull();
  calls = [];
  // What a rate refresh saves: the fetch time, and the row's updated_at.
  app.exec(
    "UPDATE settings SET last_rate_fetch_at = '2026-11-07T06:00:00Z', updated_at = '2026-11-07T06:00:00Z'",
  );
  await engine.syncNow();
  expect(rounds()).toEqual(['pull']);
  app.exec("UPDATE settings SET locale = 'fr', updated_at = '2026-11-07T07:00:00Z'");
  await engine.syncNow();
  expect(rounds()).toEqual(['pull', 'pull', 'push']);
});

it("keeps another phone's settings edit when only a device-local setting changed here", async () => {
  await engine.uploadAllReplacingCloud();
  // Another phone renamed the profile; this phone has not pulled it yet.
  const { rev: _rev, ...settings } = cloudRow('primary')!;
  cloud
    .prepare("UPDATE sync_rows SET data = ?, rev = 'rev-other' WHERE row_id = 'primary'")
    .run(JSON.stringify({ ...settings, profile_name: 'Sam', updated_at: '2026-11-07T21:00:00Z' }));
  remoteChanged = true;
  // Meanwhile this phone refreshes its rates (a device-local setting).
  app.exec(
    "UPDATE settings SET last_rate_fetch_at = '2026-11-08T08:00:00Z', updated_at = '2026-11-08T08:00:00Z'",
  );
  expect(app.prepare('SELECT COUNT(*) AS n FROM sync_outbox').get()?.n).toBe(0);
  await engine.syncNow();
  expect(cloudRow('primary')?.profile_name).toBe('Sam');
  expect(app.prepare('SELECT profile_name FROM settings').get()?.profile_name).toBe('Sam');
  expect(app.prepare('SELECT last_rate_fetch_at FROM settings').get()?.last_rate_fetch_at).toBe(
    '2026-11-08T08:00:00Z',
  );
});

describe('the settings row migration 118 queues', () => {
  /** Another phone saves the settings; this one gets them with its next pull. */
  const savedElsewhere = (change: Record<string, unknown>, without?: string) => {
    arriving = () => {
      const { rev: _rev, ...settings } = cloudRow('primary')!;
      if (without) delete settings[without];
      const data = { ...settings, ...change, updated_at: '2026-11-07T21:00:00Z' };
      cloud
        .prepare("UPDATE sync_rows SET data = ?, rev = 'rev-other' WHERE row_id = 'primary'")
        .run(JSON.stringify(data));
      remoteChanged = true;
    };
  };
  /** The cloud's settings as an app before the migration wrote them, already synced here. */
  const fromOlderApp = (change: Record<string, unknown> = {}) => {
    const {
      rev: _rev,
      include_investments_in_totals: _counted,
      recurring_calendar_design: _design,
      ...old
    } = cloudRow('primary')!;
    const data = { ...old, show_investments_in_accounts: 1, ...change };
    cloud
      .prepare("UPDATE sync_rows SET data = ? WHERE row_id = 'primary'")
      .run(JSON.stringify(data));
  };
  /** This phone updates: its columns were captured without the new one, then the migration runs. */
  const migrate = () =>
    app.exec(`
      UPDATE sync_state SET value = replace(replace(replace(value,
          'include_investments_in_totals,', ''), 'recurring_calendar_design,', ''), 'totals_currency,', '')
        WHERE key = 'capture_version';
      UPDATE settings SET show_investments_in_accounts = 1;
      UPDATE settings SET show_investments_in_accounts = 0;
    `);
  const local = () =>
    app
      .prepare(
        'SELECT currency_code, include_investments_in_totals AS counted, show_investments_in_accounts AS shown FROM settings',
      )
      .get();

  beforeEach(async () => {
    await engine.uploadAllReplacingCloud();
    fromOlderApp();
  });

  it('does not undo settings saved on a phone that updated first', async () => {
    savedElsewhere({
      currency_code: 'SGD',
      include_investments_in_totals: 1,
      show_investments_in_accounts: 0,
    });
    migrate();
    await engine.syncNow();
    expect(cloudRow('primary')).toMatchObject({
      currency_code: 'SGD',
      include_investments_in_totals: 1,
    });
    expect(local()).toEqual({ currency_code: 'SGD', counted: 1, shown: 0 });
  });

  it('does not take the daily rate download for a newer edit', async () => {
    savedElsewhere({ currency_code: 'SGD', include_investments_in_totals: 1 });
    app.exec("UPDATE settings SET last_rate_fetch_at = 'x', updated_at = '2026-11-08T10:00:00Z'");
    migrate();
    await engine.syncNow();
    expect(cloudRow('primary')).toMatchObject({ currency_code: 'SGD' });
    expect(local()).toMatchObject({ currency_code: 'SGD', counted: 1 });
  });

  it('keeps what an older app here pulled but could not store', async () => {
    fromOlderApp({ include_investments_in_totals: 1, show_investments_in_accounts: 0 });
    app.exec("UPDATE settings SET last_rate_fetch_at = 'x', updated_at = '2026-11-08T10:00:00Z'");
    migrate();
    await engine.syncNow();
    expect(cloudRow('primary')).toMatchObject({ include_investments_in_totals: 1 });
    expect(local()).toMatchObject({ counted: 1 });
  });

  it('remembers what was last synced when the first sync fails after its pull', async () => {
    savedElsewhere({ currency_code: 'SGD', include_investments_in_totals: 1 });
    app.exec("UPDATE settings SET last_rate_fetch_at = 'x', updated_at = '2026-11-08T10:00:00Z'");
    migrate();
    duringFlush = () => {
      throw new Error('killed');
    };
    await expect(engine.syncNow()).rejects.toThrow('killed');
    duringFlush = null;
    await engine.syncNow();
    expect(local()).toMatchObject({ currency_code: 'SGD', counted: 1 });
  });

  it('goes up after what a phone still to update saved', async () => {
    savedElsewhere({ currency_code: 'SGD', show_investments_in_accounts: 1 });
    migrate();
    await engine.syncNow();
    await engine.syncNow();
    expect(cloudRow('primary')).toMatchObject({
      currency_code: 'SGD',
      include_investments_in_totals: 0,
      show_investments_in_accounts: 0,
    });
    expect(local()).toEqual({ currency_code: 'SGD', counted: 0, shown: 0 });
  });

  it('takes settings this phone pulled before it had a place for them', async () => {
    fromOlderApp({
      include_investments_in_totals: 1,
      show_investments_in_accounts: 0,
      totals_currency: 'SGD',
      recurring_calendar_design: 'journal',
    });
    savedElsewhere({ currency_code: 'JPY' });
    migrate();
    await engine.syncNow();
    const taken = {
      currency_code: 'JPY',
      totals_currency: 'SGD',
      recurring_calendar_design: 'journal',
    };
    expect(cloudRow('primary')).toMatchObject({ ...taken, include_investments_in_totals: 1 });
    expect(app.prepare('SELECT * FROM settings').get()).toMatchObject(taken);
  });

  it('sends only what changed here, such as a use counted by auto-log', async () => {
    savedElsewhere({ currency_code: 'JPY', include_investments_in_totals: 1 });
    app.exec('UPDATE settings SET quick_entry_prefs_json = \'{"autoLogUsageCount":5}\'');
    migrate();
    await engine.syncNow();
    const both = { currency_code: 'JPY', quick_entry_prefs_json: '{"autoLogUsageCount":5}' };
    expect(cloudRow('primary')).toMatchObject({ ...both, include_investments_in_totals: 1 });
    expect(app.prepare('SELECT * FROM settings').get()).toMatchObject(both);
  });

  it('keeps investments turned off again while the first choice was going up', async () => {
    migrate();
    app.exec('UPDATE settings SET include_investments_in_totals = 1');
    duringFlush = () => app.exec('UPDATE settings SET include_investments_in_totals = 0');
    await engine.syncNow();
    await engine.syncNow();
    expect(local()).toMatchObject({ counted: 0 });
    expect(cloudRow('primary')).toMatchObject({ include_investments_in_totals: 0 });
  });

  it.each([
    ['currency_code', 'THB'],
    ['include_investments_in_totals', 1],
    // Came with the same update, so the last synced copy does not have it.
    ['recurring_calendar_design', 'journal'],
  ])('still sends an edit made here: %s', async (column, value) => {
    savedElsewhere({ profile_name: 'Sam' });
    migrate();
    app
      .prepare(`UPDATE settings SET ${column} = ?, updated_at = '2026-11-06T09:00:00Z'`)
      .run(value);
    await engine.syncNow();
    expect(cloudRow('primary')).toMatchObject({ [column]: value });
    expect(app.prepare(`SELECT ${column} AS v FROM settings`).get()?.v).toBe(value);
  });

  it.each(['profile_name', 'totals_currency'])(
    'keeps %s, which can be empty, when saved while the sync runs',
    async (column) => {
      savedElsewhere({ include_investments_in_totals: 1 });
      migrate();
      duringFlush = () => app.exec(`UPDATE settings SET ${column} = 'SGD'`);
      await engine.syncNow();
      await engine.syncNow();
      expect(app.prepare('SELECT * FROM settings').get()).toMatchObject({
        [column]: 'SGD',
        include_investments_in_totals: 1,
      });
      expect(cloudRow('primary')).toMatchObject({
        [column]: 'SGD',
        include_investments_in_totals: 1,
      });
    },
  );

  it("keeps another phone's quick entry choices beside a use counted here", async () => {
    fromOlderApp({ quick_entry_prefs_json: '{"autoLogUsageCount":4,"account":"a"}' });
    app.exec(
      'UPDATE settings SET quick_entry_prefs_json = \'{"autoLogUsageCount":5,"account":"a"}\'',
    );
    savedElsewhere({ quick_entry_prefs_json: '{"autoLogUsageCount":4,"account":"b"}' });
    migrate();
    await engine.syncNow();
    expect(JSON.parse(String(cloudRow('primary')?.quick_entry_prefs_json))).toEqual({
      autoLogUsageCount: 5,
      account: 'b',
    });
  });

  it('keeps a currency changed here with its own symbol', async () => {
    fromOlderApp({ currency_code: 'SEK', currency_symbol: 'kr' });
    app.exec("UPDATE settings SET currency_code = 'NOK', currency_symbol = 'kr'");
    savedElsewhere({ currency_code: 'EUR', currency_symbol: '€' });
    migrate();
    await engine.syncNow();
    expect(cloudRow('primary')).toMatchObject({ currency_code: 'NOK', currency_symbol: 'kr' });
  });

  it.each([null, '1'])('covers an app that kept no columns (%s)', async (version) => {
    savedElsewhere({ currency_code: 'SGD', include_investments_in_totals: 1 });
    app.exec("UPDATE settings SET last_rate_fetch_at = 'x', updated_at = '2026-11-08T10:00:00Z'");
    migrate();
    app.prepare("UPDATE sync_state SET value = ? WHERE key = 'capture_version'").run(version);
    await engine.syncNow();
    expect(local()).toMatchObject({ currency_code: 'SGD', counted: 1 });
    expect(cloudRow('primary')).toMatchObject({ currency_code: 'SGD' });
  });

  it('keeps a setting saved while the sync was taking the cloud copy', async () => {
    savedElsewhere({ currency_code: 'SGD', include_investments_in_totals: 1 });
    migrate();
    duringFlush = () =>
      app.exec("UPDATE settings SET currency_code = 'THB', updated_at = '2026-11-08T09:00:00Z'");
    await engine.syncNow();
    expect(local()).toMatchObject({ currency_code: 'THB' });
    expect(cloudRow('primary')).toMatchObject({ currency_code: 'THB' });
  });

  it('downloads the images the settings it took name', async () => {
    const photo = 'avatars/avatar.jpg';
    savedElsewhere({ profile_avatar_uri: photo, include_investments_in_totals: 1 });
    migrate();
    await engine.syncNow();
    expect((apiDownloadMedia as jest.Mock).mock.calls.map((call) => call[2])).toContain(photo);
  });

  it('still gets those images after a push that failed', async () => {
    const photo = 'avatars/avatar.jpg';
    savedElsewhere({ profile_avatar_uri: photo, include_investments_in_totals: 1 });
    migrate();
    addTransaction('lunch', 12);
    pushError = new Error('offline');
    await expect(engine.syncNow()).rejects.toThrow('offline');
    expect(app.prepare('SELECT path FROM sync_media_missing').all()).toEqual([{ path: photo }]);
  });

  it('sends the new setting when no other phone saved anything', async () => {
    migrate();
    await engine.syncNow();
    expect(cloudRow('primary')).toMatchObject({ include_investments_in_totals: 0 });
  });

  it('leaves a phone that updated and synced before alone', async () => {
    fromOlderApp({ include_investments_in_totals: 1, show_investments_in_accounts: 0 });
    app.exec("UPDATE settings SET include_investments_in_totals = 1, updated_at = '2026-11-06'");
    await engine.syncNow();
    app.exec("UPDATE settings SET include_investments_in_totals = 0, updated_at = '2026-11-06'");
    await engine.syncNow();
    expect(cloudRow('primary')).toMatchObject({ include_investments_in_totals: 0 });
  });
});

describe('settings a later update adds', () => {
  const ORDER = '["goals","accounts"]';
  const saved = () =>
    app
      .prepare('SELECT money_pages_json AS pages, stay_on_money_page AS stays FROM settings')
      .get();

  /** Another phone set them, and this one pulled them before its own update. */
  beforeEach(async () => {
    await engine.uploadAllReplacingCloud();
    const { rev, ...settings } = cloudRow('primary')!;
    cloud
      .prepare("UPDATE sync_rows SET data = ? WHERE row_id = 'primary' AND rev = ?")
      .run(
        JSON.stringify({ ...settings, money_pages_json: ORDER, stay_on_money_page: 1 }),
        String(rev),
      );
    app.exec(`UPDATE sync_state SET value = replace(replace(value,
      'money_pages_json,', ''), 'stay_on_money_page,', '') WHERE key = 'capture_version'`);
  });

  it('are taken from the cloud, not cleared by the next edit here', async () => {
    app.exec("UPDATE settings SET locale = 'fr', updated_at = '2026-11-08T08:00:00Z'");
    const { appliedRows } = await engine.syncNow();
    expect(appliedRows).toBeGreaterThan(0);
    expect(saved()).toEqual({ pages: ORDER, stays: 1 });
    expect(cloudRow('primary')).toMatchObject({
      locale: 'fr',
      money_pages_json: ORDER,
      stay_on_money_page: 1,
    });
  });

  it('are taken without an edit, and can be cleared after', async () => {
    await engine.syncNow();
    expect(saved()).toEqual({ pages: ORDER, stays: 1 });
    app.exec('UPDATE settings SET money_pages_json = NULL, stay_on_money_page = 0');
    await engine.syncNow();
    expect(saved()).toEqual({ pages: null, stays: 0 });
    expect(cloudRow('primary')).toMatchObject({ money_pages_json: null, stay_on_money_page: 0 });
  });

  it('keep what was picked here since the update', async () => {
    app.exec(`UPDATE settings SET money_pages_json = '["items"]'`);
    await engine.syncNow();
    expect(saved()).toEqual({ pages: '["items"]', stays: 1 });
    expect(cloudRow('primary')).toMatchObject({
      money_pages_json: '["items"]',
      stay_on_money_page: 1,
    });
  });

  /** This phone ran the first app with the money settings, which kept nothing. */
  const updatedBefore = () => {
    enableCapture();
    app.exec(`UPDATE sync_state SET value = NULL
      WHERE key IN ('settings_added', 'settings_121_checked')`);
  };

  it.each(['', ',a_later_setting'])(
    'are taken by a phone that updated before this was kept (%s)',
    async (gone) => {
      updatedBefore();
      app.exec(`UPDATE sync_state SET value = value || '${gone}' WHERE key = 'capture_version'`);
      enableCapture();
      app.exec("UPDATE settings SET locale = 'fr'");
      await engine.syncNow();
      expect(saved()).toEqual({ pages: ORDER, stays: 1 });
      expect(cloudRow('primary')).toMatchObject({ locale: 'fr', money_pages_json: ORDER });
    },
  );

  it('stay off on such a phone when that was still waiting to be sent', async () => {
    await engine.syncNow();
    updatedBefore();
    app.exec('UPDATE settings SET money_pages_json = NULL, stay_on_money_page = 0');
    await engine.syncNow();
    expect(saved()).toEqual({ pages: null, stays: 0 });
    expect(cloudRow('primary')).toMatchObject({ money_pages_json: null, stay_on_money_page: 0 });
  });

  it.each([
    [null, 'before'],
    ['1', 'before'],
    [null, 'after'],
    ['1', 'after'],
  ])('are taken from an app that kept no columns (%s, edit %s a sync)', async (version, when) => {
    app.exec("DELETE FROM sync_state WHERE key = 'settings_121_checked'");
    app.prepare("UPDATE sync_state SET value = ? WHERE key = 'capture_version'").run(version);
    if (when === 'after') await engine.syncNow();
    app.exec("UPDATE settings SET locale = 'fr', updated_at = '2026-11-08T08:00:00Z'");
    await engine.syncNow();
    expect(saved()).toEqual({ pages: ORDER, stays: 1 });
    expect(cloudRow('primary')).toMatchObject({ locale: 'fr', money_pages_json: ORDER });
  });

  it.each([null, '1'])(
    'include the items order, from an app that kept no columns (%s)',
    async (version) => {
      const { rev, ...settings } = cloudRow('primary')!;
      cloud
        .prepare("UPDATE sync_rows SET data = ? WHERE row_id = 'primary' AND rev = ?")
        .run(JSON.stringify({ ...settings, items_sort: 'date' }), String(rev));
      app.prepare("UPDATE sync_state SET value = ? WHERE key = 'capture_version'").run(version);
      app.exec("UPDATE settings SET locale = 'fr', updated_at = '2026-11-08T08:00:00Z'");
      await engine.syncNow();
      expect(app.prepare('SELECT items_sort FROM settings').get()).toEqual({ items_sort: 'date' });
      expect(cloudRow('primary')).toMatchObject({ locale: 'fr', items_sort: 'date' });
    },
  );

  it('are shown by the next sync when the one that took them failed', async () => {
    app.exec("UPDATE settings SET locale = 'fr'");
    pushError = new Error('offline');
    await expect(engine.syncNow()).rejects.toThrow('offline');
    expect(saved()).toEqual({ pages: ORDER, stays: 1 });
    pushError = null;
    expect((await engine.syncNow()).appliedRows).toBeGreaterThan(0);
    expect((await engine.syncNow()).appliedRows).toBe(0);
  });

  it.each([
    [
      'this phone replaced the cloud',
      () => {
        app.exec(`UPDATE settings SET money_pages_json = '["items"]', stay_on_money_page = 1`);
        return engine.uploadAllReplacingCloud();
      },
    ],
    ['the cloud replaced this phone', () => engine.replaceLocalWithCloud()],
    [
      'migration 118 merged them',
      () => {
        app.exec(`INSERT OR REPLACE INTO sync_state VALUES ('settings_118_queued', 'locale')`);
        app.exec("UPDATE settings SET locale = 'fr'");
        return engine.syncNow();
      },
    ],
  ])('stay as the user leaves them once %s', async (_name, settle) => {
    enableCapture();
    await settle();
    expect(saved()).toMatchObject({ stays: 1 });
    app.exec('UPDATE settings SET money_pages_json = NULL, stay_on_money_page = 0');
    await engine.syncNow();
    expect(saved()).toEqual({ pages: null, stays: 0 });
    expect(cloudRow('primary')).toMatchObject({ money_pages_json: null, stay_on_money_page: 0 });
  });
});

it('sends whether investments count after taking a cloud copy from before that setting', async () => {
  await engine.uploadAllReplacingCloud();
  const { rev: _rev, include_investments_in_totals: _counted, ...old } = cloudRow('primary')!;
  cloud
    .prepare("UPDATE sync_rows SET data = ?, rev = 'rev-old' WHERE row_id = 'primary'")
    .run(JSON.stringify({ ...old, theme_color: 'ocean', show_investments_in_accounts: 1 }));
  // A choice made here before, which taking the cloud copy discards.
  app.exec('UPDATE settings SET include_investments_in_totals = 1');
  await engine.replaceLocalWithCloud();
  await engine.syncNow();
  expect(cloudRow('primary')).toMatchObject({
    theme_color: 'ocean',
    include_investments_in_totals: 0,
    show_investments_in_accounts: 0,
  });
});

it('still applies what a pull brought when the push after it failed', async () => {
  await engine.uploadAllReplacingCloud();
  await engine.syncNow();
  arriving = () => {
    const { rev: _rev, ...settings } = cloudRow('primary')!;
    cloud
      .prepare("UPDATE sync_rows SET data = ?, rev = 'rev-other' WHERE row_id = 'primary'")
      .run(JSON.stringify({ ...settings, profile_name: 'Sam' }));
    remoteChanged = true;
  };
  addTransaction('lunch', 12);
  pushError = new Error('offline');
  await expect(engine.syncNow()).rejects.toThrow('offline');
  pushError = null;
  await engine.syncNow();
  expect(app.prepare('SELECT profile_name AS name FROM settings').get()?.name).toBe('Sam');
});

it('pushes a change already in the replica that an earlier push did not carry', async () => {
  addTransaction('lunch', 12);
  pushError = new Error('offline');
  await expect(engine.syncNow()).rejects.toThrow('offline');
  pushError = null;
  calls = [];
  const outcome = await engine.syncNow();
  expect(rounds()).toEqual(['pull', 'push']);
  expect(outcome.pushed).toBe(true);
});

describe('replacing the cloud copy with this phone', () => {
  beforeEach(async () => {
    addTransaction('same', 10);
    addTransaction('changed', 20);
    await engine.uploadAllReplacingCloud();
    // Another phone's rows: one this phone never had, one it changed since.
    cloud
      .prepare('INSERT INTO sync_rows VALUES (?, ?, ?, ?, ?, ?)')
      .run(
        'transactions',
        'elsewhere',
        JSON.stringify({ ...cloudRow('same'), id: 'elsewhere' }),
        'rev-x',
        'other',
        1,
      );
    // Pushed by that phone.
    pushedRows = cloudSnapshot();
    app.exec("UPDATE transactions SET amount = 25 WHERE id = 'changed'");
    app.exec('DELETE FROM sync_outbox');
    calls = [];
  });

  it('writes only what differs and deletes what this phone does not have', async () => {
    const sameRev = cloudRow('same')?.rev;
    await engine.uploadAllReplacingCloud();
    expect(cloudRow('same')?.rev).toBe(sameRev);
    expect(cloudRow('changed')?.amount).toBe(25);
    expect(cloudRow('elsewhere')).toBeNull();
    expect(calls.filter((call) => call === 'INSERT INTO SYNC_ROWS')).toHaveLength(0);
    expect(rounds()).toEqual(['pull', 'push']);
  });

  it('still replaces the copy on the next sync after a failed push', async () => {
    pushError = new Error('offline');
    await expect(engine.uploadAllReplacingCloud()).rejects.toThrow('offline');
    // Nothing of the replacement reached the cloud yet.
    expect(pushedRow('elsewhere')).not.toBeNull();
    pushError = null;
    calls = [];
    const outcome = await engine.syncNow();
    expect(outcome.pushed).toBe(true);
    expect(rounds()).toEqual(['pull', 'push']);
    expect(pushedRow('elsewhere')).toBeNull();
    expect(pushedRow('changed')?.amount).toBe(25);
  });

  it('replaces the copy after an app killed before the sync', async () => {
    // The intent and the queue are written together, before any network.
    const sync = jest.spyOn(engine as unknown as { runSync: () => Promise<unknown> }, 'runSync');
    sync.mockRejectedValueOnce(new Error('killed'));
    await expect(engine.uploadAllReplacingCloud()).rejects.toThrow('killed');
    sync.mockRestore();
    await engine.syncNow();
    expect(cloudRow('elsewhere')).toBeNull();
    expect(cloudRow('changed')?.amount).toBe(25);
  });
});

it('checkpoints the replica once its WAL is large, and only then', async () => {
  await engine.syncNow();
  expect(calls).not.toContain('checkpoint');
  walSize = 8 * 1024 * 1024;
  await engine.syncNow();
  expect(calls).toContain('checkpoint');
});

it('does not fail a sync whose checkpoint fails', async () => {
  walSize = 8 * 1024 * 1024;
  const replica = (engine as unknown as { replica: { checkpoint: () => Promise<void> } }).replica;
  replica.checkpoint = async () => {
    throw new Error('busy');
  };
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  addTransaction('lunch', 12);
  await expect(engine.syncNow()).resolves.toMatchObject({ pushed: true });
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});

it('uploads images four at a time', async () => {
  let inFlight = 0;
  let most = 0;
  (apiUploadMedia as jest.Mock).mockImplementation(async () => {
    inFlight += 1;
    most = Math.max(most, inFlight);
    await new Promise((resolve) => setTimeout(resolve, 5));
    inFlight -= 1;
  });
  for (let i = 0; i < 10; i++) {
    files.add(`user-assets/receipts/r${i}.jpg`);
    addTransaction(`t${i}`, i, { receipt_uri: `receipts/r${i}.jpg` });
  }
  await engine.syncNow();
  expect(apiUploadMedia).toHaveBeenCalledTimes(10);
  expect(most).toBe(4);
});

it('tries a missing image again on a later sync only after a while', async () => {
  (apiDownloadMedia as jest.Mock).mockRejectedValue(new Error('404'));
  app.exec(
    "INSERT INTO sync_media_missing (path, channel) VALUES ('receipts/gone.jpg', 'personal')",
  );
  await engine.syncNow();
  expect(apiDownloadMedia).toHaveBeenCalledTimes(1);
  await engine.syncNow();
  await engine.syncNow();
  expect(apiDownloadMedia).toHaveBeenCalledTimes(1);
  const later = Date.now() + 11 * 60_000;
  jest.spyOn(Date, 'now').mockReturnValue(later);
  await engine.syncNow();
  expect(apiDownloadMedia).toHaveBeenCalledTimes(2);
  jest.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// Edge cases around the fewer round trips

function cloudTables(db: DatabaseSync) {
  db.exec(
    'CREATE TABLE sync_rows (table_name TEXT, row_id TEXT, data TEXT, rev TEXT, origin TEXT, updated_at INTEGER, PRIMARY KEY(table_name,row_id)); CREATE TABLE sync_info (key TEXT PRIMARY KEY, value TEXT);',
  );
}

function putRow(db: DatabaseSync, id: string, row: Record<string, unknown>, rev: string) {
  db.prepare('INSERT OR REPLACE INTO sync_rows VALUES (?, ?, ?, ?, ?, ?)').run(
    'transactions',
    id,
    JSON.stringify(row),
    rev,
    'another-phone',
    1,
  );
}

function localRow(id: string): Record<string, unknown> | undefined {
  return app.prepare('SELECT * FROM transactions WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
}

/** A shared ledger "family" and an engine on its own (fake) cloud database. */
function shareFamily(state: { attached?: boolean; detached?: boolean } = {}) {
  app.exec(
    `INSERT INTO ledgers (id, name, sort_order, created_at, updated_at) VALUES ('family', 'Family', 1, '${now}', '${now}')`,
  );
  saveSharedLedger({
    ledgerId: 'family',
    shareId: 'family-share',
    role: 'owner',
    name: 'Family',
    ownerName: 'Owner',
    memberCount: 2,
    active: true,
  });
  if (state.attached) app.exec("INSERT INTO sync_state VALUES ('attached:family-share', '1')");
  if (state.detached) app.exec("INSERT INTO sync_state VALUES ('detached:family-share', '1')");
  const ledgerCloud = new DatabaseSync(':memory:');
  cloudTables(ledgerCloud);
  const log = { calls: [] as string[], unpushed: 0 };
  const replica = {
    all: async (sql: string, args: (string | number | null)[] = []) =>
      ledgerCloud.prepare(sql).all(...args),
    run: async (sql: string, args: (string | number | null)[] = []) => {
      log.unpushed += 1;
      return ledgerCloud.prepare(sql).run(...args);
    },
    exec: async (sql: string) => void ledgerCloud.exec(sql),
    transaction: async (fn: () => Promise<void>) => {
      ledgerCloud.exec('BEGIN');
      try {
        await fn();
        ledgerCloud.exec('COMMIT');
      } catch (error) {
        ledgerCloud.exec('ROLLBACK');
        throw error;
      }
    },
    pull: async () => {
      log.calls.push('pull');
      return false;
    },
    push: async () => {
      log.calls.push('push');
      log.unpushed = 0;
    },
    stats: async () => ({ cdcOperations: log.unpushed, mainWalSize: 0 }),
    checkpoint: async () => undefined,
  };
  const ledgerEngine = new SyncEngine({
    userId: 'test-user',
    channel: 'family-share',
    ledgerId: 'family',
    url: 'local-test',
    getTursoToken: async () => 'local-test',
    getSessionToken: async () => 'local-test',
    mediaPath: '/v1/ledgers/family-share/media',
    deviceName: 'Test',
  });
  Object.assign(ledgerEngine, { replica });
  return { ledgerEngine, ledgerCloud, log };
}

function addFamilyTransaction(id: string, amount: number) {
  app
    .prepare(
      'INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run(id, 'family', 'expense', amount, 'USD', '2026-11-05', now, now);
}

describe('shared ledgers', () => {
  it('sync with one pull when idle and push only for an edit', async () => {
    const { ledgerEngine, ledgerCloud, log } = shareFamily({ attached: true, detached: true });
    await ledgerEngine.syncNow();
    log.calls = [];
    await ledgerEngine.syncNow();
    expect(log.calls).toEqual(['pull']);
    addFamilyTransaction('groceries', 30);
    const outcome = await ledgerEngine.syncNow();
    expect(log.calls).toEqual(['pull', 'pull', 'push']);
    expect(outcome.pushed).toBe(true);
    expect(ledgerCloud.prepare('SELECT COUNT(*) AS n FROM sync_rows').get()?.n).toBeGreaterThan(0);
    ledgerCloud.close();
  });

  it('push while a ledger is being attached, even with nothing new to send', async () => {
    const { ledgerEngine, ledgerCloud, log } = shareFamily();
    const outcome = await ledgerEngine.syncNow();
    expect(log.calls).toContain('push');
    expect(outcome.pushed).toBe(true);
    ledgerCloud.close();
  });

  it("push the user's own copy when only a ledger's detach changed it", async () => {
    // The ledger's rows went to its own database; this phone's copy still has one.
    const { ledgerCloud } = shareFamily({ attached: true });
    addFamilyTransaction('groceries', 30);
    app.exec('DELETE FROM sync_outbox');
    putRow(cloud, 'groceries', { ...localRow('groceries') }, 'rev-1');
    await engine.syncNow();
    expect(rounds()).toEqual(['pull', 'push']);
    expect(cloudRow('groceries')).toBeNull();
    ledgerCloud.close();
  });

  it("leave a shared ledger's rows out of a replaced copy of the user's own data", async () => {
    const { ledgerCloud } = shareFamily({ attached: true, detached: true });
    addFamilyTransaction('groceries', 30);
    addTransaction('lunch', 12);
    // A stray row of the shared ledger in the user's own copy.
    putRow(cloud, 'groceries', { ...localRow('groceries') }, 'rev-1');
    await engine.uploadAllReplacingCloud();
    expect(cloudRow('groceries')).toBeNull();
    expect(cloudRow('lunch')?.amount).toBe(12);
    ledgerCloud.close();
  });
});

describe('tax returns in a shared ledger', () => {
  const FAMILY = {
    ledgerId: 'family',
    shareId: 'family-share',
    role: 'owner' as const,
    name: 'Family',
    ownerName: 'Owner',
    memberCount: 2,
    active: true,
  };
  const inCopy = (db: DatabaseSync, table: string, id: string) =>
    !!db.prepare('SELECT 1 FROM sync_rows WHERE table_name = ? AND row_id = ?').get(table, id);

  it('move into the ledger once, from the copy an older version kept them in', async () => {
    const { ledgerEngine, ledgerCloud } = shareFamily({ attached: true, detached: true });
    // An older version kept a return made before the ledger was shared in the
    // user's own copy (its rows routed there whatever their ledger).
    removeSharedLedger('family');
    app
      .prepare(
        "INSERT INTO tax_profiles (id, ledger_id, country, year, name, created_at, updated_at) VALUES ('return', 'family', 'MY', 2026, 'Me', ?, ?)",
      )
      .run(now, now);
    app
      .prepare(
        "INSERT INTO tax_claims (id, profile_id, relief_key, amount, label, date, created_at, updated_at) VALUES ('epf', 'return', 'epf', 4000, 'EPF', '2026-12-01', ?, ?)",
      )
      .run(now, now);
    await engine.syncNow();
    expect(inCopy(cloud, 'tax_profiles', 'return')).toBe(true);
    saveSharedLedger(FAMILY);
    app.exec("DELETE FROM sync_state WHERE key = 'ledger_routed_tables'");

    await engine.syncNow();
    await ledgerEngine.syncNow();
    expect(inCopy(ledgerCloud, 'tax_profiles', 'return')).toBe(true);
    expect(inCopy(ledgerCloud, 'tax_claims', 'epf')).toBe(true);
    // Only once the ledger has them do they leave the user's own copy.
    expect(inCopy(cloud, 'tax_profiles', 'return')).toBe(true);
    await engine.syncNow();
    expect(inCopy(cloud, 'tax_profiles', 'return')).toBe(false);
    expect(inCopy(cloud, 'tax_claims', 'epf')).toBe(false);
    expect(app.prepare("SELECT id FROM tax_claims WHERE id = 'epf'").get()).toBeTruthy();

    // Done once: the next round attaches nothing again.
    await engine.syncNow();
    expect(
      app.prepare("SELECT value FROM sync_state WHERE key = 'attached:family-share'").get()?.value,
    ).toBe('1');
    ledgerCloud.close();
  });

  it('leave a ledger this phone holds none in attached', async () => {
    const { ledgerCloud } = shareFamily({ attached: true, detached: true });
    await engine.syncNow();
    app.exec("DELETE FROM sync_state WHERE key = 'ledger_routed_tables'");
    await engine.syncNow();
    expect(
      app.prepare("SELECT value FROM sync_state WHERE key = 'attached:family-share'").get()?.value,
    ).toBe('1');
    ledgerCloud.close();
  });

  it("show a member the ledger's returns at once after an update, with no new change", async () => {
    const { ledgerEngine, ledgerCloud } = shareFamily({ attached: true, detached: true });
    // An older version pulled this row with the ledger but never wrote it.
    ledgerCloud.prepare('INSERT INTO sync_rows VALUES (?, ?, ?, ?, ?, ?)').run(
      'tax_profiles',
      'owners-return',
      JSON.stringify({
        id: 'owners-return',
        ledger_id: 'family',
        country: 'MY',
        year: 2026,
        name: 'Alex',
        answers_json: '{}',
        income_json: '{}',
        sort_order: 0,
        created_at: now,
        updated_at: now,
      }),
      'rev-owner',
      'owners-phone',
      1,
    );
    app.exec("INSERT INTO sync_state VALUES ('apply_pending:family-share', '0')");
    app.exec("DELETE FROM sync_state WHERE key = 'ledger_routed_tables'");
    // Cloud Sync off: only the shared ledger syncs, never the user's own copy.
    await ledgerEngine.syncNow();
    expect(app.prepare("SELECT name FROM tax_profiles WHERE id = 'owners-return'").get()).toEqual({
      name: 'Alex',
    });
    ledgerCloud.close();
  });

  it('move an owner’s returns into the ledger with Cloud Sync off', async () => {
    const { ledgerEngine, ledgerCloud } = shareFamily({ attached: true, detached: true });
    app
      .prepare(
        "INSERT INTO tax_profiles (id, ledger_id, country, year, name, created_at, updated_at) VALUES ('return', 'family', 'MY', 2026, 'Me', ?, ?)",
      )
      .run(now, now);
    // Made by an older version, which sent it nowhere but the user's own copy.
    app.exec("DELETE FROM sync_outbox WHERE table_name = 'tax_profiles'");
    app.exec("DELETE FROM sync_state WHERE key = 'ledger_routed_tables'");
    await ledgerEngine.syncNow();
    expect(inCopy(ledgerCloud, 'tax_profiles', 'return')).toBe(true);
    ledgerCloud.close();
  });

  it('sync a return made in the ledger with the ledger, not the user', async () => {
    const { ledgerEngine, ledgerCloud } = shareFamily({ attached: true, detached: true });
    app
      .prepare(
        "INSERT INTO tax_profiles (id, ledger_id, country, year, name, created_at, updated_at) VALUES ('ours', 'family', 'MY', 2026, 'Us', ?, ?)",
      )
      .run(now, now);
    await engine.syncNow();
    await ledgerEngine.syncNow();
    expect(inCopy(ledgerCloud, 'tax_profiles', 'ours')).toBe(true);
    expect(inCopy(cloud, 'tax_profiles', 'ours')).toBe(false);
    ledgerCloud.close();
  });
});

describe('with one pull per sync', () => {
  beforeEach(async () => {
    addTransaction('lunch', 12);
    addTransaction('dinner', 20);
    await engine.syncNow();
    calls = [];
  });

  it("takes another phone's delete over an edit made here meanwhile", async () => {
    const stored = cloudRow('lunch')!;
    const { rev: _rev, ...row } = stored;
    putRow(cloud, 'lunch', { ...row, deleted_at: now }, 'rev-other');
    remoteChanged = true;
    app.exec("UPDATE transactions SET amount = 99 WHERE id = 'lunch'");
    await engine.syncNow();
    expect(cloudRow('lunch')?.deleted_at).toBe(now);
    expect(localRow('lunch')?.deleted_at).toBe(now);
  });

  it("applies another phone's change in the same sync that sends this phone's", async () => {
    const { rev: _rev, ...row } = cloudRow('dinner')!;
    putRow(cloud, 'dinner', { ...row, amount: 50 }, 'rev-other');
    remoteChanged = true;
    app.exec("UPDATE transactions SET amount = 13 WHERE id = 'lunch'");
    const outcome = await engine.syncNow();
    expect(rounds()).toEqual(['pull', 'push']);
    expect(localRow('dinner')?.amount).toBe(50);
    expect(cloudRow('lunch')?.amount).toBe(13);
    expect(outcome.appliedRows).toBe(1);
  });

  it('keeps an edit made here over a stale copy of the same row from the pull', async () => {
    const { rev: _rev, ...row } = cloudRow('lunch')!;
    putRow(cloud, 'lunch', { ...row, amount: 77 }, 'rev-other');
    remoteChanged = true;
    app.exec("UPDATE transactions SET amount = 14 WHERE id = 'lunch'");
    await engine.syncNow();
    expect(localRow('lunch')?.amount).toBe(14);
    expect(cloudRow('lunch')?.amount).toBe(14);
  });
});

describe('images', () => {
  it('stop the push when one keeps failing to upload, and the retry sends only the rest', async () => {
    let failing = true;
    const sent: string[] = [];
    (apiUploadMedia as jest.Mock).mockImplementation(async (_token, _media, path: string) => {
      sent.push(path);
      if (failing && path === 'receipts/r2.jpg') {
        throw Object.assign(new Error('upload failed'), { code: 'server', status: 502 });
      }
    });
    for (let i = 0; i < 6; i++) {
      files.add(`user-assets/receipts/r${i}.jpg`);
      addTransaction(`t${i}`, i, { receipt_uri: `receipts/r${i}.jpg` });
    }
    await expect(engine.syncNow()).rejects.toThrow('upload failed');
    // No row may reach another phone before its image can.
    expect(calls).not.toContain('push');
    // Tried three times in the round before giving up.
    expect(sent.filter((path) => path === 'receipts/r2.jpg')).toHaveLength(3);
    failing = false;
    sent.length = 0;
    await engine.syncNow();
    expect(calls).toContain('push');
    // The next round sends only what had not gone up: the others are not
    // uploaded twice.
    expect(sent).toEqual(['receipts/r2.jpg']);
    expect(app.prepare('SELECT COUNT(*) AS n FROM sync_media_pending').get()?.n).toBe(0);
  }, 15_000);

  // 2026-11-10: four people turning Cloud Sync on were sent back to the
  // sign-in screen because one image upload failed once (CloudSyncApiError
  // "server" from uploadMedia). Cloudflare saw the same uploads end with the
  // phone closing the connection, and the same images went up a minute later.
  // A failure in a link drops the session, so one blip cost the whole setup.
  it('try a failed upload again in the same round before giving up', async () => {
    const tries = new Map<string, number>();
    (apiUploadMedia as jest.Mock).mockImplementation(async (_token, _media, path: string) => {
      const n = (tries.get(path) ?? 0) + 1;
      tries.set(path, n);
      if (path === 'receipts/r1.jpg' && n === 1) {
        throw Object.assign(new Error('server: http_500'), { code: 'server', status: 500 });
      }
      // How uploadMedia reports an upload that broke on the phone.
      if (path === 'receipts/r3.jpg' && n === 1) {
        throw Object.assign(new Error('network'), { code: 'network', status: 0 });
      }
      // 2026-11-12, 1.7.5: "server: http_408". The Worker never answers 408
      // (Cloudflare logged none for its host that week), so something on the
      // way timed the upload out: not a refusal of the image.
      if (path === 'receipts/r4.jpg' && n === 1) {
        throw Object.assign(new Error('server: http_408'), { code: 'server', status: 408 });
      }
    });
    for (let i = 0; i < 5; i++) {
      files.add(`user-assets/receipts/r${i}.jpg`);
      addTransaction(`t${i}`, i, { receipt_uri: `receipts/r${i}.jpg` });
    }
    await expect(engine.syncNow()).resolves.toMatchObject({ pushed: true });
    expect(tries.get('receipts/r1.jpg')).toBe(2);
    expect(tries.get('receipts/r3.jpg')).toBe(2);
    expect(tries.get('receipts/r4.jpg')).toBe(2);
    expect(app.prepare('SELECT COUNT(*) AS n FROM sync_media_pending').get()?.n).toBe(0);
  }, 15_000);

  it.each([
    ['the session was refused', 'unauthorized', 401],
    ['Pro was refused', 'not_pro', 403],
    ['the request was malformed', 'server', 400],
  ] as const)('do not try again when %s', async (_case, code, status) => {
    const { CloudSyncApiError } = jest.requireActual<
      typeof import('~/features/cloudSync/services/cloudSyncApi')
    >('~/features/cloudSync/services/cloudSyncApi');
    (apiUploadMedia as jest.Mock).mockRejectedValue(new CloudSyncApiError(code, status));
    files.add('user-assets/receipts/r0.jpg');
    addTransaction('t0', 1, { receipt_uri: 'receipts/r0.jpg' });
    await expect(engine.syncNow()).rejects.toThrow(code);
    expect(apiUploadMedia).toHaveBeenCalledTimes(1);
  });

  it('given up on are asked for once per launch, and fetched when they arrived after all', async () => {
    (apiDownloadMedia as jest.Mock).mockResolvedValue(undefined);
    (apiExistingMedia as jest.Mock).mockClear();
    app.exec(`INSERT INTO sync_media_missing (path, channel, attempts) VALUES
      ('receipts/late.jpg', 'personal', 10), ('receipts/gone.jpg', 'personal', 10)`);
    (apiExistingMedia as jest.Mock).mockResolvedValueOnce(new Set(['receipts/late.jpg']));
    await engine.syncNow();
    expect((apiDownloadMedia as jest.Mock).mock.calls.map((call) => call[2])).toEqual([
      'receipts/late.jpg',
    ]);
    expect(app.prepare('SELECT path FROM sync_media_missing').all()).toEqual([
      { path: 'receipts/gone.jpg' },
    ]);
    const clock = jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 11 * 60_000);
    await engine.syncNow();
    clock.mockRestore();
    expect(apiExistingMedia).toHaveBeenCalledTimes(1);
  });

  it('given up on stay that way when asking fails, and the sync goes on', async () => {
    app.exec(
      "INSERT INTO sync_media_missing (path, channel, attempts) VALUES ('receipts/gone.jpg', 'personal', 10)",
    );
    (apiExistingMedia as jest.Mock).mockRejectedValueOnce(new Error('offline'));
    addTransaction('lunch', 12);
    await expect(engine.syncNow()).resolves.toMatchObject({ pushed: true });
  });

  describe('the cloud refuses', () => {
    const { CloudSyncApiError } = jest.requireActual<
      typeof import('~/features/cloudSync/services/cloudSyncApi')
    >('~/features/cloudSync/services/cloudSyncApi');
    const queued = () =>
      app
        .prepare('SELECT path FROM sync_media_pending ORDER BY path')
        .all()
        .map((row) => row.path);
    const sent = () => (apiUploadMedia as jest.Mock).mock.calls.map((call) => call[2]);
    const refuse = (status: number, only?: string) =>
      (apiUploadMedia as jest.Mock).mockImplementation(async (_token, _media, path: string) => {
        if (!only || path === only) {
          throw new CloudSyncApiError(status === 429 ? 'rate_limited' : 'server', status);
        }
      });
    let clock: jest.SpyInstance<number, []>;
    beforeEach(() => {
      clock = jest.spyOn(Date, 'now');
      for (let i = 0; i < 6; i++) {
        files.add(`user-assets/receipts/r${i}.jpg`);
        addTransaction(`t${i}`, i, { receipt_uri: `receipts/r${i}.jpg` });
      }
    });
    afterEach(() => clock.mockRestore());
    const later = (ms: number) => {
      const at = Date.now() + ms;
      clock.mockImplementation(() => at);
    };

    it.each([411, 413, 415])(
      'one with %i: everything else still syncs, and it waits hours for another try',
      async (status) => {
        refuse(status, 'receipts/r2.jpg');
        await expect(engine.syncNow()).resolves.toMatchObject({ pushed: true });
        expect(pushedRow('t2')?.receipt_uri).toBe('receipts/r2.jpg');
        expect(sent()).toHaveLength(6);
        expect(queued()).toEqual(['receipts/r2.jpg']);

        // Not sent again with every sync: that is up to 15 MB of the user's data.
        (apiUploadMedia as jest.Mock).mockClear();
        addTransaction('later', 9);
        await expect(engine.syncNow()).resolves.toMatchObject({ pushed: true });
        expect(sent()).toEqual([]);

        (apiUploadMedia as jest.Mock).mockReset().mockResolvedValue(undefined);
        later(7 * 60 * 60_000);
        await engine.syncNow();
        expect(sent()).toEqual(['receipts/r2.jpg']);
        expect(queued()).toEqual([]);
      },
    );

    it.each([
      [429, 61_000],
      [507, 61 * 60_000],
    ])(
      'all of them with %i: the rows still sync, and the images go up later',
      async (status, wait) => {
        refuse(status);
        await expect(engine.syncNow()).resolves.toMatchObject({ pushed: true });
        expect(pushedRow('t5')).not.toBeNull();
        // Only the four already on their way were tried, each once.
        expect(sent()).toHaveLength(4);
        expect(queued()).toHaveLength(6);

        (apiUploadMedia as jest.Mock).mockReset().mockResolvedValue(undefined);
        await engine.syncNow();
        expect(sent()).toEqual([]);
        later(wait);
        await engine.syncNow();
        expect(sent()).toHaveLength(6);
        expect(queued()).toEqual([]);
      },
    );
  });

  // Ledger icons were not synced before: phones that already have the rows
  // still have to send, or get, the pictures.
  it('of a column an update starts syncing are sent and fetched once, on the channel of their row', async () => {
    const { ledgerCloud } = shareFamily({ attached: true, detached: true });
    await engine.syncNow();
    const { CURRENT_SYNCED_SHAPE } = jest.requireActual<
      typeof import('~/features/cloudSync/lib/syncTables')
    >('~/features/cloudSync/lib/syncTables');
    const { ledgers: _added, ...assets } = CURRENT_SYNCED_SHAPE.assets;
    const icon = (id: string, file: string) =>
      app
        .prepare(
          `INSERT INTO ledgers (id, emoji, sort_order, created_at, updated_at) VALUES (?, ?, 1, ?, ?)
           ON CONFLICT(id) DO UPDATE SET emoji = excluded.emoji`,
        )
        .run(id, `category-icons/${file}`, now, now);
    icon('here', 'here.png');
    icon('elsewhere', 'elsewhere.png');
    icon('family', 'family.png');
    app.exec('DELETE FROM sync_outbox; DELETE FROM sync_media_pending');
    files.add('user-assets/category-icons/here.png');
    files.add('user-assets/category-icons/family.png');
    app
      .prepare("UPDATE sync_state SET value = ? WHERE key = 'synced_shape'")
      .run(JSON.stringify({ ...CURRENT_SYNCED_SHAPE, assets }));
    (apiUploadMedia as jest.Mock).mockReset().mockResolvedValue(undefined);
    (apiDownloadMedia as jest.Mock).mockReset().mockRejectedValue(new Error('404'));
    await engine.syncNow();
    expect((apiUploadMedia as jest.Mock).mock.calls.map((call) => call[2])).toEqual([
      'category-icons/here.png',
    ]);
    const queued = (table: string) =>
      app
        .prepare(`SELECT path, channel FROM ${table}`)
        .all()
        .map((row) => ({ ...row }));
    expect(queued('sync_media_missing')).toEqual([
      { path: 'category-icons/elsewhere.png', channel: 'personal' },
    ]);
    // The shared ledger's own waits for that ledger's sync.
    const [shared, ...others] = queued('sync_media_pending');
    expect(shared).toMatchObject({ path: 'category-icons/family.png' });
    expect(shared.channel).not.toBe('personal');
    expect(others).toEqual([]);
    ledgerCloud.close();
  });

  it('download one a pulled row names at once, while failed ones wait', async () => {
    (apiDownloadMedia as jest.Mock).mockRejectedValue(new Error('404'));
    app.exec(
      "INSERT INTO sync_media_missing (path, channel) VALUES ('receipts/gone.jpg', 'personal')",
    );
    await engine.syncNow();
    (apiDownloadMedia as jest.Mock).mockClear();
    (apiDownloadMedia as jest.Mock).mockResolvedValue(undefined);
    addTransaction('lunch', 12);
    await engine.syncNow();
    const { rev: _rev, ...row } = cloudRow('lunch')!;
    putRow(cloud, 'photo', { ...row, id: 'photo', receipt_uri: 'receipts/new.jpg' }, 'rev-other');
    remoteChanged = true;
    await engine.syncNow();
    const paths = (apiDownloadMedia as jest.Mock).mock.calls.map((call) => call[2]);
    expect(paths).toEqual(['receipts/new.jpg']);
  });
});

describe("the choice screen's last change", () => {
  const info = () =>
    Object.fromEntries(
      cloud
        .prepare('SELECT key, value FROM sync_info')
        .all()
        .map((row) => [String(row.key), row.value]),
    );
  const infoWrites = () => calls.filter((call) => call.endsWith('SYNC_INFO'));
  const thisPhone = () =>
    String(cloud.prepare("SELECT origin FROM sync_rows WHERE row_id = 'lunch'").get()?.origin);
  const otherPhoneRow = (id: string, updatedAt: number, origin = 'other-phone') => {
    const { rev: _rev, ...row } = cloudRow('lunch')!;
    cloud
      .prepare('INSERT INTO sync_rows VALUES (?, ?, ?, ?, ?, ?)')
      .run('transactions', id, JSON.stringify({ ...row, id }), `rev-${id}`, origin, updatedAt);
  };

  afterEach(() => jest.restoreAllMocks());

  it('names this phone once, so later edits do not rewrite sync_info', async () => {
    addTransaction('lunch', 12);
    await engine.syncNow();
    expect(info()).toEqual({ [`device_name:${thisPhone()}`]: 'Test' });
    calls = [];
    addTransaction('dinner', 30);
    await engine.syncNow();
    expect(rounds()).toEqual(['pull', 'push']);
    expect(infoWrites()).toEqual([]);
  });

  it("writes this phone's name again when it changes", async () => {
    addTransaction('lunch', 12);
    await engine.syncNow();
    const renamed = new SyncEngine({
      userId: 'test-user',
      channel: 'personal',
      url: 'local-test',
      getTursoToken: async () => 'local-test',
      getSessionToken: async () => 'local-test',
      mediaPath: '/v1/media',
      deviceName: 'Renamed',
    });
    Object.assign(renamed, { replica: (engine as unknown as { replica: unknown }).replica });
    calls = [];
    addTransaction('dinner', 30);
    await renamed.syncNow();
    expect(info()[`device_name:${thisPhone()}`]).toBe('Renamed');
    expect(infoWrites()).toEqual(['DELETE FROM SYNC_INFO', 'INSERT INTO SYNC_INFO']);
  });

  it("leaves a shared ledger's database without names", async () => {
    const { ledgerEngine, ledgerCloud } = shareFamily({ attached: true, detached: true });
    addFamilyTransaction('groceries', 30);
    await ledgerEngine.syncNow();
    expect(ledgerCloud.prepare('SELECT COUNT(*) AS n FROM sync_rows').get()?.n).toBeGreaterThan(0);
    expect(ledgerCloud.prepare('SELECT COUNT(*) AS n FROM sync_info').get()?.n).toBe(0);
    ledgerCloud.close();
  });

  it('never writes the keys older versions read', async () => {
    const start = Date.now();
    addTransaction('lunch', 12);
    await engine.syncNow();
    calls = [];
    jest.spyOn(Date, 'now').mockReturnValue(start + 25 * 3_600_000);
    addTransaction('dinner', 30);
    await engine.syncNow();
    expect(infoWrites()).toEqual([]);
    expect(info()).not.toHaveProperty('last_synced_at');
  });

  it("shows the newest row's time and phone", async () => {
    addTransaction('lunch', 12);
    await engine.syncNow();
    const later = Date.now() + 60_000;
    otherPhoneRow('from-pixel', later);
    cloud.prepare("INSERT INTO sync_info VALUES ('device_name:other-phone', 'Pixel 10')").run();
    await expect(engine.summarizeCloud()).resolves.toMatchObject({
      lastSyncedAt: later,
      lastDeviceName: 'Pixel 10',
    });
  });

  it('uses the keys an older version wrote when they are newer', async () => {
    addTransaction('lunch', 12);
    await engine.syncNow();
    // An older version names itself only in these keys, on every push.
    const later = Date.now() + 60_000;
    otherPhoneRow('from-old-app', later - 5, 'old-phone');
    cloud.exec(
      `DELETE FROM sync_info WHERE key IN ('last_synced_at', 'last_device_name');
       INSERT INTO sync_info VALUES ('last_synced_at', '${later}'), ('last_device_name', 'Old iPhone');`,
    );
    await expect(engine.summarizeCloud()).resolves.toMatchObject({
      lastSyncedAt: later,
      lastDeviceName: 'Old iPhone',
    });
  });

  it('names no phone when the newest row is from one it cannot name', async () => {
    addTransaction('lunch', 12);
    await engine.syncNow();
    const later = Date.now() + 60_000;
    otherPhoneRow('from-unknown', later, 'unknown-phone');
    await expect(engine.summarizeCloud()).resolves.toMatchObject({
      lastSyncedAt: later,
      lastDeviceName: null,
    });
  });
});

describe('tax claims tagged to the same entry', () => {
  const claim = (id: string) =>
    app.prepare('SELECT * FROM tax_claims WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
  /** A claim in the cloud copy, as another phone sent it. */
  const putCloudClaim = (id: string, amount: number) =>
    cloud.prepare('INSERT OR REPLACE INTO sync_rows VALUES (?, ?, ?, ?, ?, ?)').run(
      'tax_claims',
      id,
      JSON.stringify({
        id,
        profile_id: 'return',
        relief_key: 'medical_serious',
        transaction_id: 'clinic',
        amount,
        label: 'Clinic',
        date: '2026-11-05',
        created_at: '2026-11-06T00:00:00.000Z',
        updated_at: '2026-11-06T00:00:00.000Z',
      }),
      `rev-${id}`,
      'another-phone',
      1,
    );
  const addLocalClaim = (id: string, amount: number) =>
    app
      .prepare(
        "INSERT INTO tax_claims (id, profile_id, relief_key, transaction_id, amount, label, date, receipt_uri, created_at, updated_at) VALUES (?, 'return', 'medical_serious', 'clinic', ?, 'Dental', '2026-11-05', 'receipts/mine.jpg', ?, ?)",
      )
      .run(id, amount, now, now);

  beforeEach(async () => {
    app
      .prepare(
        "INSERT INTO tax_profiles (id, ledger_id, country, year, name, created_at, updated_at) VALUES ('return', 'default', 'MY', 2026, 'Me', ?, ?)",
      )
      .run(now, now);
    addTransaction('clinic', -450);
    await engine.syncNow();
    calls = [];
  });

  // Every claim is an amount with its own description and receipts, so a
  // clash on the entry costs the higher id its tag, never the amount.
  it("keep this phone's amount, untagged, when the other phone's sorts first", async () => {
    addLocalClaim('z-local', 450);
    await engine.syncNow();
    putCloudClaim('a-cloud', 200);
    remoteChanged = true;
    await engine.syncNow();
    expect(claim('a-cloud')).toMatchObject({ transaction_id: 'clinic', amount: 200 });
    expect(claim('z-local')).toMatchObject({
      transaction_id: null,
      amount: 450,
      receipt_uri: 'receipts/mine.jpg',
      deleted_at: null,
    });
  });

  it("write the other phone's amount untagged when this phone's sorts first", async () => {
    addLocalClaim('a-local', 450);
    await engine.syncNow();
    putCloudClaim('z-cloud', 200);
    remoteChanged = true;
    await engine.syncNow();
    expect(claim('a-local')).toMatchObject({ transaction_id: 'clinic', amount: 450 });
    expect(claim('z-cloud')).toMatchObject({ transaction_id: null, amount: 200, deleted_at: null });
  });
});

describe('exchange rates', () => {
  const addRate = (id: string, quote: string, source: 'api' | 'manual', rate = 1.5) =>
    app
      .prepare(
        `INSERT INTO exchange_rates (id, base_currency, quote_currency, rate, as_of_date, source, updated_at)
         VALUES (?, 'USD', ?, ?, '2026-11-05', ?, ?)`,
      )
      .run(id, quote, rate, source, now);
  const rateRow = (id: string) =>
    app.prepare('SELECT * FROM exchange_rates WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
  const cloudRate = (id: string) => {
    const row = cloud
      .prepare("SELECT data FROM sync_rows WHERE table_name = 'exchange_rates' AND row_id = ?")
      .get(id);
    return row ? (JSON.parse(String(row.data)) as Record<string, unknown>) : null;
  };
  /** A rate in the cloud copy, as another phone (or an older version) sent it. */
  const putCloudRate = (id: string, quote: string, source: string, rate: number, rev: string) =>
    cloud.prepare('INSERT OR REPLACE INTO sync_rows VALUES (?, ?, ?, ?, ?, ?)').run(
      'exchange_rates',
      id,
      JSON.stringify({
        id,
        base_currency: 'USD',
        quote_currency: quote,
        rate,
        as_of_date: '2026-11-06',
        source,
        updated_at: '2026-11-06T00:00:00.000Z',
      }),
      rev,
      'another-phone',
      1,
    );
  const outboxCount = () =>
    Number(app.prepare('SELECT COUNT(*) AS n FROM sync_outbox').get()?.n ?? 0);

  beforeEach(async () => {
    await engine.syncNow();
    calls = [];
  });

  it('stay on the phone when downloaded, so the daily refresh sends nothing', async () => {
    addRate('eur', 'EUR', 'api');
    addRate('gbp', 'GBP', 'api');
    app.exec("UPDATE exchange_rates SET rate = 2, updated_at = 'later' WHERE source = 'api'");
    expect(outboxCount()).toBe(0);
    await engine.syncNow();
    expect(rounds()).toEqual(['pull']);
    expect(cloudRate('eur')).toBeNull();
  });

  it('sync when typed, including a downloaded rate the user overrides', async () => {
    addRate('jpy', 'JPY', 'manual', 150);
    addRate('eur', 'EUR', 'api');
    await engine.syncNow();
    expect(cloudRate('jpy')).toMatchObject({ rate: 150, source: 'manual' });
    expect(cloudRate('eur')).toBeNull();
    app.exec("UPDATE exchange_rates SET rate = 0.9, source = 'manual' WHERE id = 'eur'");
    await engine.syncNow();
    expect(cloudRate('eur')).toMatchObject({ rate: 0.9, source: 'manual' });
    app.exec("DELETE FROM exchange_rates WHERE id = 'jpy'");
    await engine.syncNow();
    expect(cloudRate('jpy')).toBeNull();
  });

  it('return to automatic on every phone, keeping the number until its next download', async () => {
    addRate('jpy', 'JPY', 'manual', 150);
    await engine.syncNow();
    app.exec("UPDATE exchange_rates SET rate = 155, source = 'api' WHERE id = 'jpy'");
    await engine.syncNow();
    expect(cloudRate('jpy')).toBeNull();
    expect(rateRow('jpy')).toMatchObject({ rate: 155, source: 'api' });

    addRate('eur', 'EUR', 'manual', 0.9);
    await engine.syncNow();
    // Another phone returned it to automatic.
    cloud.exec("DELETE FROM sync_rows WHERE row_id = 'eur'");
    remoteChanged = true;
    await engine.syncNow();
    expect(rateRow('eur')).toMatchObject({ rate: 0.9, source: 'api', updated_at: '' });
    expect(outboxCount()).toBe(0);
  });

  it("keep this phone's downloaded rates over an older version's", async () => {
    addRate('eur', 'EUR', 'api', 0.8);
    putCloudRate('eur', 'EUR', 'api', 0.5, 'rev-old');
    remoteChanged = true;
    await engine.syncNow();
    expect(rateRow('eur')?.rate).toBe(0.8);
    // Its delete leaves this phone's rate too.
    cloud.exec("DELETE FROM sync_rows WHERE row_id = 'eur'");
    remoteChanged = true;
    await engine.syncNow();
    expect(rateRow('eur')?.rate).toBe(0.8);
    expect(outboxCount()).toBe(0);
  });

  it("take a typed rate from another phone over this phone's downloaded one", async () => {
    // The pulled row's id sorts after the local one, which would win a clash
    // between two synced rows.
    addRate('a-local', 'EUR', 'api', 0.8);
    putCloudRate('z-typed', 'EUR', 'manual', 0.95, 'rev-typed');
    remoteChanged = true;
    await engine.syncNow();
    expect(rateRow('a-local')).toBeUndefined();
    expect(rateRow('z-typed')).toMatchObject({ rate: 0.95, source: 'manual' });
    expect(outboxCount()).toBe(0);
    expect(cloudRate('z-typed')).toMatchObject({ rate: 0.95 });
  });

  it("keep a typed rate over an older version's downloaded one with a lower id", async () => {
    // An older version still sends its downloaded rates. Its row's id sorts
    // first, which would win a clash between two synced rows and retire the
    // rate the user typed here.
    addRate('z-typed', 'EUR', 'manual', 0.95);
    await engine.syncNow();
    putCloudRate('a-old-download', 'EUR', 'api', 0.5, 'rev-old');
    remoteChanged = true;
    await engine.syncNow();
    expect(rateRow('z-typed')).toMatchObject({ rate: 0.95, source: 'manual' });
    expect(rateRow('a-old-download')).toBeUndefined();
    expect(cloudRate('z-typed')).toMatchObject({ rate: 0.95 });
  });

  it("leave an older version's downloaded rates out of a copy this phone replaces", async () => {
    addRate('eur', 'EUR', 'api', 0.8);
    addRate('jpy', 'JPY', 'manual', 150);
    putCloudRate('old-gbp', 'GBP', 'api', 0.7, 'rev-old');
    putCloudRate('eur', 'EUR', 'api', 0.5, 'rev-old-eur');
    await engine.uploadAllReplacingCloud();
    expect(cloudRate('old-gbp')).toBeNull();
    expect(cloudRate('eur')).toBeNull();
    expect(cloudRate('jpy')).toMatchObject({ rate: 150 });
    expect(rateRow('eur')?.rate).toBe(0.8);
  });

  it("keep this phone's downloaded rates when it takes the cloud copy", async () => {
    addRate('eur', 'EUR', 'api', 0.8);
    addRate('jpy', 'JPY', 'manual', 150);
    putCloudRate('cad', 'CAD', 'manual', 1.4, 'rev-cad');
    putCloudRate('old-gbp', 'GBP', 'api', 0.7, 'rev-old');
    await engine.replaceLocalWithCloud();
    expect(rateRow('eur')?.rate).toBe(0.8);
    expect(rateRow('jpy')).toBeUndefined();
    expect(rateRow('cad')).toMatchObject({ rate: 1.4, source: 'manual' });
    expect(rateRow('old-gbp')).toBeUndefined();
  });

  it('replace triggers an earlier version made, which queued downloaded rates', async () => {
    app.exec(`
      DROP TRIGGER m2t_sync_exchange_rates_ins;
      CREATE TRIGGER m2t_sync_exchange_rates_ins AFTER INSERT ON exchange_rates BEGIN
        INSERT INTO sync_outbox (table_name, row_id, seq) VALUES ('exchange_rates', NEW.id, 1);
      END;
      DELETE FROM sync_state WHERE key = 'capture_version';
    `);
    addRate('queued', 'CHF', 'api');
    expect(outboxCount()).toBe(1);
    putCloudRate('queued', 'CHF', 'api', 0.9, 'rev-old');
    remoteChanged = true;
    await engine.syncNow();
    // The old entry goes up as a delete; the phone keeps its rate.
    expect(cloudRate('queued')).toBeNull();
    expect(rateRow('queued')).toBeDefined();
    addRate('later', 'SEK', 'api');
    expect(outboxCount()).toBe(0);
  });
});

describe('with a replica the engine cannot pull into', () => {
  /**
   * Stands in for deleting the replica and downloading the cloud copy again:
   * the engine gets a new replica object, and the old one is closed.
   */
  function spyOnRebuild() {
    const internals = engine as unknown as {
      replica: Record<string, unknown>;
      rebuildReplica: () => Promise<void>;
    };
    return jest.spyOn(internals, 'rebuildReplica').mockImplementation(async () => {
      calls.push('rebuild');
      stuckPull = false;
      const old = internals.replica;
      internals.replica = { ...old };
      for (const key of Object.keys(old)) {
        old[key] = async () => {
          throw new Error('used the closed replica');
        };
      }
    });
  }

  it('downloads it again when nothing waits to be pushed, and applies what came down', async () => {
    await engine.uploadAllReplacingCloud();
    // Another phone renamed the profile; this phone's replica is stuck.
    const { rev: _rev, ...settings } = cloudRow('primary')!;
    cloud
      .prepare("UPDATE sync_rows SET data = ?, rev = 'rev-other' WHERE row_id = 'primary'")
      .run(
        JSON.stringify({ ...settings, profile_name: 'Sam', updated_at: '2026-11-07T21:00:00Z' }),
      );
    stuckPull = true;
    const rebuild = spyOnRebuild();
    calls = [];

    await engine.syncNow();

    expect(rebuild).toHaveBeenCalledTimes(1);
    expect(calls.filter((call) => ['pull', 'rebuild', 'push'].includes(call))).toEqual([
      'pull',
      'rebuild',
    ]);
    expect(app.prepare('SELECT profile_name FROM settings').get()?.profile_name).toBe('Sam');

    // An edit right after goes up through the new replica.
    calls = [];
    addTransaction('lunch', 12);
    await engine.syncNow();
    expect(rounds()).toEqual(['pull', 'push']);
    expect(cloudRow('lunch')?.amount).toBe(12);
  });

  it('downloads again a replica restored from an older copy of its files', async () => {
    await engine.uploadAllReplacingCloud();
    stuckMessage = RESTORED;
    stuckPull = true;
    const rebuild = spyOnRebuild();
    calls = [];

    await engine.syncNow();

    expect(rebuild).toHaveBeenCalledTimes(1);
    calls = [];
    addTransaction('lunch', 12);
    await engine.syncNow();
    expect(rounds()).toEqual(['pull', 'push']);
    expect(cloudRow('lunch')?.amount).toBe(12);
  });

  it('keeps it, and fails as before, while an edit waits to be pushed', async () => {
    addTransaction('lunch', 12);
    pushError = new Error('offline');
    await expect(engine.syncNow()).rejects.toThrow('offline');
    pushError = null;
    stuckPull = true;
    const rebuild = spyOnRebuild();

    await expect(engine.syncNow()).rejects.toThrow(STUCK);
    expect(rebuild).not.toHaveBeenCalled();
  });

  it('backs off consecutive stuck-replica rebuilds instead of looping full downloads', async () => {
    await engine.uploadAllReplacingCloud();
    stuckPull = true;
    const rebuild = spyOnRebuild();

    // First rebuild runs immediately.
    await engine.syncNow();
    expect(rebuild).toHaveBeenCalledTimes(1);

    // If the replica hits a stuck error again immediately, cooldown prevents a second rebuild.
    stuckPull = true;
    await expect(engine.syncNow()).rejects.toThrow(STUCK);
    expect(rebuild).toHaveBeenCalledTimes(1);

    // A clean non-rebuild pull clears the backoff so a later stuck replica recovers immediately.
    stuckPull = false;
    await engine.syncNow();
    stuckPull = true;
    await engine.syncNow();
    expect(rebuild).toHaveBeenCalledTimes(2);
  });
});

describe('media and channel routing optimizations', () => {
  it('never downloads bundled bank logos or card designs and cleans stale bogus rows', async () => {
    // Stale bogus row queued by an older app build before launch.
    app
      .prepare(
        "INSERT INTO sync_media_missing (path, channel) VALUES ('malaysia/maybank', 'personal')",
      )
      .run();
    await engine.uploadAllReplacingCloud();
    // Another phone pushes an account using a bundled logo and bundled card design.
    cloud
      .prepare(
        `INSERT INTO sync_rows (table_name, row_id, data, rev, origin, updated_at)
         VALUES ('accounts', 'acc-bank', ?, 'r1', 'other', 1)`,
      )
      .run(
        JSON.stringify({
          id: 'acc-bank',
          ledger_id: 'default',
          name: 'Maybank',
          type: 'debit',
          currency: 'MYR',
          logo_id: 'malaysia/maybank',
          card_design: 'mascot/chick',
          starting_balance: 0,
          created_at: now,
          updated_at: now,
        }),
      );
    remoteChanged = true;
    await engine.syncNow();

    expect(apiDownloadMedia).not.toHaveBeenCalled();
    const missing = app.prepare('SELECT path FROM sync_media_missing').all();
    expect(missing).toEqual([]);
  });

  it('skips /v1/media/exists when uploading a single image, and keeps it for batches', async () => {
    (apiUploadMedia as jest.Mock).mockResolvedValue(undefined);
    await engine.uploadAllReplacingCloud();
    (apiExistingMedia as jest.Mock).mockClear();
    (apiUploadMedia as jest.Mock).mockClear();

    // Single receipt upload: straight to PUT without /exists.
    files.add('user-assets/receipts/one.jpg');
    addTransaction('tx-one', 15, { receipt_uri: 'receipts/one.jpg' });
    await engine.syncNow();
    expect(apiExistingMedia).not.toHaveBeenCalled();
    expect(apiUploadMedia).toHaveBeenCalledTimes(1);

    // Multi-image batch: checks /exists first.
    (apiExistingMedia as jest.Mock).mockClear();
    (apiUploadMedia as jest.Mock).mockClear();
    files.add('user-assets/receipts/two.jpg');
    files.add('user-assets/receipts/three.jpg');
    addTransaction('tx-two', 20, { receipt_uri: 'receipts/two.jpg' });
    addTransaction('tx-three', 30, { receipt_uri: 'receipts/three.jpg' });
    await engine.syncNow();
    expect(apiExistingMedia).toHaveBeenCalledTimes(1);
    expect(apiUploadMedia).toHaveBeenCalledTimes(2);
  });

  it('does not upload an image again when a row that already pointed at it is edited', async () => {
    await engine.uploadAllReplacingCloud();
    files.add('user-assets/receipts/lunch.jpg');
    addTransaction('lunch', 12, { receipt_uri: 'receipts/lunch.jpg' });
    await engine.syncNow();
    expect((apiUploadMedia as jest.Mock).mock.calls.map((call) => call[2])).toEqual([
      'receipts/lunch.jpg',
    ]);
    (apiUploadMedia as jest.Mock).mockClear();
    (apiExistingMedia as jest.Mock).mockClear();

    // A later edit to the same row (the amount, the note) keeps the photo.
    app.exec(
      "UPDATE transactions SET amount = 15, updated_at = '2026-11-06T00:00:00Z' WHERE id = 'lunch'",
    );
    await engine.syncNow();
    expect(cloudRow('lunch')?.amount).toBe(15);
    expect(apiUploadMedia).not.toHaveBeenCalled();
    expect(apiExistingMedia).not.toHaveBeenCalled();
    expect(app.prepare('SELECT COUNT(*) AS n FROM sync_media_pending').get()?.n).toBe(0);

    // A new photo on that row goes up.
    files.add('user-assets/receipts/lunch-2.jpg');
    app.exec(
      "UPDATE transactions SET receipt_uri = 'receipts/lunch-2.jpg', updated_at = '2026-11-07T00:00:00Z' WHERE id = 'lunch'",
    );
    await engine.syncNow();
    expect((apiUploadMedia as jest.Mock).mock.calls.map((call) => call[2])).toEqual([
      'receipts/lunch-2.jpg',
    ]);
  });

  it('does not upload the profile photo again on every settings change', async () => {
    files.add('user-assets/avatars/me.jpg');
    app.exec("UPDATE settings SET profile_avatar_uri = 'avatars/me.jpg'");
    await engine.uploadAllReplacingCloud();
    expect((apiUploadMedia as jest.Mock).mock.calls.map((call) => call[2])).toEqual([
      'avatars/me.jpg',
    ]);
    (apiUploadMedia as jest.Mock).mockClear();
    for (const [i, locale] of ['fr', 'de', 'ja'].entries()) {
      app.exec(
        `UPDATE settings SET locale = '${locale}', updated_at = '2026-11-0${i + 6}T00:00:00Z'`,
      );
      await engine.syncNow();
    }
    expect(cloudRow('primary')?.locale).toBe('ja');
    expect(apiUploadMedia).not.toHaveBeenCalled();
  });

  it('uploads only the image a row adds, not the one it already had', async () => {
    files.add('user-assets/avatars/me.jpg');
    app.exec("UPDATE settings SET profile_avatar_uri = 'avatars/me.jpg'");
    await engine.uploadAllReplacingCloud();
    (apiUploadMedia as jest.Mock).mockClear();
    files.add('user-assets/payment-qr/qr.png');
    app.exec(
      "UPDATE settings SET payment_qr_uri = 'payment-qr/qr.png', updated_at = '2026-11-06T00:00:00Z'",
    );
    await engine.syncNow();
    expect((apiUploadMedia as jest.Mock).mock.calls.map((call) => call[2])).toEqual([
      'payment-qr/qr.png',
    ]);
  });

  it('still uploads an image when the app is killed after the replica stored its row', async () => {
    await engine.uploadAllReplacingCloud();
    (apiUploadMedia as jest.Mock).mockClear();
    const replica = (engine as unknown as { replica: { transaction: Function } }).replica;
    const db = getSQLite() as unknown as { withTransactionSync: (fn: () => void) => void };
    const commit = replica.transaction;
    const write = db.withTransactionSync;
    let killed = false;
    // The replica commits the row, then the app dies before its own database
    // records the push.
    replica.transaction = async (fn: () => Promise<void>) => {
      await commit(fn);
      killed = true;
    };
    db.withTransactionSync = (fn) => {
      if (killed) throw new Error('killed');
      write(fn);
    };
    files.add('user-assets/receipts/dinner.jpg');
    addTransaction('dinner', 30, { receipt_uri: 'receipts/dinner.jpg' });
    await expect(engine.syncNow()).rejects.toThrow('killed');
    replica.transaction = commit;
    db.withTransactionSync = write;
    expect(apiUploadMedia).not.toHaveBeenCalled();

    // Relaunched: the row is already in the replica, unchanged.
    await engine.syncNow();
    expect(cloudRow('dinner')?.receipt_uri).toBe('receipts/dinner.jpg');
    expect((apiUploadMedia as jest.Mock).mock.calls.map((call) => call[2])).toEqual([
      'receipts/dinner.jpg',
    ]);
  });

  it('routes pendingChannels to personal-only or specific shared channels', () => {
    app.exec('DELETE FROM sync_outbox');
    saveSharedLedger({
      ledgerId: 'trip-1',
      shareId: 'share-trip-1',
      role: 'owner',
      name: 'Bali',
      ownerName: 'Mei',
      memberCount: 1,
      active: true,
      userId: 'u1',
      ownerUserId: 'u1',
      kind: 'album',
    });
    try {
      expect(pendingChannels()).toEqual({ personal: false, shared: new Set() });

      // Personal transaction only -> does not pull shared album.
      addTransaction('tx-p', 10);
      expect(pendingChannels()).toEqual({ personal: true, shared: new Set() });

      // Shared album group row only -> does not pull personal channel.
      app.exec('DELETE FROM sync_outbox');
      app
        .prepare(
          `INSERT INTO album_groups (id, ledger_id, simplify_debts, created_at, updated_at)
           VALUES ('trip-1', 'trip-1', 1, ?, ?)`,
        )
        .run(now, now);
      expect(pendingChannels()).toEqual({ personal: false, shared: new Set(['share-trip-1']) });
    } finally {
      removeSharedLedger('trip-1');
    }
  });

  it('null-fills absent nullable columns when updating an existing row from compact cloud JSON', async () => {
    await engine.uploadAllReplacingCloud();
    // This phone has a pre-existing transaction with a note (e.g. from backup restore).
    addTransaction('tx-compact', 25, { note: 'Old local note' });
    app.exec('DELETE FROM sync_outbox');
    // Cloud sends compact JSON omitting `note` (cleared on another phone before first upload).
    cloud
      .prepare(
        `INSERT INTO sync_rows (table_name, row_id, data, rev, origin, updated_at)
         VALUES ('transactions', 'tx-compact', ?, 'r-compact', 'other', 1)`,
      )
      .run(
        JSON.stringify({
          id: 'tx-compact',
          ledger_id: 'default',
          type: 'expense',
          amount: 25,
          currency: 'USD',
          date: '2026-11-05',
          created_at: now,
          updated_at: now,
        }),
      );
    remoteChanged = true;
    await engine.syncNow();
    const updated = app.prepare('SELECT note FROM transactions WHERE id = ?').get('tx-compact') as {
      note: string | null;
    };
    expect(updated.note).toBeNull();
  });

  it('ignores deleted rows of a paused shared ledger in pendingChannels so scheduler is never starved', () => {
    app.exec('DELETE FROM sync_outbox');
    saveSharedLedger({
      ledgerId: 'paused-ledger',
      shareId: 'share-paused',
      role: 'member',
      name: 'Paused',
      ownerName: 'Mei',
      memberCount: 1,
      active: false,
      userId: 'u1',
      ownerUserId: 'u2',
      kind: 'ledger',
    });
    try {
      // Simulate a row previously synced on the paused share that was deleted locally.
      app
        .prepare(
          "INSERT INTO sync_row_meta (table_name, row_id, rev, channel) VALUES ('transactions', 'tx-gone', 'r1', 'share-paused')",
        )
        .run();
      app
        .prepare(
          "INSERT INTO sync_outbox (table_name, row_id, seq) VALUES ('transactions', 'tx-gone', 1)",
        )
        .run();
      expect(pendingChannels()).toEqual({ personal: false, shared: new Set() });
    } finally {
      removeSharedLedger('paused-ledger');
    }
  });
});

describe('the weekdays migration 125 adds to recurring rules', () => {
  const ruleRow = () =>
    app
      .prepare(
        "SELECT amount, recurrence_weekdays AS days FROM recurring_rules WHERE id = 'parking'",
      )
      .get();

  /** A rule pulled by an app that had no place for its weekdays, which then updates. */
  const updateAfterPull = async (editedBefore: boolean) => {
    app.exec(`
      INSERT INTO recurring_rules (id, ledger_id, name, type, amount, currency, recurrence_pattern,
        next_run_date, created_at, updated_at)
        VALUES ('parking', 'default', 'Parking', 'expense', 10, 'USD', 'weekly', '2027-01-04', '${now}', '${now}');
    `);
    await engine.syncNow();
    // Another phone picked Monday to Friday; this one took the revision without them.
    const { rev, ...row } = cloudRow('parking')!;
    cloud
      .prepare("UPDATE sync_rows SET data = ? WHERE row_id = 'parking'")
      .run(JSON.stringify({ ...row, recurrence_weekdays: '1,2,3,4,5' }));
    expect(rev).toBeTruthy();
    if (editedBefore) app.exec("UPDATE recurring_rules SET amount = 12 WHERE id = 'parking'");
    weekdaysMigration.up(getSQLite());
  };

  it('are taken from the cloud by the first sync after the update', async () => {
    await updateAfterPull(false);
    await engine.syncNow();
    expect(ruleRow()).toEqual({ amount: 10, days: '1,2,3,4,5' });
  });

  it('come with the day they start on, over a change still waiting here', async () => {
    await updateAfterPull(true);
    const { rev, ...row } = cloudRow('parking')!;
    cloud
      .prepare("UPDATE sync_rows SET data = ?, rev = ? WHERE row_id = 'parking'")
      .run(
        JSON.stringify({ ...row, next_run_date: '2027-01-18', weekday_next_run: '2027-01-18' }),
        String(rev),
      );
    await engine.syncNow();
    expect(cloudRow('parking')).toMatchObject({
      amount: 12,
      recurrence_weekdays: '1,2,3,4,5',
      next_run_date: '2027-01-18',
      weekday_next_run: '2027-01-18',
    });
  });

  it('do not bring back a rule deleted elsewhere over a change still waiting here', async () => {
    await updateAfterPull(true);
    const { rev: _rev, ...row } = cloudRow('parking')!;
    cloud
      .prepare("UPDATE sync_rows SET data = ?, rev = 'rev-other' WHERE row_id = 'parking'")
      .run(JSON.stringify({ ...row, deleted_at: now }));
    await engine.syncNow();
    expect(cloudRow('parking')?.deleted_at).toBe(now);
    expect(
      app.prepare("SELECT deleted_at FROM recurring_rules WHERE id = 'parking'").get()?.deleted_at,
    ).toBe(now);
  });

  it('stay off when the copy here replaces the one in the cloud', async () => {
    await updateAfterPull(false);
    await engine.syncNow();
    app.exec("UPDATE recurring_rules SET recurrence_weekdays = NULL WHERE id = 'parking'");
    await engine.uploadAllReplacingCloud();
    expect(cloudRow('parking')?.recurrence_weekdays ?? null).toBeNull();
    expect(ruleRow()).toEqual({ amount: 10, days: null });
  });

  it('are not cleared by a change that was still waiting to go up', async () => {
    await updateAfterPull(true);
    await engine.syncNow();
    expect(ruleRow()).toEqual({ amount: 12, days: '1,2,3,4,5' });
    expect(cloudRow('parking')).toMatchObject({ amount: 12, recurrence_weekdays: '1,2,3,4,5' });
    // Known now, so taking them off here goes up.
    app.exec("UPDATE recurring_rules SET recurrence_weekdays = NULL WHERE id = 'parking'");
    await engine.syncNow();
    expect(cloudRow('parking')?.recurrence_weekdays).toBeNull();
  });
});
