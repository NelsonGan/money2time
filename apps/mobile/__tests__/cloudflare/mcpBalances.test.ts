import { DatabaseSync } from 'node:sqlite';

import { DEFAULT_ALBUM_CATEGORY_LIST } from '~/features/albums/lib/albumCategories';
import type {
  GroupEnv,
  projectGroup as projectEntries,
} from '~/features/albums/services/albumGroupSync';
import { saveSharedLedger } from '~/features/cloudSync/services/sharedLedgerStore';
import { getDb, getSQLite } from '~/lib/db/client';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import { transactionsRepository } from '~/lib/repositories/transactionsRepository';
import { computeCreditCycleSummary } from '~/utils/statementPeriods';

import { groupRows } from '../helpers/albumGroupRows';
import { openAppDatabase } from '../helpers/appDatabase';
import { projectAsSaved } from '../helpers/projectAsSaved';

// What an assistant is told about balances and card bills, against what the
// app shows, on the same rows: the app's own database, repositories and
// shared trip sync on one side, the Worker's account_balances and the Web
// Dashboard on the other.
// Loaded with require() on a path variable, like the other Worker tests, so
// the app's typecheck does not pull in the Worker's own types.
const WORKER_SRC = '../../../cloudflare/workers/cloud-sync/src';
const { accountBalances } = require(`${WORKER_SRC}/mcp/history`) as {
  accountBalances: (
    db: unknown,
    input: object,
    clock: { now: Date; live: boolean },
  ) => Promise<{
    assets: number;
    liabilities: number;
    accounts: { id: string; payable?: number; outstanding?: number }[];
  }>;
};
const WEB_SRC = '../../../web/src/lib/backup';
const { buildModel } = require(`${WEB_SRC}/model`) as {
  buildModel: (backup: object) => {
    txs: unknown[];
    accounts: { id: string; balance: number }[];
  };
};
const { creditPayable } = require(`${WEB_SRC}/card-bill`) as {
  creditPayable: (card: object, txs: unknown[], now: Date) => number;
};

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));
jest.mock('~/features/cloudSync/services/cloudSyncApi', () => ({
  CloudSyncApiError: class extends Error {},
}));
jest.mock('~/services/userAssets', () => ({
  getProfileAvatarUri: () => null,
  getAlbumCoverUri: () => null,
}));

const GROUP = 'bali';
const STAMP = '2026-12-01T00:00:00.000Z';
const now = new Date(2026, 11, 22, 12);
const env: GroupEnv = {
  userId: 'u-me',
  meLabel: 'Me',
  rateTable: { base: 'MYR', rates: { MYR: 1 }, asOfDate: null },
  reportingCurrency: 'MYR',
  currencyOf: () => 'MYR',
  defaultPaybackAccountId: 'bank',
  categoryIdFor: () => 'food',
  categories: DEFAULT_ALBUM_CATEGORY_LIST,
};

/** The user's own bills and payments were saved on this phone, from 'card'. */
const projectGroup = (...args: Parameters<typeof projectEntries>) =>
  projectAsSaved('card', ...args);

let app: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  app.connection.exec(`
    DELETE FROM accounts;
    INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, credit_statement_day, created_at, updated_at) VALUES
      ('bank', 'default', 'Bank', 'debit', 'MYR', 1000, NULL, '${STAMP}', '${STAMP}'),
      ('card', 'default', 'Visa', 'credit', 'MYR', 0, 19, '${STAMP}', '${STAMP}');
    INSERT INTO albums (id, ledger_id, name, is_active, sort_order, created_at, updated_at)
      VALUES ('${GROUP}', 'default', 'Bali trip', 1, 0, '${STAMP}', '${STAMP}');
  `);
  saveSharedLedger({
    ledgerId: GROUP,
    shareId: 'share-bali',
    role: 'owner',
    name: 'Bali trip',
    ownerName: 'Nelson',
    memberCount: 2,
    active: true,
    userId: 'u-me',
    ownerUserId: 'u-me',
    kind: 'album',
  });
  groupRows.createMember(GROUP, { id: 'me', name: 'Nelson', userId: 'u-me' });
  groupRows.createMember(GROUP, { id: 'aisha', name: 'Aisha', userId: 'u-aisha' });
  groupRows.upsertExpense({
    id: 'dinner',
    groupId: GROUP,
    date: '2026-12-09',
    note: 'Dinner',
    amount: 300,
    currency: 'MYR',
    category: 'food',
    paidBy: 'me',
    shares: ['me', 'aisha'].map((memberId) => ({ memberId, amount: 150 })),
    createdBy: 'u-me',
  });
  projectGroup(GROUP, env);
});
afterEach(() => app.close());

function spend(id: string, accountId: string, amount: number, date: string) {
  transactionsRepository.createWithId(id, {
    type: 'expense',
    amount,
    currency: 'MYR',
    date,
    accountId,
  });
}

/** Aisha pays her half back into the bank, days after the card was charged. */
function aishaPays() {
  groupRows.createSettlement({
    id: 's1',
    groupId: GROUP,
    expenseId: 'dinner',
    fromMember: 'aisha',
    toMember: 'me',
    amount: 150,
    currency: 'MYR',
    date: '2026-12-20',
    createdBy: 'u-me',
    createdAt: '2026-12-20T08:00:00.000Z',
  });
  projectGroup(GROUP, env);
}

function shownInApp() {
  const accounts = accountsRepository.list();
  const balances = new Map(
    accountsRepository.getBalances(accounts).map((row) => [row.accountId, row.balance]),
  );
  const card = accounts.find((account) => account.id === 'card')!;
  const { payable, outstanding } = computeCreditCycleSummary(
    card,
    transactionsRepository.list(),
    balances.get('card')!,
    now,
  );
  return { assets: balances.get('bank'), liabilities: balances.get('card'), payable, outstanding };
}

async function toldToAssistants() {
  // The rows as sync stores them.
  const cloud = new DatabaseSync(':memory:');
  cloud.exec('CREATE TABLE sync_rows (table_name TEXT, row_id TEXT, data TEXT, rev TEXT)');
  const save = cloud.prepare('INSERT INTO sync_rows VALUES (?, ?, ?, ?)');
  save.run('settings', 'primary', JSON.stringify({ id: 'primary', currency_code: 'MYR' }), 'r');
  for (const table of ['accounts', 'transactions', 'transaction_splits', 'albums'])
    for (const row of app.all(`SELECT * FROM ${table}`))
      save.run(table, String(row.id), JSON.stringify(row), 'r');
  const db = {
    queryAll: async (statements: { sql: string; args: never[] }[]) =>
      statements.map(({ sql, args }) => cloud.prepare(sql).all(...args)),
  };
  const told = await accountBalances(db, {}, { now, live: false });
  const card = told.accounts.find(({ id }) => id === 'card')!;
  return {
    assets: told.assets,
    liabilities: told.liabilities,
    payable: card.payable,
    outstanding: card.outstanding,
  };
}

/** What the Web Dashboard asks to pay, from the same rows as a backup. */
function shownOnDashboard() {
  const read = (table: string) => app.all(`SELECT * FROM ${table}`);
  const tables = Object.fromEntries(
    ['settings', 'accounts', 'transactions', 'transaction_splits', 'albums'].map((table) => [
      table,
      read(table),
    ]),
  );
  const model = buildModel({ tables });
  const { balance } = model.accounts.find(({ id }) => id === 'card')!;
  return creditPayable({ id: 'card', balance, statementDay: 19 }, model.txs, now);
}

it('bills the whole purchase on its own statement before and after a friend pays', async () => {
  spend('statement-day', 'card', 40, '2026-12-19T20:15');
  spend('day-after', 'card', 25, '2026-12-20');
  const before = { assets: 1000, liabilities: 365, payable: 340, outstanding: 25 };
  expect(shownInApp()).toEqual(before);
  expect(await toldToAssistants()).toEqual(before);
  expect(shownOnDashboard()).toBe(before.payable);

  aishaPays();
  const after = { ...before, assets: 1150 };
  expect(shownInApp()).toEqual(after);
  expect(await toldToAssistants()).toEqual(after);
  expect(shownOnDashboard()).toBe(after.payable);
});

it('counts entries dated ahead the same', async () => {
  spend('next-month', 'bank', 200, '2027-01-05');
  spend('later-on-card', 'card', 60, '2027-02-01');
  expect(shownInApp()).toEqual({ assets: 800, liabilities: 360, payable: 300, outstanding: 60 });
  expect(await toldToAssistants()).toEqual(shownInApp());
});

it('writes a payment again from the trip, which is why assistants may not edit one', () => {
  aishaPays();
  const date = () =>
    app.all('SELECT date FROM transactions WHERE id = ?', 'dinner:t:s1')[0].date as string;
  expect(date()).toBe('2026-12-20');
  app.connection.exec("UPDATE transactions SET date = '2026-12-09' WHERE id = 'dinner:t:s1'");
  projectGroup(GROUP, env);
  expect(date()).toBe('2026-12-20');
});
