import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

import {
  channelOfRow,
  deletePersonalLedgerRows,
  unpushedKey,
} from '~/features/cloudSync/services/ledgerChannels';
import * as sharedLedgersApi from '~/features/cloudSync/services/sharedLedgersApi';
import {
  clearDeferredLedgerDeletes,
  deferLedgerDelete,
  listSharedLedgers,
  removeSharedLedger,
  saveSharedLedger,
} from '~/features/cloudSync/services/sharedLedgerStore';
import { sharedLedgerSync } from '~/features/cloudSync/services/sharedLedgerSync';
import { getSQLite, withReadSnapshot } from '~/lib/db/client';
import { copyLedgerRows, ledgerPartsCopySpecs } from '~/lib/db/ledgerCopy';
import {
  DEFAULT_LEDGER_ID,
  getActiveLedgerId,
  setActiveLedgerId,
  withLedgerScope,
} from '~/lib/db/ledgerScope';
import migration075LedgersAndCloudSync from '~/lib/db/migrations/075_ledgers_and_cloud_sync';
import migration076LedgerMonthCycles from '~/lib/db/migrations/076_ledger_month_cycles';
import { applyMigrations } from '~/lib/db/migrations/runner';
import type { DbMigration } from '~/lib/db/migrations/types';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import { writeBudgetLines } from '~/lib/repositories/budgetLines';
import { ledgersRepository } from '~/lib/repositories/ledgersRepository';
import {
  assertInOpenLedger,
  EntryLedgerGoneError,
} from '~/lib/repositories/transactionsRepository';
import { applyBackupData, buildBackupData } from '~/services/dataManagementService';

// Real SQL against real SQLite: every app migration, then the ledger code's
// raw statements. Drizzle is mocked in this suite, so the Drizzle-built
// repository queries are covered on the device instead.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), withReadSnapshot: jest.fn() }));
jest.mock('~/services/resetAutomationCaptureData', () => ({
  resetAutomationCaptureData: jest.fn(),
}));
jest.mock('expo-document-picker', () => ({}));
/** The images on this phone, by the end of their path. */
const mockImagesOnDisk = new Set<string>();
jest.mock('expo-file-system/next', () => ({
  File: class {
    private readonly path: string;
    constructor(...parts: unknown[]) {
      this.path = String(parts[parts.length - 1]);
    }
    get exists() {
      return [...mockImagesOnDisk].some((image) => this.path.endsWith(image));
    }
  },
  Paths: {},
}));
jest.mock('expo-sharing', () => ({}));
jest.mock('~/services/userAssets', () => ({
  listUserAssetFilesForBackup: () => [
    { path: 'receipts/taxi.jpg', uri: 'file:///receipts/taxi.jpg' },
    { path: 'receipts/lunch.jpg', uri: 'file:///receipts/lunch.jpg' },
  ],
  collectUserAssetsForBackup: jest.fn(async () => [
    { path: 'receipts/taxi.jpg', base64: 'taxi' },
    { path: 'receipts/lunch.jpg', base64: 'lunch' },
  ]),
  assetRelativePathFromRef: (ref?: string | null) => ref ?? null,
  restoreUserAssetsFromBackup: jest.fn(),
}));
jest.mock('~/services/userAssetGc', () => ({ runUserAssetGc: jest.fn() }));
jest.mock('~/lib/db/normalizeCurrencies', () => ({ normalizeCurrencyColumns: jest.fn() }));
jest.mock('~/lib/db/normalizeIcons', () => ({ normalizeIconColumns: jest.fn() }));

const MIGRATIONS_DIR = join(__dirname, '../../lib/db/migrations');

function loadMigrations(upTo = Infinity): DbMigration[] {
  return readdirSync(MIGRATIONS_DIR)
    .filter((file) => /^\d{3}_.+\.ts$/.test(file))
    .sort()
    .map((file) => {
      const module = require(join(MIGRATIONS_DIR, file)) as { default: DbMigration };
      return module.default;
    })
    .filter((migration) => migration.version <= upTo);
}

type Param = string | number | null;

/** The synchronous expo-sqlite surface the app uses, over node:sqlite. */
function openDatabase() {
  const connection = new DatabaseSync(':memory:');
  const flat = (params: unknown[]) => params.flat() as Param[];
  const db = {
    execSync: (sql: string) => connection.exec(sql),
    getAllSync: (sql: string, ...params: unknown[]) => connection.prepare(sql).all(...flat(params)),
    getEachSync: (sql: string) => connection.prepare(sql).iterate(),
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
  const all = (sql: string, ...params: Param[]) =>
    connection.prepare(sql).all(...params) as Record<string, unknown>[];
  return { db, connection, all };
}

const NOW = '2026-10-28T00:00:00.000Z';

function seedPreLedgerData(harness: ReturnType<typeof openDatabase>) {
  harness.connection.exec(`
    INSERT INTO settings (id, app_user_id, created_at, updated_at) VALUES ('primary', 'user-1', '${NOW}', '${NOW}');
    INSERT INTO accounts (id, name, type, currency, starting_balance, created_at, updated_at)
      VALUES ('cash', 'Cash', 'debit', 'MYR', 0, '${NOW}', '${NOW}');
    INSERT INTO categories (id, name, type, icon, created_at, updated_at)
      VALUES ('food', 'Food', 'expense', 'meal', '${NOW}', '${NOW}');
    INSERT INTO transactions (id, type, amount, currency, date, account_id, category_id, created_at, updated_at)
      VALUES ('lunch', 'expense', 12, 'MYR', '2026-10-27', 'cash', 'food', '${NOW}', '${NOW}');
    INSERT INTO monthly_budgets (id, period, month, total_amount, created_at, updated_at)
      VALUES ('oct', 'month', '2026-10', 500, '${NOW}', '${NOW}');
  `);
}

describe('migration 075 (ledgers)', () => {
  let harness: ReturnType<typeof openDatabase>;
  afterEach(() => harness.connection.close());

  it('puts every existing row in the default ledger without touching it', () => {
    harness = openDatabase();
    applyMigrations(harness.db, loadMigrations(71));
    seedPreLedgerData(harness);
    const before = harness.all('SELECT * FROM transactions');

    expect(applyMigrations(harness.db, [migration075LedgersAndCloudSync]).appliedVersions).toEqual([
      75,
    ]);

    const after = harness.all('SELECT * FROM transactions');
    expect(after).toEqual(before.map((row) => ({ ...row, ledger_id: DEFAULT_LEDGER_ID })));
    expect(harness.all('SELECT ledger_id FROM accounts')).toEqual([{ ledger_id: 'default' }]);
    expect(harness.all('SELECT id, name, currency_code FROM ledgers')).toEqual([
      { id: 'default', name: null, currency_code: null },
    ]);
    expect(harness.all('SELECT active_ledger_id FROM settings')).toEqual([
      { active_ledger_id: null },
    ]);
  });

  it('can be replayed', () => {
    harness = openDatabase();
    applyMigrations(harness.db, loadMigrations());
    expect(() => migration075LedgersAndCloudSync.up(harness.db)).not.toThrow();
    expect(harness.all('SELECT id FROM ledgers')).toEqual([{ id: 'default' }]);
  });

  it('keeps one live budget per period in each ledger, not across ledgers', () => {
    harness = openDatabase();
    applyMigrations(harness.db, loadMigrations());
    seedPreLedgerData(harness);
    const insertBudget = (id: string, ledgerId: string) =>
      harness.connection
        .prepare(
          `INSERT INTO monthly_budgets (id, ledger_id, period, month, total_amount, created_at, updated_at)
           VALUES (?, ?, 'month', '2026-10', 100, ?, ?)`,
        )
        .run(id, ledgerId, NOW, NOW);

    expect(() => insertBudget('work-oct', 'work')).not.toThrow();
    expect(() => insertBudget('second-oct', DEFAULT_LEDGER_ID)).toThrow(/UNIQUE/);
  });
});

describe('migration 076 (month cycle per ledger)', () => {
  let harness: ReturnType<typeof openDatabase>;
  afterEach(() => harness.connection.close());

  const prefsOf = (id: string) =>
    harness.all('SELECT prefs_json FROM ledgers WHERE id = ?', id)[0]?.prefs_json;

  it('gives every other ledger the cycle it read until now, keeping its preferences', () => {
    harness = openDatabase();
    applyMigrations(harness.db, loadMigrations(75));
    seedPreLedgerData(harness);
    harness.connection.exec(`
      UPDATE settings SET first_day_of_month = 25, first_day_overrides_json = '{"2026-12":20}';
      INSERT INTO ledgers (id, name, prefs_json, created_at, updated_at) VALUES
        ('work', 'Work', '{"defaultPaybackAccountId":"w1"}', '${NOW}', '${NOW}'),
        ('side', 'Side', NULL, '${NOW}', '${NOW}'),
        ('broken', 'Broken', 'not json', '${NOW}', '${NOW}'),
        ('own', 'Own', '{"firstDayOfMonth":3}', '${NOW}', '${NOW}');
    `);

    expect(applyMigrations(harness.db, [migration076LedgerMonthCycles]).appliedVersions).toEqual([
      76,
    ]);

    expect(JSON.parse(String(prefsOf('work')))).toEqual({
      defaultPaybackAccountId: 'w1',
      firstDayOfMonth: 25,
      firstDayOverridesJson: '{"2026-12":20}',
    });
    for (const id of ['side', 'broken']) {
      expect(JSON.parse(String(prefsOf(id)))).toEqual({
        firstDayOfMonth: 25,
        firstDayOverridesJson: '{"2026-12":20}',
      });
    }
    // Already its own, and the default ledger reads the settings row.
    expect(prefsOf('own')).toBe('{"firstDayOfMonth":3}');
    expect(prefsOf(DEFAULT_LEDGER_ID)).toBeNull();
    expect(() => migration076LedgerMonthCycles.up(harness.db)).not.toThrow();
    expect(JSON.parse(String(prefsOf('work'))).firstDayOfMonth).toBe(25);
  });
});

describe('ledger scope', () => {
  afterEach(() => setActiveLedgerId(DEFAULT_LEDGER_ID));

  it('falls back to the default ledger for an empty id', () => {
    setActiveLedgerId('work');
    setActiveLedgerId(null);
    expect(getActiveLedgerId()).toBe(DEFAULT_LEDGER_ID);
  });

  it('puts the previous ledger back after scoped work, even when it throws', () => {
    setActiveLedgerId('work');
    expect(withLedgerScope('side', () => getActiveLedgerId())).toBe('side');
    expect(() =>
      withLedgerScope('side', () => {
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect(getActiveLedgerId()).toBe('work');
  });
});

describe('ledgersRepository on SQLite', () => {
  let harness: ReturnType<typeof openDatabase>;

  beforeEach(() => {
    harness = openDatabase();
    applyMigrations(harness.db, loadMigrations());
    seedPreLedgerData(harness);
    harness.connection.exec(`
      INSERT INTO ledgers (id, name, currency_code, created_at, updated_at)
        VALUES ('work', 'Work', 'USD', '${NOW}', '${NOW}');
      INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, created_at, updated_at)
        VALUES ('work-cash', 'work', 'Cash', 'debit', 'USD', 0, '${NOW}', '${NOW}');
      INSERT INTO transactions (id, ledger_id, type, amount, currency, date, account_id, created_at, updated_at)
        VALUES ('taxi', 'work', 'expense', 30, 'USD', '2026-10-27', 'work-cash', '${NOW}', '${NOW}'),
               ('hotel', 'work', 'expense', 90, 'USD', '2026-10-27', 'work-cash', '${NOW}', '${NOW}');
      INSERT INTO transaction_splits (id, transaction_id, amount, created_at, updated_at)
        VALUES ('taxi-split', 'taxi', 15, '${NOW}', '${NOW}'),
               ('lunch-split', 'lunch', 6, '${NOW}', '${NOW}');
    `);
    (getSQLite as jest.Mock).mockReturnValue(harness.db);
  });
  afterEach(() => harness.connection.close());

  it('counts live entries per ledger in one pass', () => {
    expect(ledgersRepository.entryCounts()).toEqual({ default: 1, work: 2 });
  });

  it('deletes a ledger with its rows and their children, and nothing else', () => {
    ledgersRepository.softDelete('work');

    const live = (table: string) =>
      harness.all(`SELECT id FROM ${table} WHERE deleted_at IS NULL ORDER BY id`).map((r) => r.id);
    expect(live('ledgers')).toEqual(['default']);
    expect(live('transactions')).toEqual(['lunch']);
    expect(live('accounts')).toEqual(['cash']);
    expect(live('transaction_splits')).toEqual(['lunch-split']);
    expect(ledgersRepository.entryCounts()).toEqual({ default: 1 });
  });

  it("sums balances from the open ledger's accounts only", () => {
    harness.connection.exec(`
      INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, created_at, updated_at)
        VALUES ('work-bank', 'work', 'Bank', 'debit', 'USD', 100, '${NOW}', '${NOW}');
      INSERT INTO transactions (id, ledger_id, type, amount, currency, date, from_account_id, to_account_id, created_at, updated_at)
        VALUES ('top-up', 'work', 'transfer', 40, 'USD', '2026-10-27', 'work-bank', 'work-cash', '${NOW}', '${NOW}');
    `);
    const workAccounts = [
      { id: 'work-cash', type: 'debit', startingBalance: 0 },
      { id: 'work-bank', type: 'debit', startingBalance: 100 },
    ];
    const list = jest
      .spyOn(accountsRepository, 'list')
      .mockReturnValue(workAccounts as ReturnType<typeof accountsRepository.list>);

    const balances = accountsRepository.getBalances();
    list.mockRestore();

    expect(balances.map((b) => [b.accountId, b.balance])).toEqual([
      ['work-cash', -80],
      ['work-bank', 60],
    ]);
  });

  it('copies a whole ledger with every reference following the copy', () => {
    harness.connection.exec(`
      INSERT INTO ledgers (id, name, created_at, updated_at) VALUES ('copy', 'Copy', '${NOW}', '${NOW}');
      INSERT INTO transactions (id, ledger_id, type, amount, currency, date, account_id, deleted_at, created_at, updated_at)
        VALUES ('gone', 'work', 'expense', 5, 'USD', '2026-10-27', 'work-cash', '${NOW}', '${NOW}', '${NOW}');
      INSERT INTO albums (id, ledger_id, name, created_at, updated_at) VALUES ('trip', 'work', 'Trip', '${NOW}', '${NOW}');
      -- An album still listing a deleted entry: the join must be left out, not nulled.
      INSERT INTO album_transactions (id, album_id, transaction_id, created_at, updated_at)
        VALUES ('trip-gone', 'trip', 'gone', '${NOW}', '${NOW}'), ('trip-taxi', 'trip', 'taxi', '${NOW}', '${NOW}');
      -- A deleted budget period is a tombstone and comes along.
      INSERT INTO monthly_budgets (id, ledger_id, period, month, total_amount, deleted_at, created_at, updated_at)
        VALUES ('work-sep', 'work', 'month', '2026-09', 100, '${NOW}', '${NOW}', '${NOW}');
    `);
    // The taxi is a shared album's bill, with a payment of the group's on it.
    harness.connection.exec(`
      UPDATE transactions SET album_group_id = 'trip' WHERE id = 'taxi';
      UPDATE transaction_splits SET settlement_id = 'pay-1' WHERE transaction_id = 'taxi';
    `);
    let n = 0;
    const copied = copyLedgerRows(harness.db, 'work', 'copy', () => `c${++n}`, NOW);

    // Cash, taxi, hotel, taxi's split, the album, its taxi join and the
    // budget tombstone; not the deleted entry, its album join, nor lunch's split.
    expect(copied).toBe(7);
    // The copy is the user's own split bill, not the group's.
    expect(
      harness.all(
        `SELECT t.album_group_id, s.settlement_id FROM transactions t
         JOIN transaction_splits s ON s.transaction_id = t.id
         WHERE t.ledger_id = 'copy'`,
      ),
    ).toEqual([{ album_group_id: null, settlement_id: null }]);
    expect(
      harness.all(
        `SELECT a.transaction_id FROM album_transactions a JOIN albums b ON b.id = a.album_id WHERE b.ledger_id = 'copy'`,
      ),
    ).toEqual([{ transaction_id: 'c2' }]);
    expect(
      harness.all(`SELECT month, deleted_at FROM monthly_budgets WHERE ledger_id = 'copy'`),
    ).toEqual([{ month: '2026-09', deleted_at: NOW }]);
    const accounts = harness.all(`SELECT id, name FROM accounts WHERE ledger_id = 'copy'`);
    expect(accounts).toEqual([{ id: 'c1', name: 'Cash' }]);
    const transactions = harness.all(
      `SELECT id, account_id, amount FROM transactions WHERE ledger_id = 'copy' ORDER BY amount`,
    );
    expect(transactions).toEqual([
      { id: 'c2', account_id: 'c1', amount: 30 },
      { id: 'c3', account_id: 'c1', amount: 90 },
    ]);
    expect(
      harness.all(
        `SELECT transaction_id, amount FROM transaction_splits WHERE transaction_id IN ('c2', 'c3')`,
      ),
    ).toEqual([{ transaction_id: 'c2', amount: 15 }]);
    // The source is untouched.
    expect(ledgersRepository.entryCounts()).toEqual({ default: 1, work: 2, copy: 2 });
  });

  it('gives a ledger without a cycle the old one before the settings row changes or goes', () => {
    harness.connection.exec(`
      UPDATE settings SET first_day_of_month = 25;
      INSERT INTO ledgers (id, name, prefs_json, created_at, updated_at) VALUES
        ('own', 'Own', '{"firstDayOfMonth":3,"firstDayOverridesJson":null}', '${NOW}', '${NOW}'),
        ('joined', 'Joined', NULL, '${NOW}', '${NOW}'),
        ('odd', 'Odd', 'null', '${NOW}', '${NOW}');
    `);
    const prefs = () =>
      Object.fromEntries(
        harness
          .all(`SELECT id, prefs_json FROM ledgers WHERE id <> 'default' ORDER BY id`)
          .map((row) => [row.id, row.prefs_json]),
      );
    const before = prefs();

    // Another column changing leaves the ledgers alone.
    harness.connection.exec(`UPDATE settings SET theme_mode = 'dark'`);
    expect(prefs()).toEqual(before);

    // The app, a Cloud Sync pull or Erase all data changing the cycle.
    harness.connection.exec(`UPDATE settings SET first_day_of_month = 1`);
    const stamped = '{"firstDayOfMonth":25,"firstDayOverridesJson":null}';
    expect(prefs()).toEqual({
      joined: stamped,
      odd: stamped,
      own: '{"firstDayOfMonth":3,"firstDayOverridesJson":null}',
      // Made before the cycle first changed (1 to 25), so it kept day 1 then.
      work: '{"firstDayOfMonth":1,"firstDayOverridesJson":null}',
    });
    // Left as it was: every phone stamps its own copy, and a newer updated_at
    // would make Cloud Sync keep this copy over another phone's newer edit.
    expect(harness.all(`SELECT updated_at FROM ledgers WHERE id = 'joined'`)[0].updated_at).toBe(
      NOW,
    );

    // A restore deleting the settings row: a ledger that arrived since gets the cycle too.
    harness.connection.exec(`
      INSERT INTO ledgers (id, name, created_at, updated_at) VALUES ('late', 'Late', '${NOW}', '${NOW}');
      DELETE FROM settings;
    `);
    expect(prefs().late).toBe('{"firstDayOfMonth":1,"firstDayOverridesJson":null}');
    expect(prefs().joined).toBe(stamped);
  });

  it('copies chosen parts without history, on the real schema', () => {
    harness.connection.exec(`
      INSERT INTO ledgers (id, name, created_at, updated_at) VALUES ('copy', 'Copy', '${NOW}', '${NOW}');
      INSERT INTO categories (id, ledger_id, name, type, icon, created_at, updated_at)
        VALUES ('work-travel', 'work', 'Travel', 'expense', 'plane', '${NOW}', '${NOW}');
      INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, goal_target_amount, goal_achieved_at, created_at, updated_at)
        VALUES ('work-goal', 'work', 'Laptop', 'goal', 'USD', 0, 2000, '${NOW}', '${NOW}', '${NOW}');
      INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, loan_original_principal, created_at, updated_at)
        VALUES ('work-loan', 'work', 'Van', 'loan', 'USD', 8000, 10000, '${NOW}', '${NOW}');
      INSERT INTO recurring_rules (id, ledger_id, name, type, amount, currency, account_id, category_id, recurrence_pattern, next_run_date, created_at, updated_at)
        VALUES ('work-flight', 'work', 'Flight', 'expense', 300, 'USD', 'work-cash', 'work-travel', 'monthly', '2026-09-01T00:00:00.000Z', '${NOW}', '${NOW}');
      INSERT INTO items (id, ledger_id, name, purchase_price, currency, purchase_date, created_at, updated_at)
        VALUES ('work-phone', 'work', 'Phone', 999, 'USD', '2026-01-01', '${NOW}', '${NOW}');
      INSERT INTO albums (id, ledger_id, name, is_active, created_at, updated_at)
        VALUES ('work-trip', 'work', 'Trip', 1, '${NOW}', '${NOW}');
      INSERT INTO album_transactions (id, album_id, transaction_id, created_at, updated_at)
        VALUES ('trip-taxi', 'work-trip', 'taxi', '${NOW}', '${NOW}');
    `);
    let n = 0;
    const copied = copyLedgerRows(
      harness.db,
      'work',
      'copy',
      () => `c${++n}`,
      NOW,
      ledgerPartsCopySpecs({
        parts: new Set([
          'accounts',
          'categories',
          'goals',
          'loans',
          'recurring',
          'items',
          'albums',
        ]),
        currency: { from: 'USD', to: 'EUR' },
        loanBalances: new Map([['work-loan', 7500]]),
        soloInvestments: new Set(),
        nowIso: NOW,
        today: '2026-10-28',
      }),
    );

    // Travel, Cash, the goal, the loan, the rule, the phone and the album.
    expect(copied).toBe(7);
    expect(
      harness.all(
        `SELECT name, type, currency, starting_balance, loan_ledger_anchor_date, goal_achieved_at
         FROM accounts WHERE ledger_id = 'copy' ORDER BY name`,
      ),
    ).toEqual([
      {
        name: 'Cash',
        type: 'debit',
        currency: 'EUR',
        starting_balance: 0,
        loan_ledger_anchor_date: null,
        goal_achieved_at: null,
      },
      {
        name: 'Laptop',
        type: 'goal',
        currency: 'USD',
        starting_balance: 0,
        loan_ledger_anchor_date: null,
        goal_achieved_at: null,
      },
      {
        name: 'Van',
        type: 'loan',
        currency: 'USD',
        starting_balance: 7500,
        loan_ledger_anchor_date: '2026-10-28',
        goal_achieved_at: null,
      },
    ]);
    expect(
      harness.all(
        `SELECT account_id, category_id, next_run_date FROM recurring_rules WHERE ledger_id = 'copy'`,
      ),
    ).toEqual([
      // Stepped past now, so written as the next run's day.
      { account_id: 'c2', category_id: 'c1', next_run_date: '2026-11-01' },
    ]);
    expect(harness.all(`SELECT name, is_active FROM albums WHERE ledger_id = 'copy'`)).toEqual([
      { name: 'Trip', is_active: 0 },
    ]);
    // No history: entries and album joins stay behind.
    expect(ledgersRepository.entryCounts()).toEqual({ default: 1, work: 2 });
    expect(
      harness.all(`SELECT COUNT(*) AS n FROM album_transactions WHERE album_id LIKE 'c%'`),
    ).toEqual([{ n: 0 }]);
  });

  it('resets every ledger of the user but keeps the shared ones', () => {
    saveSharedLedger({
      ledgerId: 'work',
      shareId: 'share-1',
      role: 'member',
      name: 'Work',
      ownerName: 'Sam',
      memberCount: 2,
      active: true,
    });
    try {
      deletePersonalLedgerRows();
    } finally {
      removeSharedLedger('work');
    }
    expect(harness.all('SELECT id FROM transactions ORDER BY id')).toEqual([
      { id: 'hotel' },
      { id: 'taxi' },
    ]);
    expect(harness.all('SELECT id FROM transaction_splits')).toEqual([{ id: 'taxi-split' }]);
    expect(harness.all('SELECT id FROM accounts')).toEqual([{ id: 'work-cash' }]);
    expect(harness.all('SELECT id FROM monthly_budgets')).toEqual([]);
    expect(harness.all('SELECT id FROM ledgers ORDER BY id')).toEqual([
      { id: 'default' },
      { id: 'work' },
    ]);
  });

  it('resets every ledger but the default one when nothing is shared', () => {
    deletePersonalLedgerRows();
    expect(harness.all('SELECT id FROM transactions')).toEqual([]);
    expect(harness.all('SELECT id FROM transaction_splits')).toEqual([]);
    expect(harness.all('SELECT id FROM ledgers')).toEqual([{ id: 'default' }]);
  });

  it("routes a removed member's open ledger nowhere until it is deleted", () => {
    const taxi = { id: 'taxi', ledger_id: 'work' };
    const split = { id: 'taxi-split', transaction_id: 'taxi' };
    expect(channelOfRow('transactions', taxi)).toBe('personal');
    deferLedgerDelete('work');
    try {
      expect(channelOfRow('transactions', taxi)).toBe('none');
      expect(channelOfRow('transaction_splits', split)).toBe('none');
      expect(channelOfRow('transactions', { id: 'lunch', ledger_id: 'default' })).toBe('personal');
    } finally {
      clearDeferredLedgerDeletes(['work']);
    }
  });

  it('refuses a draft naming accounts or categories the open ledger does not have', () => {
    setActiveLedgerId(DEFAULT_LEDGER_ID);
    const draft = { type: 'expense' as const, amount: 5, currency: 'MYR', date: '2026-10-28' };
    expect(() =>
      assertInOpenLedger({ ...draft, accountId: 'cash', categoryId: 'food' }),
    ).not.toThrow();
    expect(() => assertInOpenLedger(draft)).not.toThrow();
    // Its ledger deleted on another phone: the rows remain, in another ledger.
    expect(() => assertInOpenLedger({ ...draft, accountId: 'work-cash' })).toThrow(
      EntryLedgerGoneError,
    );
    // Replaced by a reset or a cloud copy elsewhere: the rows are gone.
    harness.connection.exec("DELETE FROM accounts WHERE id = 'work-cash'");
    expect(() => assertInOpenLedger({ ...draft, accountId: 'work-cash' })).toThrow(
      EntryLedgerGoneError,
    );
    expect(() => assertInOpenLedger({ ...draft, categoryId: 'removed-category' })).toThrow(
      EntryLedgerGoneError,
    );
  });

  it.each([true, false])(
    'keeps a member from leaving with unsent entries after a restart (active: %s)',
    async (active) => {
      saveSharedLedger({
        ledgerId: 'work',
        shareId: 'share-1',
        role: 'member',
        name: 'Work',
        ownerName: 'Sam',
        memberCount: 2,
        active,
      });
      try {
        // A sync flushed them into the replica and its push failed: out of
        // the outbox, and no engine open since the restart.
        harness.connection.exec(
          `INSERT INTO sync_state (key, value) VALUES ('${unpushedKey('share-1')}', '1')`,
        );
        await expect(sharedLedgerSync.leave('work')).rejects.toMatchObject({
          code: 'unsent_changes',
        });
        expect(harness.all("SELECT id FROM ledgers WHERE id = 'work'")).toHaveLength(1);
      } finally {
        removeSharedLedger('work');
      }
    },
  );

  it('keeps a member from leaving with an image the cloud refused, unless they insist', async () => {
    saveSharedLedger({
      ledgerId: 'work',
      shareId: 'share-1',
      role: 'member',
      name: 'Work',
      ownerName: 'Sam',
      memberCount: 2,
      active: true,
    });
    mockImagesOnDisk.add('receipts/only.jpg');
    try {
      // Its row went up without it, so nothing else is left to send.
      harness.connection.exec(
        "INSERT INTO sync_media_pending (path, channel) VALUES ('receipts/only.jpg', 'share-1')",
      );
      expect(sharedLedgerSync.joinedHaveUnsent()).toBe(true);
      await expect(sharedLedgerSync.leave('work')).rejects.toMatchObject({
        code: 'unsent_changes',
      });
      expect(harness.all("SELECT id FROM ledgers WHERE id = 'work'")).toHaveLength(1);
      // Another ledger's or the user's own image says nothing about this one.
      harness.connection.exec("UPDATE sync_media_pending SET channel = 'personal'");
      expect(sharedLedgerSync.joinedHaveUnsent()).toBe(false);
      // Nor does one the user has deleted since, which is still queued.
      harness.connection.exec("UPDATE sync_media_pending SET channel = 'share-1'");
      expect(sharedLedgerSync.joinedHaveUnsent()).toBe(true);
      mockImagesOnDisk.clear();
      expect(sharedLedgerSync.joinedHaveUnsent()).toBe(false);
    } finally {
      mockImagesOnDisk.clear();
      removeSharedLedger('work');
    }
  });

  it('does not count the refused cover of a shared album, which stays on the phone', () => {
    saveSharedLedger({
      ledgerId: 'album-1',
      shareId: 'share-2',
      role: 'member',
      name: 'Trip',
      ownerName: 'Sam',
      memberCount: 2,
      active: true,
      kind: 'album',
    });
    mockImagesOnDisk.add('covers/trip.jpg');
    try {
      harness.connection.exec(
        "INSERT INTO sync_media_pending (path, channel) VALUES ('covers/trip.jpg', 'share-2')",
      );
      expect(sharedLedgerSync.joinedHaveUnsent()).toBe(false);
    } finally {
      mockImagesOnDisk.clear();
      removeSharedLedger('album-1');
    }
  });

  // A shared album's id is whatever its owner sent. One that names a ledger
  // here would route that ledger's rows to the album's database.
  it('refuses to join a shared album whose id is one of this phone’s ledgers', async () => {
    const preview = jest.spyOn(sharedLedgersApi, 'previewInvite').mockResolvedValue({
      ledgerId: 'work',
      name: 'Trip',
      emoji: null,
      ownerName: 'Sam',
      memberCount: 1,
      full: false,
      active: true,
      kind: 'album',
    });
    const accept = jest.spyOn(sharedLedgersApi, 'acceptInvite');
    try {
      await expect(sharedLedgerSync.join('code')).rejects.toMatchObject({ code: 'own_ledger' });
      // No seat is taken, and the ledger is untouched.
      expect(accept).not.toHaveBeenCalled();
      expect(harness.all("SELECT id FROM ledgers WHERE id = 'work'")).toHaveLength(1);
    } finally {
      preview.mockRestore();
      accept.mockRestore();
    }
  });

  it('never deletes the default ledger', () => {
    expect(() => ledgersRepository.softDelete(DEFAULT_LEDGER_ID)).toThrow();
    expect(harness.all('SELECT COUNT(*) AS n FROM transactions WHERE deleted_at IS NULL')).toEqual([
      { n: 3 },
    ]);
  });
});

describe('backup and restore across ledgers', () => {
  let harness: ReturnType<typeof openDatabase>;

  beforeEach(() => {
    harness = openDatabase();
    applyMigrations(harness.db, loadMigrations());
    seedPreLedgerData(harness);
    (getSQLite as jest.Mock).mockReturnValue(harness.db);
  });
  afterEach(() => {
    harness.connection.close();
    setActiveLedgerId(DEFAULT_LEDGER_ID);
  });

  function addWorkLedger() {
    harness.connection.exec(`
      INSERT INTO ledgers (id, name, currency_code, currency_symbol, prefs_json, created_at, updated_at)
        VALUES ('work', 'Work', 'USD', '$', '{"defaultPaybackAccountId":"work-bank"}', '${NOW}', '${NOW}');
      INSERT INTO transactions (id, ledger_id, type, amount, currency, date, receipt_uri, created_at, updated_at)
        VALUES ('taxi', 'work', 'expense', 30, 'USD', '2026-10-27', 'receipts/taxi.jpg', '${NOW}', '${NOW}');
      UPDATE transactions SET receipt_uri = 'receipts/lunch.jpg' WHERE id = 'lunch';
      UPDATE settings SET default_payback_account_id = 'main-bank';
      INSERT INTO transaction_splits (id, transaction_id, amount, created_at, updated_at)
        VALUES ('taxi-split', 'taxi', 15, '${NOW}', '${NOW}');
      UPDATE settings SET active_ledger_id = 'work';
    `);
  }

  it('stays version 3 while there is only the default ledger', async () => {
    const backup = await buildBackupData();
    expect(backup.version).toBe(3);
    expect(backup.tables.ledgers).toHaveLength(1);
  });

  it('is version 4 with more than one ledger, so older apps refuse it', async () => {
    addWorkLedger();
    const backup = await buildBackupData();
    expect(backup.version).toBe(4);
    expect(backup.tables.transactions.map((row) => row.ledger_id).sort()).toEqual([
      'default',
      'work',
    ]);
  });

  it('gives the Web Dashboard the open ledger only, in its currency', async () => {
    addWorkLedger();
    harness.connection.exec(`
      UPDATE settings SET currency_code = 'MYR';
      INSERT INTO exchange_rates (id, base_currency, quote_currency, rate, as_of_date, updated_at)
        VALUES ('usd-myr', 'USD', 'MYR', 4, '2026-10-28', '${NOW}');
      INSERT INTO monthly_wage_settings (id, month, wage_type, wage_amount, hours_worked_per_week,
        workdays_per_week, commute_minutes_per_workday, base_hourly_rate, true_hourly_rate, created_at, updated_at)
        VALUES ('oct', '2026-10', 'hourly', 40, 40, 5, 0, 40, 40, '${NOW}', '${NOW}');
    `);
    setActiveLedgerId('work');
    const backup = await buildBackupData({ openLedgerOnly: true });
    expect(backup.version).toBe(3);
    expect(backup.tables.transactions.map((row) => row.id)).toEqual(['taxi']);
    expect(backup.tables.transaction_splits.map((row) => row.id)).toEqual(['taxi-split']);
    expect(backup.tables.accounts).toEqual([]);
    expect(backup.tables.settings[0]).toMatchObject({
      currency_code: 'USD',
      currency_symbol: '$',
      default_payback_account_id: 'work-bank',
    });
    expect(backup.userAssets?.map((asset) => asset.path)).toEqual(['receipts/taxi.jpg']);
    // RM40 an hour, as the app shows it in the USD ledger (RM4 to the dollar).
    expect(backup.tables.monthly_wage_settings[0]).toMatchObject({
      wage_amount: 10,
      true_hourly_rate: 10,
    });
  });

  it('gives the Web Dashboard the market prices of what follows one there', async () => {
    addWorkLedger();
    const holding = (id: string, ledger: string, asset: string, source: string) =>
      `INSERT INTO investment_holdings (id, ledger_id, account_id, kind, name, unit, currency,
        asset_id, price_source, created_at, updated_at) VALUES ('${id}', '${ledger}', 'broker',
        'stock', '${id}', 'share', 'USD', '${asset}', '${source}', '${NOW}', '${NOW}');`;
    const price = (asset: string) =>
      `INSERT INTO market_prices (asset_id, day, price, currency, as_of)
        VALUES ('${asset}', '2026-12-21', 100, 'USD', '${NOW}');`;
    harness.connection.exec(
      [
        holding('followed', 'work', 'stock/apple', 'auto'),
        holding('typed', 'work', 'stock/tesla', 'manual'),
        holding('elsewhere', DEFAULT_LEDGER_ID, 'stock/nvidia', 'auto'),
        ...['stock/apple', 'stock/tesla', 'stock/nvidia'].map(price),
      ].join('\n'),
    );
    setActiveLedgerId('work');
    const { tables } = await buildBackupData({ openLedgerOnly: true });
    expect(tables.market_prices?.map((row) => row.asset_id)).toEqual(['stock/apple']);
  });

  it('keeps the dashboard on the ledger open when its tables were read', async () => {
    addWorkLedger();
    setActiveLedgerId('work');
    const pending = buildBackupData({ openLedgerOnly: true });
    // The asset read resolves immediately. Switch as soon as the table read yields.
    await Promise.resolve();
    setActiveLedgerId(DEFAULT_LEDGER_ID);
    const backup = await pending;
    expect(backup.tables.ledgers?.map((row) => row.id)).toEqual(['work']);
    expect(backup.tables.transactions.map((row) => row.id)).toEqual(['taxi']);
    expect(backup.userAssets?.map((asset) => asset.path)).toEqual(['receipts/taxi.jpg']);
  });

  it('restores every ledger and opens the default one', async () => {
    addWorkLedger();
    const backup = await buildBackupData();
    harness.connection.exec('DELETE FROM transactions; DELETE FROM ledgers;');

    expect(applyBackupData(backup).success).toBe(true);
    expect(harness.all('SELECT id, ledger_id FROM transactions ORDER BY id')).toEqual([
      { id: 'lunch', ledger_id: 'default' },
      { id: 'taxi', ledger_id: 'work' },
    ]);
    expect(harness.all('SELECT id FROM ledgers ORDER BY id')).toEqual([
      { id: 'default' },
      { id: 'work' },
    ]);
    expect(harness.all('SELECT active_ledger_id FROM settings')).toEqual([
      { active_ledger_id: null },
    ]);
  });

  it('leaves a shared ledger as it is: other people may have changed it since', async () => {
    addWorkLedger();
    const backup = await buildBackupData();
    saveSharedLedger({
      ledgerId: 'work',
      shareId: 'share-1',
      role: 'member',
      name: 'Work',
      ownerName: 'Sam',
      memberCount: 2,
      active: true,
    });
    try {
      harness.connection.exec(`
        UPDATE transactions SET amount = 35 WHERE id = 'taxi';
        UPDATE transaction_splits SET amount = 20 WHERE id = 'taxi-split';
        INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at)
          VALUES ('dinner', 'work', 'expense', 50, 'USD', '2026-10-28', '${NOW}', '${NOW}');
        DELETE FROM transactions WHERE id = 'lunch';
      `);

      expect(applyBackupData(backup).success).toBe(true);
      expect(harness.all('SELECT id, ledger_id, amount FROM transactions ORDER BY id')).toEqual([
        { id: 'dinner', ledger_id: 'work', amount: 50 },
        { id: 'lunch', ledger_id: 'default', amount: 12 },
        { id: 'taxi', ledger_id: 'work', amount: 35 },
      ]);
      expect(harness.all('SELECT id, amount FROM transaction_splits')).toEqual([
        { id: 'taxi-split', amount: 20 },
      ]);
      expect(harness.all("SELECT name FROM ledgers WHERE id = 'work'")).toEqual([{ name: 'Work' }]);
    } finally {
      removeSharedLedger('work');
    }
  });

  it('carries who added and whose each entry is, and the ledger’s people, through a restore', async () => {
    addWorkLedger();
    harness.connection.exec(`
      UPDATE transactions SET created_by = 'user-mei', member_id = 'user-ana' WHERE id = 'taxi';
      INSERT INTO ledger_profiles (id, ledger_id, user_id, role, name, avatar_uri, created_at, updated_at)
        VALUES ('work:user-mei', 'work', 'user-mei', 'member', 'Mei', 'avatars/mei.jpg', '${NOW}', '${NOW}');
    `);
    const backup = await buildBackupData();
    expect(backup.tables.ledger_profiles?.map((row) => row.id)).toEqual(['work:user-mei']);
    harness.connection.exec('DELETE FROM transactions; DELETE FROM ledger_profiles;');

    expect(applyBackupData(backup).success).toBe(true);
    expect(harness.all(`SELECT created_by, member_id FROM transactions WHERE id = 'taxi'`)).toEqual(
      [{ created_by: 'user-mei', member_id: 'user-ana' }],
    );
    expect(harness.all('SELECT id, name, avatar_uri FROM ledger_profiles')).toEqual([
      { id: 'work:user-mei', name: 'Mei', avatar_uri: 'avatars/mei.jpg' },
    ]);
  });

  it('gives the Web Dashboard only the open ledger’s people', async () => {
    addWorkLedger();
    harness.connection.exec(`
      INSERT INTO ledger_profiles (id, ledger_id, user_id, role, name, created_at, updated_at)
        VALUES ('work:u1', 'work', 'u1', 'owner', 'Sam', '${NOW}', '${NOW}'),
               ('other:u2', 'other', 'u2', 'member', 'Kim', '${NOW}', '${NOW}');
    `);
    setActiveLedgerId('work');
    const backup = await buildBackupData({ openLedgerOnly: true });
    expect(backup.tables.ledger_profiles?.map((row) => row.id)).toEqual(['work:u1']);
  });

  it('restores a backup from before ledgers into the default ledger', async () => {
    const backup = await buildBackupData();
    delete backup.tables.ledgers;
    for (const rows of Object.values(backup.tables)) {
      for (const row of rows ?? []) delete row.ledger_id;
    }
    addWorkLedger();

    expect(applyBackupData(backup).success).toBe(true);
    expect(harness.all('SELECT id, ledger_id FROM transactions')).toEqual([
      { id: 'lunch', ledger_id: 'default' },
    ]);
    // Restoring replaces everything, the other ledgers included.
    expect(harness.all('SELECT id FROM ledgers')).toEqual([{ id: 'default' }]);
  });

  function shareWork(role: 'owner' | 'member') {
    addWorkLedger();
    saveSharedLedger({
      ledgerId: 'work',
      shareId: 'share-1',
      role,
      name: 'Work',
      ownerName: 'Sam',
      memberCount: 2,
      active: true,
    });
  }

  it('omits member ledgers and their nested rows and exclusive images from backups', async () => {
    shareWork('member');
    try {
      const backup = await buildBackupData();
      expect(backup.tables.ledgers?.map((row) => row.id)).toEqual(['default']);
      expect(backup.tables.transactions.map((row) => row.id)).toEqual(['lunch']);
      expect(backup.tables.transaction_splits).toEqual([]);
      expect(backup.userAssets?.map((asset) => asset.path)).toEqual(['receipts/lunch.jpg']);
      expect(backup.version).toBe(3);
    } finally {
      removeSharedLedger('work');
    }
  });

  it('uses the automatic backup snapshot for membership even when the app cache is stale', async () => {
    addWorkLedger();
    expect(listSharedLedgers()).toEqual([]);
    // A write outside the cached store made this a member ledger before the snapshot.
    harness.connection.exec(`
      INSERT INTO shared_ledgers (ledger_id, share_id, role) VALUES ('work', 'share-1', 'member');
    `);
    jest.mocked(withReadSnapshot).mockImplementationOnce((read) => read(harness.db));
    const backup = await buildBackupData({ assetFiles: true });
    expect(backup.tables.ledgers?.map((row) => row.id)).toEqual(['default']);
    expect(backup.tables.transactions.map((row) => row.id)).toEqual(['lunch']);
    expect(backup.tables.transaction_splits).toEqual([]);
    expect(backup.assetFiles?.map((file) => file.path)).toEqual(['receipts/lunch.jpg']);
  });

  it('stops a backup if membership cannot be verified', async () => {
    addWorkLedger();
    harness.connection.exec('DROP TABLE shared_ledgers');
    await expect(buildBackupData()).rejects.toThrow(/shared_ledgers/);
  });

  it('retains member data in the open-ledger Web Dashboard snapshot', async () => {
    shareWork('member');
    setActiveLedgerId('work');
    try {
      expect(
        (await buildBackupData({ openLedgerOnly: true })).tables.transactions.map((row) => row.id),
      ).toEqual(['taxi']);
    } finally {
      removeSharedLedger('work');
    }
  });

  it('backs up owned shared ledgers with provenance and a version older apps reject', async () => {
    shareWork('owner');
    try {
      const backup = await buildBackupData();
      expect(backup.version).toBe(5);
      expect(backup.sharedLedgers).toEqual([{ ledgerId: 'work', shareId: 'share-1' }]);
      expect(backup.tables.transactions).toHaveLength(2);
    } finally {
      removeSharedLedger('work');
    }
  });

  it('captures sharing metadata for a ledger added while backup images are loading', async () => {
    const collectAssets = require('~/services/userAssets').collectUserAssetsForBackup as jest.Mock;
    collectAssets.mockImplementationOnce(async () => {
      shareWork('owner');
      return [];
    });
    try {
      const backup = await buildBackupData();
      expect(backup.tables.ledgers?.map((row) => row.id)).toEqual(['default', 'work']);
      expect(backup.sharedLedgers).toEqual([{ ledgerId: 'work', shareId: 'share-1' }]);
      expect(backup.version).toBe(5);
    } finally {
      removeSharedLedger('work');
    }
  });

  it('does not restore an owned shared snapshot as personal data on a fresh phone', async () => {
    shareWork('owner');
    const backup = await buildBackupData();
    removeSharedLedger('work');
    harness.connection.exec(
      "DELETE FROM transaction_splits; DELETE FROM transactions; DELETE FROM ledgers WHERE id = 'work';",
    );
    expect(applyBackupData(backup).success).toBe(true);
    expect(harness.all('SELECT id FROM transactions')).toEqual([{ id: 'lunch' }]);
    expect(harness.all("SELECT id FROM ledgers WHERE id = 'work'")).toEqual([]);
  });

  it('only restores a selected owned shared ledger and preserves its local preferences and membership', async () => {
    shareWork('owner');
    try {
      const backup = await buildBackupData();
      harness.connection.exec(
        "UPDATE transactions SET amount = 35 WHERE id = 'taxi'; UPDATE transactions SET amount = 99 WHERE id = 'lunch'; UPDATE ledgers SET prefs_json = '{\"defaultPaybackAccountId\":\"keep\"}' WHERE id = 'work';",
      );
      expect(
        applyBackupData(backup, { restorePersonal: false, sharedLedgerIds: ['work'] }).success,
      ).toBe(true);
      expect(harness.all('SELECT id, amount FROM transactions ORDER BY id')).toEqual([
        { id: 'lunch', amount: 99 },
        { id: 'taxi', amount: 30 },
      ]);
      expect(harness.all("SELECT prefs_json FROM ledgers WHERE id = 'work'")).toEqual([
        { prefs_json: '{"defaultPaybackAccountId":"keep"}' },
      ]);
      expect(harness.all('SELECT share_id, role FROM shared_ledgers')).toEqual([
        { share_id: 'share-1', role: 'owner' },
      ]);
    } finally {
      removeSharedLedger('work');
    }
  });

  it('keeps personal settings and the open ledger unchanged during shared-only restore', async () => {
    shareWork('owner');
    try {
      const backup = await buildBackupData();
      harness.connection.exec(
        "UPDATE settings SET user_mode = 'simple', active_ledger_id = 'work';",
      );
      const settings = harness.all('SELECT * FROM settings');
      expect(
        applyBackupData(backup, { restorePersonal: false, sharedLedgerIds: ['work'] }).success,
      ).toBe(true);
      expect(harness.all('SELECT * FROM settings')).toEqual(settings);
    } finally {
      removeSharedLedger('work');
    }
  });

  it('does not overwrite a restored shared image also used by preserved personal settings', async () => {
    shareWork('owner');
    try {
      const backup = await buildBackupData();
      harness.connection.exec("UPDATE settings SET profile_avatar_uri = 'receipts/taxi.jpg';");
      const restoreAssets = require('~/services/userAssets')
        .restoreUserAssetsFromBackup as jest.Mock;
      restoreAssets.mockClear();
      expect(
        applyBackupData(backup, { restorePersonal: false, sharedLedgerIds: ['work'] }).success,
      ).toBe(true);
      expect(restoreAssets).toHaveBeenCalledWith([], undefined);
    } finally {
      removeSharedLedger('work');
    }
  });

  it.each(['member', 'paused', 'different-share', 'absent'] as const)(
    'rejects unauthorized selection before writing: %s',
    async (state) => {
      shareWork('owner');
      try {
        const backup = await buildBackupData();
        const before = harness.all('SELECT * FROM transactions');
        if (state === 'absent') removeSharedLedger('work');
        else
          saveSharedLedger({
            ledgerId: 'work',
            shareId: state === 'different-share' ? 'new-share' : 'share-1',
            role: state === 'member' ? 'member' : 'owner',
            name: 'Work',
            ownerName: 'Sam',
            memberCount: 2,
            active: state !== 'paused',
          });
        expect(applyBackupData(backup, { sharedLedgerIds: ['work'] }).success).toBe(false);
        expect(harness.all('SELECT * FROM transactions')).toEqual(before);
      } finally {
        removeSharedLedger('work');
      }
    },
  );

  it('keeps shared currency and icons unchanged when restoring a legacy personal backup', async () => {
    harness.connection.exec("UPDATE settings SET currency_code = 'MYR';");
    const backup = await buildBackupData();
    delete backup.tables.exchange_rates;
    shareWork('owner');
    harness.connection.exec(
      `INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, created_at, updated_at) VALUES ('shared-bank', 'work', 'Bank', 'debit', 'USD', 0, '${NOW}', '${NOW}'); INSERT INTO categories (id, ledger_id, name, type, icon, created_at, updated_at) VALUES ('shared-food', 'work', 'Food', 'expense', '🍔', '${NOW}', '${NOW}');`,
    );
    const currencies = require('~/lib/db/normalizeCurrencies')
      .normalizeCurrencyColumns as jest.Mock;
    const icons = require('~/lib/db/normalizeIcons').normalizeIconColumns as jest.Mock;
    currencies.mockImplementationOnce(
      jest.requireActual('~/lib/db/normalizeCurrencies').normalizeCurrencyColumns,
    );
    icons.mockImplementationOnce(
      jest.requireActual('~/lib/db/normalizeIcons').normalizeIconColumns,
    );
    try {
      expect(applyBackupData(backup).success).toBe(true);
      expect(harness.all("SELECT currency FROM accounts WHERE id = 'shared-bank'")).toEqual([
        { currency: 'USD' },
      ]);
      expect(harness.all("SELECT currency FROM transactions WHERE id = 'taxi'")).toEqual([
        { currency: 'USD' },
      ]);
      expect(harness.all("SELECT icon FROM categories WHERE id = 'shared-food'")).toEqual([
        { icon: '🍔' },
      ]);
    } finally {
      removeSharedLedger('work');
    }
  });

  it('rolls back every restored row when persisting the recovery intent fails', async () => {
    const backup = await buildBackupData();
    harness.connection.exec("UPDATE transactions SET amount = 99 WHERE id = 'lunch';");
    expect(
      applyBackupData(backup, {
        beforeCommit: () => {
          throw new Error('disk full');
        },
      }).success,
    ).toBe(false);
    expect(harness.all("SELECT amount FROM transactions WHERE id = 'lunch'")).toEqual([
      { amount: 99 },
    ]);
  });

  it('preserves an owned share by default, including new entries absent from the snapshot', async () => {
    shareWork('owner');
    try {
      const backup = await buildBackupData();
      harness.connection.exec(
        `UPDATE transactions SET amount = 35 WHERE id = 'taxi'; INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at) VALUES ('new-shared', 'work', 'expense', 50, 'USD', '2026-10-31', '${NOW}', '${NOW}');`,
      );
      expect(applyBackupData(backup).success).toBe(true);
      expect(
        harness.all("SELECT id, amount FROM transactions WHERE ledger_id = 'work' ORDER BY id"),
      ).toEqual([
        { id: 'new-shared', amount: 50 },
        { id: 'taxi', amount: 35 },
      ]);
    } finally {
      removeSharedLedger('work');
    }
  });

  it('rejects an empty selection without changing personal data', async () => {
    const backup = await buildBackupData();
    harness.connection.exec("UPDATE transactions SET amount = 99 WHERE id = 'lunch';");
    expect(applyBackupData(backup, { restorePersonal: false }).success).toBe(false);
    expect(harness.all("SELECT amount FROM transactions WHERE id = 'lunch'")).toEqual([
      { amount: 99 },
    ]);
  });

  it('does not overwrite an image still used by an unselected shared ledger', async () => {
    shareWork('owner');
    try {
      harness.connection.exec(
        "UPDATE transactions SET receipt_uri = 'receipts/taxi.jpg' WHERE id = 'lunch';",
      );
      const backup = await buildBackupData();
      const restoreAssets = require('~/services/userAssets')
        .restoreUserAssetsFromBackup as jest.Mock;
      restoreAssets.mockClear();
      expect(applyBackupData(backup).success).toBe(true);
      expect(restoreAssets).toHaveBeenCalledWith([], undefined);
    } finally {
      removeSharedLedger('work');
    }
  });
});

describe('budget lines', () => {
  let harness: ReturnType<typeof openDatabase>;

  beforeEach(() => {
    harness = openDatabase();
    applyMigrations(harness.db, loadMigrations());
    seedPreLedgerData(harness);
    harness.connection.exec(`
      INSERT INTO monthly_budget_categories (id, budget_id, category_id, amount, created_at, updated_at)
        VALUES ('legacy', 'oct', 'food', 100, '${NOW}', '${NOW}');
    `);
    (getSQLite as jest.Mock).mockReturnValue(harness.db);
  });
  afterEach(() => harness.connection.close());

  const live = () =>
    harness.all(
      'SELECT id, amount FROM monthly_budget_categories WHERE deleted_at IS NULL ORDER BY id',
    );

  it('keeps one line per category when two phones edit the same budget', () => {
    // Each phone's edit, as it reaches the other: the same line ids.
    writeBudgetLines(
      'monthly_budget_categories',
      'oct',
      [{ categoryId: 'food', amount: 150 }],
      NOW,
    );
    writeBudgetLines(
      'monthly_budget_categories',
      'oct',
      [
        { categoryId: 'food', amount: 200 },
        { categoryId: 'rent', amount: 900 },
      ],
      NOW,
    );
    expect(live()).toEqual([
      { id: 'oct:food', amount: 200 },
      { id: 'oct:rent', amount: 900 },
    ]);
  });

  it('retires lines left out, and brings one back when it returns', () => {
    writeBudgetLines(
      'monthly_budget_categories',
      'oct',
      [{ categoryId: 'food', amount: 150 }],
      NOW,
    );
    writeBudgetLines('monthly_budget_categories', 'oct', [], NOW);
    expect(live()).toEqual([]);
    writeBudgetLines('monthly_budget_categories', 'oct', [{ categoryId: 'food', amount: 80 }], NOW);
    expect(live()).toEqual([{ id: 'oct:food', amount: 80 }]);
  });
});
