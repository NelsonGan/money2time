import { openDatabaseAsync } from 'expo-sqlite';

import { captureTriggersSql } from '~/features/cloudSync/lib/capture';
import {
  getDeferredLedgerDeletes,
  sharedLedgerFor,
} from '~/features/cloudSync/services/sharedLedgerStore';
import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { transactionsRepository } from '~/lib/repositories/transactionsRepository';
import { reportError } from '~/services/errorReporting';
import type { MMBackupData, MMTxRow } from '~/services/mmbakImport/types';
import {
  importMoneyManagerBackupFromUri,
  replaceLedgerWithBackup,
} from '~/services/mmbakImportService';
import { resetAutomationCaptureData } from '~/services/resetAutomationCaptureData';
import { suggestCategoryIcon } from '~/utils/categoryIconMatcher';

import { openAppDatabase } from '../helpers/appDatabase';

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({
  addDatabaseChangeListener: jest.fn(),
  openDatabaseAsync: jest.fn(),
}));
jest.mock('~/services/errorReporting', () => ({ reportError: jest.fn() }));
jest.mock('~/services/resetAutomationCaptureData', () => ({
  resetAutomationCaptureData: jest.fn(),
}));
jest.mock('~/features/cloudSync/services/sharedLedgerStore', () => ({
  sharedLedgerFor: jest.fn(),
  getDeferredLedgerDeletes: jest.fn(() => []),
}));
jest.mock('~/utils/categoryIconMatcher', () => ({ suggestCategoryIcon: jest.fn(() => 'meal') }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

type Row = Record<string, unknown>;

let app: ReturnType<typeof openAppDatabase>;
beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  app.db.execSync(`
    INSERT INTO settings (id,app_user_id,currency_code,currency_symbol,created_at,updated_at)
      VALUES ('primary','test','MYR','RM','x','x');
    INSERT INTO ledgers (id,currency_code,created_at,updated_at) VALUES ('work','USD','x','x');
    INSERT INTO accounts (id,ledger_id,name,type,currency,created_at,updated_at) VALUES
      ('mine','default','Mine','debit','MYR','x','x'),('theirs','work','Theirs','debit','USD','x','x');
    INSERT INTO transactions (id,ledger_id,type,amount,currency,date,account_id,created_at,updated_at) VALUES
      ('kept','default','expense',12.34,'MYR','2026-01-01','mine','x','x'),
      ('other','work','expense',5,'USD','2026-01-01','theirs','x','x');
    INSERT INTO budget_templates (id,ledger_id,name,total_amount,created_at,updated_at)
      VALUES ('budget','default','Monthly',300,'x','x');
  `);
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
  setActiveLedgerId('default');
  app.close();
});

/** Cloud Sync on: its triggers note every change. */
function captureChanges() {
  for (const table of ['transactions', 'accounts', 'categories', 'budget_templates']) {
    app.db.execSync(captureTriggersSql(table));
  }
}

let nextRow = 0;
const tx = (row: Partial<MMTxRow>): MMTxRow => ({
  id: (nextRow += 1),
  doType: 1,
  amount: 10,
  dateIso: '2026-05-04T03:02:01.000Z',
  content: null,
  memo: null,
  assetUid: 'A1',
  assetId: null,
  toAssetUid: null,
  oppositeAid: null,
  categoryUid: 'C1',
  categoryId: null,
  categoryName: null,
  transferUid: null,
  assetName: null,
  toAssetName: null,
  ...row,
});

const ODD_ROWS: Partial<MMTxRow>[] = [
  { content: 'Lunch', memo: 'with "quotes", it\'s \\ back\nslash\ttab' },
  { content: '🍜👨‍👩‍👧 ไทย', memo: '$[0] [1,2] {"a":null} null' },
  { content: 'half an emoji \ud83c here', memo: 'spelled out: \\ud83c' },
  { doType: 0, amount: 0.1 + 0.2, categoryUid: 'C2' },
  { amount: 0 },
  { amount: 0.001 },
  { amount: -45.675 },
  { amount: 123456789012345.67 },
  { amount: 1e21 },
  { amount: 1.7e308 },
  { amount: -1.7e308 },
  { amount: null },
  { doType: 7, amount: -8 },
  { doType: 8, amount: -9.99 },
  { doType: 5 },
  // Accounts and categories the backup does not have.
  { assetUid: 'GONE', assetName: 'Old wallet' },
  { assetUid: null },
  { categoryUid: 'GONE' },
  { categoryUid: null, categoryName: 'Food' },
  // Parts of one bill, alike in every field.
  { content: 'Split', amount: 5 },
  { content: 'Split', amount: 5 },
  // Both sides of a transfer are one entry.
  { doType: 4, assetUid: 'A2', toAssetUid: 'A1', transferUid: 'T1', categoryUid: null },
  { doType: 3, toAssetUid: 'A2', transferUid: 'T1', categoryUid: null, memo: 'Move' },
  { doType: 3, toAssetUid: 'A1', transferUid: 'T2' },
  { doType: 3, toAssetUid: 'A2', transferUid: 'T3', amount: 0 },
];

function backup(txRows: Partial<MMTxRow>[]): MMBackupData {
  nextRow = 0;
  const asset = (id: number, name: string) => ({
    id,
    uid: `A${id}`,
    name,
    sortOrder: id,
    groupUid: null,
    groupId: null,
    groupName: null,
    isDeleted: 0,
    isReflect: 0,
    cardStatementDay: null,
    cardDueDay: null,
  });
  const category = (id: number, name: string, doType: number) => ({
    id,
    uid: `C${id}`,
    parentUid: null,
    name,
    sortOrder: id,
    doType,
    isDeleted: 0,
  });
  return {
    assetRows: [asset(1, 'Cash'), asset(2, 'Bank')],
    assetGroupRows: [],
    categoryRows: [category(1, 'Food', 1), category(2, 'Salary', 0)],
    txRows: txRows.map(tx),
    recurringRows: [],
  };
}

/** Every column of every imported row, in insert order, with ids named and stamps blanked. */
function imported(): Row[] {
  const names = new Map(
    app
      .all('SELECT id, name FROM accounts UNION ALL SELECT id, name FROM categories')
      .map((row) => [row.id, `named ${String(row.name)}`]),
  );
  return app
    .all("SELECT * FROM transactions WHERE ledger_id = 'default' ORDER BY rowid")
    .map((row) =>
      Object.fromEntries(
        Object.entries(row).map(([column, value]) => [
          column,
          ['id', 'created_at', 'updated_at'].includes(column)
            ? typeof value
            : (names.get(value as string) ?? value),
        ]),
      ),
    );
}

/** The transactions waiting to be uploaded, in upload order: the ids of deleted ones, and the rows still there. */
function queued(): { deleted: unknown[]; written: unknown[] } {
  const rows = app.all(
    `SELECT o.row_id, t.id, t.note, t.amount, t.type
      FROM sync_outbox o LEFT JOIN transactions t ON t.id = o.row_id
      WHERE o.table_name = 'transactions' ORDER BY o.seq`,
  );
  return {
    deleted: rows.filter((row) => row.id === null).map((row) => row.row_id),
    written: rows
      .filter((row) => row.id !== null)
      .map(({ note, amount, type }) => [note, amount, type]),
  };
}

/** Every table's rows. */
function wholeDatabase(): Record<string, Row[]> {
  const tables = app.all("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name");
  return Object.fromEntries(
    tables.map(({ name }) => [name, app.all(`SELECT * FROM "${String(name)}"`)]),
  );
}

it('writes the rows and upload queue an insert per entry writes', () => {
  captureChanges();
  // Past one chunk, so the odd rows are not all in the first statement.
  const rows = [
    ...ODD_ROWS,
    ...Array.from({ length: 1100 }, (_, i) => ({ amount: (i * 7919) / 100, content: `n${i}` })),
    ...ODD_ROWS.slice(0, 11),
  ];
  // A currency code, not a symbol: the clean-up after the write then changes
  // no row, and only the insert itself can put an entry in the queue.
  const bulk = replaceLedgerWithBackup(backup(rows), 'CHF');
  const bulkRows = imported();
  const bulkQueue = queued();
  const bulkIds = app.all("SELECT id FROM transactions WHERE ledger_id = 'default'");

  jest.spyOn(transactionsRepository, 'createMany').mockImplementation((inputs) => {
    for (const input of inputs) transactionsRepository.create(input);
  });
  const oneByOne = replaceLedgerWithBackup(backup(rows), 'CHF');

  expect(bulk).toEqual(oneByOne);
  expect(bulkRows).toHaveLength(bulk.transactions + bulk.transfers);
  expect(bulkRows).toEqual(imported());
  expect(bulkQueue.deleted).toEqual(['kept']);
  expect(bulkQueue.written).toHaveLength(bulkRows.length);
  expect(bulkQueue.written).toEqual(queued().written);
  // The second import deleted every entry of the first, and says so too.
  expect(new Set(queued().deleted)).toEqual(new Set(['kept', ...bulkIds.map(({ id }) => id)]));
});

it('keeps entries of the same moment in the order of the backup', () => {
  replaceLedgerWithBackup(
    backup(Array.from({ length: 1200 }, (_, i) => ({ content: `n${i}` }))),
    'RM',
  );
  expect(transactionsRepository.list().map((row) => row.note)).toEqual(
    Array.from({ length: 1200 }, (_, i) => `n${1199 - i}`),
  );
  expect(
    app.all(
      "SELECT COUNT(*) AS n FROM transactions WHERE ledger_id = 'default' AND created_at > ?",
      new Date().toISOString(),
    ),
  ).toEqual([{ n: 0 }]);
});

it('replaces the open ledger only', () => {
  replaceLedgerWithBackup(backup([{ content: 'New' }]), 'RM');
  expect(app.all('SELECT ledger_id, note, currency FROM transactions ORDER BY ledger_id')).toEqual([
    { ledger_id: 'default', note: 'New', currency: 'MYR' },
    { ledger_id: 'work', note: null, currency: 'USD' },
  ]);
  expect(app.all('SELECT id FROM budget_templates')).toEqual([]);
});

it('stamps the entries of a member of a shared ledger with their account', () => {
  jest.mocked(sharedLedgerFor).mockReturnValue({ role: 'member', userId: 'user-ana' } as never);
  replaceLedgerWithBackup(backup([{ content: 'New' }]), 'RM');
  jest.mocked(sharedLedgerFor).mockReset();
  expect(
    app.all("SELECT created_by, member_id FROM transactions WHERE ledger_id = 'default'"),
  ).toEqual([{ created_by: 'user-ana', member_id: 'user-ana' }]);
});

it('stores icons the way the app reads them', () => {
  jest.mocked(suggestCategoryIcon).mockReturnValueOnce('🍕');
  replaceLedgerWithBackup(backup([]), 'RM');
  expect(app.all("SELECT icon FROM categories WHERE name = 'Salary'")).toEqual([{ icon: 'meal' }]);
});

it('leaves the whole database as it was when the import fails halfway', () => {
  captureChanges();
  app.db.execSync(`CREATE TRIGGER fail_import BEFORE INSERT ON transactions
    WHEN NEW.note = 'n800' BEGIN SELECT RAISE(ABORT, 'disk full'); END`);
  const before = wholeDatabase();
  const rows = Array.from({ length: 1200 }, (_, i) => ({ content: `n${i}` }));
  // The screen shows this message, so it is SQLite's own, without the SQL.
  expect(() => replaceLedgerWithBackup(backup(rows), 'RM')).toThrow(/^disk full$/);
  expect(wholeDatabase()).toEqual(before);
  // The connection is usable again: no transaction was left open.
  app.db.execSync('DROP TRIGGER fail_import');
  expect(replaceLedgerWithBackup(backup(rows), 'RM').transactions).toBe(1200);
});

describe('reading the file', () => {
  const file = (tables: string[], onRead: () => void = () => undefined) => ({
    getAllAsync: async (sql: string) => {
      if (sql.includes('sqlite_master')) return tables.map((name) => ({ name }));
      onRead();
      return [];
    },
    closeAsync: async () => undefined,
  });

  it('leaves the ledger alone when the file is not a Money Manager backup', async () => {
    jest.spyOn(console, 'warn').mockImplementation();
    jest.mocked(openDatabaseAsync).mockResolvedValue(file(['notes']) as never);
    const before = wholeDatabase();
    await expect(importMoneyManagerBackupFromUri('file:///tmp/a.mmbak', 'RM')).rejects.toThrow();
    expect(wholeDatabase()).toEqual(before);
    expect(resetAutomationCaptureData).not.toHaveBeenCalled();
  });

  it('never replaces a ledger that opened while the file was read', async () => {
    const tables = ['ZINOUTCOME', 'ZASSET', 'ZCATEGORY'];
    jest
      .mocked(openDatabaseAsync)
      .mockResolvedValue(file(tables, () => setActiveLedgerId('work')) as never);
    const before = wholeDatabase();
    await expect(importMoneyManagerBackupFromUri('file:///tmp/a.mmbak', 'RM')).rejects.toThrow();
    expect(wholeDatabase()).toEqual(before);
    expect(resetAutomationCaptureData).not.toHaveBeenCalled();
  });

  it.each([
    [
      'was deleted by sync',
      () => app.db.execSync("UPDATE ledgers SET deleted_at = 'x' WHERE id = 'work'"),
    ],
    [
      'is a shared one this phone let go of',
      () => jest.mocked(getDeferredLedgerDeletes).mockReturnValue(['work']),
    ],
  ])('never writes into a ledger that %s while the file was read', async (_, goes) => {
    setActiveLedgerId('work');
    let before = {};
    const readTables = ['ZINOUTCOME', 'ZASSET', 'ZCATEGORY'];
    jest.mocked(openDatabaseAsync).mockResolvedValue(
      file(readTables, () => {
        goes();
        before = wholeDatabase();
      }) as never,
    );
    // It is still the open ledger: closing it waits for a later write.
    await expect(importMoneyManagerBackupFromUri('file:///tmp/a.mmbak', 'RM')).rejects.toThrow();
    jest.mocked(getDeferredLedgerDeletes).mockReturnValue([]);
    expect(wholeDatabase()).toEqual(before);
    expect(app.all("SELECT id FROM transactions WHERE ledger_id = 'work'")).toEqual([
      { id: 'other' },
    ]);
    expect(resetAutomationCaptureData).not.toHaveBeenCalled();
  });

  it('succeeds when the file was read but will not close', async () => {
    jest.mocked(openDatabaseAsync).mockResolvedValue({
      ...file(['ZINOUTCOME', 'ZASSET', 'ZCATEGORY']),
      closeAsync: () => Promise.reject(new Error('busy')),
    } as never);
    await expect(
      importMoneyManagerBackupFromUri('file:///tmp/a.mmbak', 'RM', 'user-1'),
    ).resolves.toMatchObject({ transactions: 0 });
    expect(app.all('SELECT id FROM transactions')).toEqual([{ id: 'other' }]);
    expect(reportError).toHaveBeenCalledTimes(1);
    expect(resetAutomationCaptureData).toHaveBeenCalledWith('user-1');
  });
});
