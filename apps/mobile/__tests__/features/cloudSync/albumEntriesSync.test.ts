import { DEFAULT_ALBUM_CATEGORY_LIST } from '~/features/albums/lib/albumCategories';
import {
  type GroupEnv,
  holdNewEntriesWhile,
  projectGroup,
} from '~/features/albums/services/albumGroupSync';
import {
  removeSharedLedger,
  saveSharedLedger,
} from '~/features/cloudSync/services/sharedLedgerStore';
import {
  enableCapture,
  summarizeLocal,
  SyncEngine,
} from '~/features/cloudSync/services/syncEngine';
import { getDb, getSQLite } from '~/lib/db/client';

import { groupRows } from '../../helpers/albumGroupRows';
import { openAppDatabase } from '../../helpers/appDatabase';

// A finished trip on two phones of one person: the group's rows on one side,
// the user's own entries in their cloud copy on the other, arriving in any
// order. Whatever the order, every account ends with the balance it had. Real
// SQL and the real engine; the cloud is one SQLite table both phones share.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));
jest.mock('expo-file-system', () => ({ Paths: {}, File: class {}, Directory: class {} }));
jest.mock('~/services/userAssets', () => ({
  assetRelativePathFromRef: (value: string) => value,
  invalidateCustomUriCache: jest.fn(),
  getProfileAvatarUri: () => null,
  getAlbumCoverUri: () => null,
}));
jest.mock('~/services/userAssetGc', () => ({ collectReferencedAssetPaths: () => new Set() }));
jest.mock('~/features/cloudSync/services/cloudSyncApi', () => ({
  CloudSyncApiError: class extends Error {},
}));

const TRIP = 'danang';
const START = '2026-12-01T00:00:00.000Z';
const CURRENCY: Record<string, string> = { bank: 'MYR', dong: 'VND', wallet: 'MYR', card: 'MYR' };

const env: GroupEnv = {
  userId: 'u-me',
  meLabel: 'Me',
  rateTable: { base: 'MYR', rates: { MYR: 1, VND: 6000 }, asOfDate: null },
  reportingCurrency: 'MYR',
  currencyOf: (id) => CURRENCY[id] ?? null,
  defaultPaybackAccountId: 'bank',
  categoryIdFor: () => null,
  categories: DEFAULT_ALBUM_CATEGORY_LIST,
};

type App = ReturnType<typeof openAppDatabase>;
interface Phone {
  app: App;
  sync: () => Promise<unknown>;
  engine: SyncEngine;
}

let cloud: App['connection'];
let cloudApp: App;
let phones: Phone[];
let pullError: Error | null;

/** The app's globals point at one phone at a time. */
function pointAt(phone: Phone) {
  (getSQLite as jest.Mock).mockReturnValue(phone.app.db);
  (getDb as jest.Mock).mockReturnValue(phone.app.orm);
}

function openPhone(deviceId: string, opts: { accounts?: boolean; ownTrip?: boolean } = {}): Phone {
  const app = openAppDatabase();
  const engine = new SyncEngine({
    userId: 'u-me',
    channel: 'personal',
    url: 'test',
    getTursoToken: async () => 'test',
    getSessionToken: async () => 'test',
    mediaPath: '/v1/media',
    deviceName: deviceId,
  });
  const args = (values: unknown[] = []) => values as (string | number | null)[];
  Object.assign(engine, {
    replica: {
      all: async (sql: string, params?: unknown[]) => cloud.prepare(sql).all(...args(params)),
      run: async (sql: string, params?: unknown[]) => cloud.prepare(sql).run(...args(params)),
      exec: async (sql: string) => cloud.exec(sql),
      transaction: async (fn: () => Promise<void>) => fn(),
      pull: async () => {
        if (pullError) throw pullError;
        return true;
      },
      push: async () => undefined,
      stats: async () => ({ cdcOperations: 0, mainWalSize: 0 }),
      checkpoint: async () => undefined,
    },
  });
  const phone: Phone = {
    app,
    engine,
    sync: async () => {
      pointAt(phone);
      return engine.syncNow();
    },
  };
  phones.push(phone);
  pointAt(phone);
  app.connection.exec(`
    INSERT OR IGNORE INTO settings (id, app_user_id, created_at, updated_at)
      VALUES ('primary', '${deviceId}', '${START}', '${START}');
    INSERT OR IGNORE INTO ledgers (id, sort_order, created_at, updated_at)
      VALUES ('default', 0, '${START}', '${START}');
    INSERT OR REPLACE INTO sync_state (key, value) VALUES ('device_id', '${deviceId}');`);
  shareTrip();
  enableCapture();
  if (opts.accounts !== false) addAccounts(app);
  if (opts.ownTrip !== false) {
    app.connection
      .exec(`INSERT INTO albums (id, ledger_id, name, is_active, sort_order, created_at, updated_at)
      VALUES ('${TRIP}', 'default', 'Danang', 0, 0, '${START}', '${START}')`);
  }
  return phone;
}

function shareTrip() {
  saveSharedLedger({
    ledgerId: TRIP,
    shareId: 'share-danang',
    role: 'owner',
    name: 'Danang',
    ownerName: 'Nelson',
    memberCount: 2,
    active: true,
    userId: 'u-me',
    ownerUserId: 'u-me',
    kind: 'album',
  });
}

function addAccounts(app: App) {
  for (const [id, currency] of Object.entries(CURRENCY)) {
    app.connection
      .exec(`INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, archived_at, sort_order, created_at, updated_at)
      VALUES ('${id}', 'default', '${id}', 'cash', '${currency}', 0,
        ${id === 'dong' ? `'${START}'` : 'NULL'}, 0, '${START}', '${START}')`);
  }
}

/** The trip as everyone's phone has it: bills both ways, two currencies, payments both ways. */
function receiveTrip() {
  groupRows.createMember(TRIP, { id: 'me', name: 'Nelson', userId: 'u-me' });
  groupRows.createMember(TRIP, { id: 'aisha', name: 'Aisha', userId: 'u-aisha' });
  groupRows.createMember(TRIP, { id: 'ben', name: 'Ben' });
  const bill = (id: string, paidBy: string, amount: number, currency: string) =>
    groupRows.upsertExpense({
      id,
      groupId: TRIP,
      date: '2026-12-02',
      note: id,
      amount,
      currency,
      paidBy,
      shares: ['me', 'aisha', 'ben'].map((memberId) => ({ memberId, amount: amount / 3 })),
      createdBy: paidBy === 'me' ? 'u-me' : 'u-aisha',
    });
  bill('pho', 'me', 300000, 'VND');
  bill('grab', 'me', 60, 'MYR');
  bill('hotel', 'me', 900, 'MYR');
  bill('boat', 'aisha', 90, 'MYR');
  const pay = (
    id: string,
    expenseId: string,
    from: string,
    to: string,
    amount: number,
    currency = 'MYR',
  ) =>
    groupRows.createSettlement({
      id,
      groupId: TRIP,
      expenseId,
      fromMember: from,
      toMember: to,
      amount,
      currency,
      date: '2026-12-05',
      createdBy: 'u-me',
      createdAt: `2026-12-05T00:00:0${id.length}.000Z`,
    });
  pay('p1', 'pho', 'aisha', 'me', 100000, 'VND');
  pay('p2', 'grab', 'aisha', 'me', 5);
  pay('p3', 'hotel', 'ben', 'me', 300);
  pay('p4', 'boat', 'me', 'aisha', 10);
  pay('p44', 'boat', 'me', 'aisha', 20);
}

/** The phone the trip was kept on, with the accounts the user picked. */
async function originalPhone(): Promise<Phone> {
  const phone = openPhone('original');
  receiveTrip();
  const at = (expenseId: string, accountId: string) =>
    projectGroup(TRIP, env, { expenseId, hints: { entry: { accountId } } });
  at('pho', 'dong');
  at('grab', 'wallet');
  at('hotel', 'card');
  projectGroup(TRIP, env, {
    hints: {
      accounts: new Map([
        ['p1', 'dong'],
        ['p2', 'wallet'],
        ['p3', 'bank'],
        ['p4', 'wallet'],
        ['p44', 'card'],
      ]),
    },
  });
  await phone.sync();
  return phone;
}

/** What every account moved by, as Accounts adds it up. */
function balances(phone: Phone): Record<string, number> {
  const totals: Record<string, number> = { bank: 0, dong: 0, wallet: 0, card: 0, none: 0 };
  for (const row of phone.app.connection
    .prepare('SELECT * FROM transactions WHERE deleted_at IS NULL')
    .all() as Record<string, string | number | null>[]) {
    if (row.type === 'transfer') {
      totals[String(row.from_account_id)] -= Number(row.amount);
      totals[String(row.to_account_id)] += Number(row.to_amount ?? row.amount);
    } else totals[String(row.account_id ?? 'none')] -= Number(row.account_amount ?? row.amount);
  }
  return Object.fromEntries(
    Object.entries(totals).map(([id, total]) => [id, Math.round(total * 100) / 100]),
  );
}

const later = () => new Promise((resolve) => setTimeout(resolve, 5));
const project = (phone: Phone) => {
  pointAt(phone);
  return projectGroup(TRIP, env);
};
/** One round as the app runs it: the user's own data, then their entries for the trip. */
const round = async (phone: Phone) => {
  await phone.sync();
  project(phone);
};

beforeEach(() => {
  phones = [];
  pullError = null;
  cloudApp = openAppDatabase();
  cloud = cloudApp.connection;
  cloud.exec(`CREATE TABLE sync_rows (table_name TEXT, row_id TEXT, data TEXT, rev TEXT, origin TEXT, updated_at INTEGER, PRIMARY KEY(table_name, row_id));
    CREATE TABLE sync_info (key TEXT PRIMARY KEY, value TEXT);`);
});

afterEach(() => {
  holdNewEntriesWhile(null);
  for (const phone of phones) {
    pointAt(phone);
    removeSharedLedger(TRIP);
    phone.app.close();
  }
  cloudApp.close();
});

const EXPECTED = { bank: 300, dong: -200000, wallet: -65, card: -920, none: 0 };

it('the trip as the user keeps it, for the tests below', async () => {
  const original = await originalPhone();
  expect(balances(original)).toEqual(EXPECTED);
  expect(project(original)).toBe(false);
});

it('keeps every balance when the trip arrives before the user’s own entries', async () => {
  const original = await originalPhone();
  await later();
  // The phone has the accounts but not the trip's entries, and makes them.
  const second = openPhone('second');
  receiveTrip();
  project(second);
  for (const phone of [second, original, second, original]) await round(phone);
  expect(balances(original)).toEqual(EXPECTED);
  expect(balances(second)).toEqual(EXPECTED);
});

it('keeps every balance when the user’s own entries arrive first', async () => {
  const original = await originalPhone();
  await later();
  const second = openPhone('second', { accounts: false, ownTrip: false });
  await second.sync();
  receiveTrip();
  project(second);
  await round(second);
  await round(original);
  expect(balances(second)).toEqual(EXPECTED);
  expect(balances(original)).toEqual(EXPECTED);
});

it('keeps every balance after a restore that lacks the trip’s bills', async () => {
  const original = await originalPhone();
  await later();
  // The bills and their shares go; the payback transfers stay.
  pointAt(original);
  original.app.connection.exec(`
    DELETE FROM transaction_splits;
    DELETE FROM transactions WHERE album_group_id IS NOT NULL;`);
  project(original);
  // At once, what the transfers still say; the rest once the cloud's is back.
  const account = (id: string) =>
    original.app.all('SELECT account_id FROM transactions WHERE id = ?', id)[0].account_id;
  expect([account('hotel'), account('pho'), account('boat:x:p4')]).toEqual([
    'card',
    null,
    'wallet',
  ]);
  await round(original);
  await round(original);
  expect(balances(original)).toEqual(EXPECTED);
});

it('puts right what a phone on an older version guessed over the user’s entries', async () => {
  const original = await originalPhone();
  await later();
  const made = new Date().toISOString();
  // It wrote every bill again, on the bank, straight into the cloud copy.
  for (const row of cloud
    .prepare(`SELECT row_id, data FROM sync_rows WHERE table_name = 'transactions'`)
    .all() as { row_id: string; data: string }[]) {
    const data = JSON.parse(row.data);
    if (!data.album_group_id) continue;
    cloud
      .prepare(
        `UPDATE sync_rows SET data = ?, rev = 'older' WHERE table_name = 'transactions' AND row_id = ?`,
      )
      .run(
        JSON.stringify({ ...data, account_id: 'bank', created_at: made, updated_at: made }),
        row.row_id,
      );
  }
  await round(original);
  await round(original);
  expect(balances(original)).toEqual(EXPECTED);
  // And the cloud copy, so every other phone, follows.
  const pho = cloud
    .prepare(`SELECT data FROM sync_rows WHERE table_name = 'transactions' AND row_id = 'pho'`)
    .get() as { data: string };
  expect(JSON.parse(pho.data).account_id).toBe('dong');
});

it('an account edit made on the other phone still comes over', async () => {
  const original = await originalPhone();
  const second = openPhone('second', { accounts: false, ownTrip: false });
  await second.sync();
  receiveTrip();
  await later();
  projectGroup(TRIP, env, { expenseId: 'grab', hints: { entry: { accountId: 'card' } } });
  await second.sync();
  await round(original);
  pointAt(original);
  expect(
    original.app.connection.prepare(`SELECT account_id FROM transactions WHERE id = 'grab'`).get(),
  ).toEqual({ account_id: 'card' });
});

it('makes nothing while the user’s own data is still on its way, also after an interrupted sync', async () => {
  await originalPhone();
  await later();
  const second = openPhone('second', { accounts: false });
  let waiting = true;
  holdNewEntriesWhile(() => waiting);
  receiveTrip();
  expect(project(second)).toBe(false);
  pullError = new Error('offline');
  await expect(second.sync()).rejects.toThrow('offline');
  expect(project(second)).toBe(false);
  expect(second.app.all('SELECT id FROM transactions')).toEqual([]);
  // A bill the user saves meanwhile is theirs, and is kept.
  groupRows.upsertExpense({
    id: 'tea',
    groupId: TRIP,
    date: '2026-12-06',
    note: 'tea',
    amount: 9,
    currency: 'MYR',
    paidBy: 'me',
    shares: [{ memberId: 'me', amount: 9 }],
    createdBy: 'u-me',
  });
  projectGroup(TRIP, env, { expenseId: 'tea', hints: { entry: { accountId: 'wallet' } } });
  pullError = null;
  await second.sync();
  waiting = false;
  project(second);
  expect(balances(second)).toEqual({ ...EXPECTED, wallet: EXPECTED.wallet - 9 });
});

it('a blank entry another phone made first never clears the account picked here', async () => {
  const original = await originalPhone();
  await later();
  const second = openPhone('second');
  receiveTrip();
  project(second);
  // The other phone's blank rows reach the cloud first.
  cloud.exec('DELETE FROM sync_rows');
  await second.sync();
  pointAt(original);
  original.app.connection.exec(
    `INSERT OR REPLACE INTO sync_outbox (table_name, row_id, seq)
       SELECT 'transactions', id, 900 FROM transactions
       UNION ALL SELECT 'transaction_splits', id, 900 FROM transaction_splits`,
  );
  await round(original);
  await round(second);
  await round(original);
  expect(balances(original)).toEqual(EXPECTED);
  expect(balances(second)).toEqual(EXPECTED);
});

/** Two phones that each made the trip's entries; only the first one's are in the cloud. */
async function twoCopies() {
  const original = await originalPhone();
  await later();
  const second = openPhone('second');
  receiveTrip();
  project(second);
  return { original, second };
}
const entryOf = (phone: Phone, id: string) =>
  phone.app.all('SELECT * FROM transactions WHERE id = ?', id)[0];

it('data replaced on one phone never comes back on the accounts it had', async () => {
  const original = await originalPhone();
  const second = openPhone('second', { accounts: false, ownTrip: false });
  await second.sync();
  receiveTrip();
  await round(second);
  await later();
  // An import or a reset: the accounts and entries go, the trip is still shared.
  pointAt(original);
  original.app.connection.exec(`
    DELETE FROM transaction_splits; DELETE FROM transactions; DELETE FROM accounts;
    INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, sort_order, created_at, updated_at)
      VALUES ('new', 'default', 'New', 'cash', 'MYR', 0, 0, '${START}', '${START}');`);
  const now = { ...env, currencyOf: () => 'MYR', defaultPaybackAccountId: 'new' };
  for (const phone of [original, original, second, original, second]) {
    await phone.sync();
    projectGroup(TRIP, now);
  }
  for (const phone of [original, second]) {
    expect(entryOf(phone, 'hotel')).toMatchObject({ account_id: null, deleted_at: null });
  }
  // The user chooses the account: what was paid back is on it too.
  pointAt(original);
  projectGroup(TRIP, now, { expenseId: 'hotel', hints: { entry: { accountId: 'new' } } });
  expect(entryOf(original, 'hotel')).toMatchObject({ account_id: 'new', amount: 600 });
  expect(
    original.app.all(`SELECT id FROM transactions WHERE type = 'transfer' AND deleted_at IS NULL`),
  ).toEqual([]);
});

it('keeps a note and a receipt added to either copy, whichever one stands', async () => {
  const { original, second } = await twoCopies();
  second.app.connection.exec(
    `UPDATE transactions SET details = 'window seat', receipt_uri = 'receipts/b.jpg' WHERE id = 'pho'`,
  );
  original.app.connection.exec(`UPDATE transactions SET tags = '#food' WHERE id = 'pho'`);
  await round(original);
  await round(second);
  await round(original);
  for (const phone of [original, second]) {
    expect(entryOf(phone, 'pho')).toMatchObject({
      account_id: 'dong',
      details: 'window seat',
      receipt_uri: 'receipts/b.jpg',
      tags: '#food',
    });
    expect(balances(phone)).toEqual(EXPECTED);
  }
});

it('keeps what an older app’s copy added when this phone’s own copy stands', async () => {
  const original = await originalPhone();
  const row = cloud.prepare(`SELECT data FROM sync_rows WHERE row_id = 'pho'`).get() as {
    data: string;
  };
  const data = JSON.parse(row.data);
  const made = new Date(Date.parse(data.created_at) + 1).toISOString();
  const again = { account_id: 'bank', details: 'late', created_at: made };
  cloud
    .prepare(`UPDATE sync_rows SET data = ?, rev = 'older' WHERE row_id = 'pho'`)
    .run(JSON.stringify({ ...data, ...again }));
  await round(original);
  await round(original);
  expect(entryOf(original, 'pho')).toMatchObject({ account_id: 'dong', details: 'late' });
});

it('an entry deleted after the trip is no longer shared stays deleted', async () => {
  const original = await originalPhone();
  pointAt(original);
  original.app.connection.exec(`
    DELETE FROM album_expenses; DELETE FROM album_settlements; DELETE FROM album_members;
    UPDATE transactions SET album_group_id = NULL;`);
  await original.sync();
  // Deleted on another phone, whose copy of the entry was made later.
  const row = cloud
    .prepare(`SELECT data FROM sync_rows WHERE row_id = 'grab:t:p2' OR row_id = 'hotel:t:p3'`)
    .get() as {
    data: string;
  };
  const data = JSON.parse(row.data);
  const made = new Date(Date.parse(data.created_at) + 1).toISOString();
  const gone = { created_at: made, updated_at: made, deleted_at: made };
  cloud
    .prepare(`UPDATE sync_rows SET data = ?, rev = 'gone' WHERE row_id = ?`)
    .run(JSON.stringify({ ...data, ...gone }), data.id);
  await original.sync();
  expect(entryOf(original, data.id).deleted_at).toBe(made);
});

it('keeping this phone’s data over the cloud’s never leaves an entry on an account that is gone', async () => {
  await originalPhone();
  await later();
  const second = openPhone('second', { accounts: false });
  second.app.connection
    .exec(`INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, sort_order, created_at, updated_at)
    VALUES ('mine', 'default', 'Mine', 'cash', 'MYR', 0, 0, '${START}', '${START}')`);
  receiveTrip();
  project(second);
  await second.engine.uploadAllReplacingCloud();
  project(second);
  expect(
    second.app.all(`SELECT id FROM transactions
      WHERE account_id IS NOT NULL AND account_id NOT IN (SELECT id FROM accounts)`),
  ).toEqual([]);
});

const pick = (expenseId: string, accountId: string) =>
  projectGroup(TRIP, env, { expenseId, hints: { entry: { accountId } } });
const shareOf = (phone: Phone, id: string) =>
  phone.app.all('SELECT * FROM transaction_splits WHERE id = ?', id)[0];

it('a phone that has no account for a bill guesses none for its paybacks either', async () => {
  // The phone that knows nothing makes the entries first, and sends them.
  const second = openPhone('second');
  receiveTrip();
  project(second);
  expect(shareOf(second, 'pho:aisha').payback_account_id).toBeNull();
  await second.sync();
  await later();
  const original = openPhone('original');
  receiveTrip();
  pick('pho', 'dong');
  projectGroup(TRIP, env, { hints: { accounts: new Map([['p1', 'dong']]) } });
  await round(original);
  await round(second);
  await round(original);
  for (const phone of [original, second]) {
    expect(shareOf(phone, 'pho:aisha').payback_account_id).toBe('dong');
    expect(balances(phone).dong).toBe(-200000);
  }
});

it('a payback waits with its bill, then goes where it fits the bill’s account', () => {
  const phone = openPhone('one');
  receiveTrip();
  project(phone);
  pick('pho', 'dong');
  pick('hotel', 'card');
  // Đồng stays in the đồng wallet; ringgit goes to "Paid to".
  expect(entryOf(phone, 'pho:t:p1')).toBeUndefined();
  expect(entryOf(phone, 'hotel:t:p3')).toMatchObject({ to_account_id: 'bank' });
  expect(project(phone)).toBe(false);
});

it('a blank copy never replaces the entry once the trip is no longer shared', async () => {
  const { original, second } = await twoCopies();
  pointAt(original);
  original.app.connection.exec('UPDATE transactions SET album_group_id = NULL');
  await original.sync();
  pointAt(second);
  second.app.connection.exec(`
    UPDATE transactions SET album_group_id = NULL;
    DELETE FROM album_expenses; DELETE FROM album_settlements;`);
  await second.sync();
  await original.sync();
  expect(balances(original)).toEqual(EXPECTED);
  expect(balances(second)).toEqual(EXPECTED);
});

it('a bill deleted in the trip and restored comes back on its account, with its note', async () => {
  const { original, second } = await twoCopies();
  original.app.connection.exec(`UPDATE transactions SET details = 'broth' WHERE id = 'pho'`);
  await original.sync();
  for (const phone of [second, original]) {
    pointAt(phone);
    groupRows.softDeleteExpense(TRIP, 'pho', 'u-aisha');
    project(phone);
    await round(phone);
  }
  await round(second);
  for (const phone of [second, original]) {
    phone.app.connection.exec(`UPDATE album_expenses SET deleted_at = NULL`);
    project(phone);
    await round(phone);
  }
  await round(second);
  for (const phone of [original, second]) {
    expect(entryOf(phone, 'pho')).toMatchObject({ account_id: 'dong', details: 'broth' });
    expect(balances(phone)).toEqual(EXPECTED);
  }
});

it('a payment recorded on one phone keeps its accounts on another that hears of it in two steps', async () => {
  const original = await originalPhone();
  const second = openPhone('second', { accounts: false, ownTrip: false });
  await second.sync();
  receiveTrip();
  await round(second);
  // Paid in and out on one phone.
  const pay = () => {
    for (const [id, expenseId, fromMember, toMember, amount] of [
      ['p5', 'grab', 'aisha', 'me', 10],
      ['p6', 'boat', 'ben', 'aisha', 30],
      ['p7', 'pho', 'ben', 'me', 100000],
    ] as const) {
      groupRows.createSettlement({
        id,
        groupId: TRIP,
        expenseId,
        fromMember,
        toMember,
        amount,
        currency: id === 'p7' ? 'VND' : 'MYR',
        date: '2026-12-06',
        createdBy: 'u-me',
        createdAt: '2026-12-06T00:00:00.000Z',
      });
    }
  };
  await later();
  pointAt(original);
  pay();
  projectGroup(TRIP, env, {
    hints: {
      accounts: new Map([
        ['p5', 'card'],
        ['p7', 'wallet'],
      ]),
    },
  });
  const after = balances(original);
  await original.sync();
  // The other gets the user's own entries first, and the group's payments after.
  await later();
  await round(second);
  expect(balances(second)).toEqual(after);
  await round(second);
  pointAt(second);
  pay();
  project(second);
  for (const phone of [second, original, second, original]) await round(phone);
  for (const phone of [original, second]) expect(balances(phone)).toEqual(after);
});

it('a payment another phone never saw is back where it was when its bill is restored', async () => {
  const original = await originalPhone();
  const second = openPhone('second', { accounts: false, ownTrip: false });
  await second.sync();
  receiveTrip();
  await round(second);
  // Paid into the wallet on one phone; the other only hears of the bill's end.
  const paid = {
    id: 'p5',
    groupId: TRIP,
    expenseId: 'hotel',
    fromMember: 'aisha',
    toMember: 'me',
    amount: 300,
    currency: 'MYR',
    date: '2026-12-06',
    createdBy: 'u-me',
    createdAt: '2026-12-06T00:00:00.000Z',
  };
  pointAt(original);
  groupRows.createSettlement(paid);
  projectGroup(TRIP, env, { hints: { accounts: new Map([['p5', 'wallet']]) } });
  const before = balances(original);
  groupRows.softDeleteExpense(TRIP, 'hotel', 'u-aisha');
  project(original);
  await later();
  pointAt(second);
  groupRows.createSettlement(paid);
  groupRows.softDeleteExpense(TRIP, 'hotel', 'u-aisha');
  project(second);
  for (const phone of [original, second, original, second]) await round(phone);
  for (const phone of [second, original]) {
    phone.app.connection.exec(`UPDATE album_expenses SET deleted_at = NULL`);
    project(phone);
    await round(phone);
  }
  for (const phone of [second, original]) await round(phone);
  for (const phone of [original, second]) expect(balances(phone)).toEqual(before);
});

it('keeping this phone’s data keeps the accounts picked on it', async () => {
  const { second } = await twoCopies();
  pointAt(second);
  pick('pho', 'wallet');
  await second.engine.uploadAllReplacingCloud();
  expect(entryOf(second, 'pho').account_id).toBe('wallet');
  // One this phone never gave an account still takes the one the cloud has.
  expect(entryOf(second, 'hotel').account_id).toBe('card');
});

it('keeping this phone’s data keeps its notes, and the transfers of the paybacks it takes', async () => {
  const { original, second } = await twoCopies();
  // What the bank really got, which no rate would give again.
  original.app.connection.exec(`UPDATE transactions SET to_amount = 290 WHERE id = 'hotel:t:p3'`);
  await original.sync();
  second.app.connection.exec(`UPDATE transactions SET details = 'here' WHERE id = 'hotel'`);
  pointAt(second);
  await second.engine.uploadAllReplacingCloud();
  // As it would stay were the trip no longer shared: nothing makes entries again.
  expect(entryOf(second, 'hotel')).toMatchObject({ account_id: 'card', details: 'here' });
  expect(entryOf(second, 'hotel:t:p3')).toMatchObject({ to_amount: 290, deleted_at: null });
  await original.sync();
  expect(entryOf(original, 'hotel:t:p3')).toMatchObject({ to_amount: 290, deleted_at: null });
});

it('a transfer that comes down after its bill was deleted in the trip goes too', async () => {
  const phone = await originalPhone();
  groupRows.softDeleteExpense(TRIP, 'hotel', 'u-aisha');
  project(phone);
  expect(entryOf(phone, 'hotel:t:p3').deleted_at).not.toBeNull();
  phone.app.connection.exec(`UPDATE transactions SET deleted_at = NULL WHERE id = 'hotel:t:p3'`);
  project(phone);
  expect(entryOf(phone, 'hotel:t:p3').deleted_at).not.toBeNull();
  expect(project(phone)).toBe(false);
});

it('a payback’s transfer no share names any more stops moving money', async () => {
  const original = await originalPhone();
  // Another phone of the user's put the payback back on the bill's own account.
  original.app.connection.exec(
    `UPDATE transaction_splits SET payback_account_id = 'card', paid_transaction_id = NULL
     WHERE settlement_id = 'p3'`,
  );
  project(original);
  expect(balances(original)).toEqual({ ...EXPECTED, bank: 0, card: EXPECTED.card + 300 });
  expect(project(original)).toBe(false);
});

it('what the user marked on a trip’s bill is theirs to keep', () => {
  const phone = openPhone('fresh', { accounts: false });
  receiveTrip();
  project(phone);
  phone.app.connection.exec(`UPDATE transactions SET reimbursable = 1 WHERE id = 'boat'`);
  expect(summarizeLocal().hasMeaningfulData).toBe(true);
});

it('a trip that only came down with the group is nothing of the user’s to keep', () => {
  const phone = openPhone('fresh', { accounts: false });
  receiveTrip();
  project(phone);
  expect(summarizeLocal().hasMeaningfulData).toBe(false);
  projectGroup(TRIP, env, { expenseId: 'grab', hints: { entry: { accountId: 'wallet' } } });
  expect(summarizeLocal().hasMeaningfulData).toBe(true);
});
