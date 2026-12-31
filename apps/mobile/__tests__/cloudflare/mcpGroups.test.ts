import { readFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { personalCategoryFor } from '~/features/albums/lib/albumCategories';
import {
  openShares,
  pairwiseDebts,
  settleDebt,
  simplifyDebts,
} from '~/features/albums/lib/groupDebts';
import { memberRowId, planJoin } from '~/features/albums/lib/groupPlan';
import {
  batchPaymentIds,
  billRow,
  deletedBillRow,
  paymentRow,
} from '~/features/albums/lib/groupRows';
import { type GroupEnv, projectGroup } from '~/features/albums/services/albumGroupSync';
import { writeGroup } from '~/features/albums/services/albumGroupWrites';
import { saveSharedLedger } from '~/features/cloudSync/services/sharedLedgerStore';
import { enableCapture, SyncEngine } from '~/features/cloudSync/services/syncEngine';
import { getDb, getSQLite } from '~/lib/db/client';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import { albumGroupsRepository } from '~/lib/repositories/albumGroupsRepository';
import { categoriesRepository } from '~/lib/repositories/categoriesRepository';

import { openAppDatabase } from '../helpers/appDatabase';

// What an assistant changes in a group, on the phones of everyone in it: the
// real Worker code on one side, the app's real database, sync engine and
// projection on the other, sharing the cloud databases between them. The
// phones write the user's own entries again from the group after every sync,
// so a change only lasts if they agree with every part of it.
// Loaded with require() on a path variable, like the other Worker tests, so
// the app's typecheck does not pull in the Worker's own types.
const WORKER = '../../../cloudflare/workers/cloud-sync/src';
interface Batch {
  group?: { notes: string[]; shown: { after: Record<string, unknown> | null }[] };
}
const { planChanges, applyPlan } = require(`${WORKER}/mcp/groupWrites`) as {
  planChanges: (env: object, cloud: object, user: string, changes: object[]) => Promise<Batch>;
  applyPlan: (env: object, cloud: object, user: string, batch: Batch) => Promise<string>;
};
interface Details {
  balances: { from: string; to: string; currency: string; amount: number }[];
  bills: { id: string; rev: string; amount: number; note: string }[];
  payments: { id: string; rev: string; from: string; to: string; amount: number }[];
}
const { groupDetails } = require(`${WORKER}/mcp/groupBook`) as {
  groupDetails: (env: object, cloud: object, user: string, input: object) => Promise<Details>;
};
const { hranaDb } = require(`${WORKER}/albumGroups`) as {
  hranaDb: (url: string, token: string) => object;
};

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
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
  existingMedia: jest.fn(async () => new Set()),
  uploadMedia: jest.fn(async () => undefined),
  downloadMedia: jest.fn(async () => undefined),
}));

const GROUP = 'bali-0001';
const SHARE = 'share-bali';
const START = '2026-12-01T00:00:00.000Z';
const DAY = '2026-12-20';
const LEE = memberRowId(GROUP, 'u-lee');
const SAM = memberRowId(GROUP, 'u-sam');
const MIA = memberRowId(GROUP, 'u-mia');
const SYNC_TABLES_SQL = `CREATE TABLE sync_rows (table_name TEXT NOT NULL, row_id TEXT NOT NULL, data TEXT NOT NULL, rev TEXT NOT NULL, origin TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY(table_name, row_id));
  CREATE TABLE sync_info (key TEXT PRIMARY KEY, value TEXT);`;

interface Phone {
  user: string;
  app: ReturnType<typeof openAppDatabase>;
  personal: SyncEngine;
  group: SyncEngine;
  /** How far this phone's clock is off, in milliseconds. */
  clock: number;
}

/** Each cloud database by its address: people's own copies, and the group. */
let clouds: Map<string, DatabaseSync>;
let auth: DatabaseSync;
let env: object;
/** What happens as a database is about to be written, or once its answer is lost, once. */
let onWrite: { [host: string]: (() => Promise<void>) | 'lose the answer' | undefined };
let phones: Phone[];

function pointAt(phone: Phone) {
  (getSQLite as jest.Mock).mockReturnValue(phone.app.db);
  (getDb as jest.Mock).mockReturnValue(phone.app.orm);
  saveSharedLedger({
    ledgerId: GROUP,
    shareId: SHARE,
    role: phone.user === 'u-lee' ? 'owner' : 'member',
    name: 'Bali',
    ownerName: 'Lee',
    memberCount: 2,
    active: true,
    userId: phone.user,
    ownerUserId: 'u-lee',
    kind: 'album',
  });
}

/** A replica as the app's Turso client gives it, straight on the cloud's database. */
function replicaOf(cloud: DatabaseSync) {
  const args = (values: unknown[] = []) => values as (string | number | null)[];
  return {
    all: async (sql: string, params?: unknown[]) => cloud.prepare(sql).all(...args(params)),
    run: async (sql: string, params?: unknown[]) => cloud.prepare(sql).run(...args(params)),
    exec: async (sql: string) => cloud.exec(sql),
    transaction: async (fn: () => Promise<void>) => fn(),
    pull: async () => true,
    push: async () => undefined,
    stats: async () => ({ cdcOperations: 0, mainWalSize: 0 }),
    checkpoint: async () => undefined,
  };
}

function openPhone(user: string, device: string): Phone {
  const app = openAppDatabase();
  const engine = (channel: string, ledgerId?: string) => {
    const made = new SyncEngine({
      userId: user,
      channel,
      ...(ledgerId ? { ledgerId } : null),
      url: 'test',
      getTursoToken: async () => 'test',
      getSessionToken: async () => 'test',
      mediaPath: '/v1/media',
      deviceName: device,
    });
    Object.assign(made, { replica: replicaOf(clouds.get(ledgerId ? 'group' : user)!) });
    return made;
  };
  const phone: Phone = {
    user,
    app,
    personal: engine('personal'),
    group: engine(SHARE, GROUP),
    clock: 0,
  };
  phones.push(phone);
  pointAt(phone);
  app.connection.exec(`
    INSERT OR IGNORE INTO settings (id, app_user_id, created_at, updated_at)
      VALUES ('primary', '${device}', '${START}', '${START}');
    UPDATE settings SET currency_code = 'MYR';
    INSERT OR IGNORE INTO ledgers (id, sort_order, created_at, updated_at)
      VALUES ('default', 0, '${START}', '${START}');
    INSERT OR REPLACE INTO sync_state (key, value) VALUES
      ('device_id', '${device}'), ('attached:${SHARE}', '1'), ('detached:${SHARE}', '1');`);
  // Made as the group is joined (`ensureLocalAlbum`).
  if (user !== 'u-lee')
    app.connection
      .exec(`INSERT INTO albums (id, ledger_id, name, is_active, sort_order, created_at, updated_at)
      VALUES ('${GROUP}', 'default', 'Bali', 0, 0, '${START}', '${START}')`);
  enableCapture();
  return phone;
}

/** What one ringgit is in yen today; a test can move it on. */
let yen = 40;
/** As AppContext builds it (`groupEnvFor`). */
function groupEnv(phone: Phone): GroupEnv {
  const currencies = accountsRepository.currencies();
  const categories = albumGroupsRepository.listCategories(GROUP);
  const own = categoriesRepository.list();
  return {
    userId: phone.user,
    meLabel: 'Me',
    rateTable: { base: 'MYR', rates: { MYR: 1, JPY: yen }, asOfDate: null },
    reportingCurrency: 'MYR',
    fixedRateFor: () => null,
    currencyOf: (id) => currencies.get(id) ?? null,
    defaultPaybackAccountId: phone.user === 'u-lee' ? 'bank' : null,
    categoryIdFor: (key) => personalCategoryFor(key, own, {}, categories),
    categories,
  };
}
function project(phone: Phone): boolean {
  pointAt(phone);
  return projectGroup(GROUP, groupEnv(phone));
}
/** The time as a phone with a wrong clock has it, while `run` runs there. */
async function onClockOf<T>(phone: Phone, run: () => Promise<T>): Promise<T> {
  const RealDate = Date;
  const { clock } = phone;
  if (!clock) return run();
  globalThis.Date = class extends RealDate {
    constructor(...args: [] | [string | number]) {
      super(args.length ? args[0] : RealDate.now() + clock);
    }
    static now() {
      return RealDate.now() + clock;
    }
  } as DateConstructor;
  try {
    return await run();
  } finally {
    globalThis.Date = RealDate;
  }
}
/** One round as the app runs it: the user's own data, their entries, the groups, their entries. */
const round = (phone: Phone) => onClockOf(phone, () => sync(phone));
async function sync(phone: Phone) {
  pointAt(phone);
  expect((await phone.personal.syncNow()).applyError ?? null).toBeNull();
  project(phone);
  expect((await phone.group.syncNow()).applyError ?? null).toBeNull();
  project(phone);
}
/** Every phone, until none has anything left to send. */
async function settle() {
  for (let i = 0; i < 3; i += 1) for (const phone of phones) await round(phone);
}

const live = (phone: Phone, table: string) =>
  phone.app.all(`SELECT * FROM ${table} WHERE deleted_at IS NULL ORDER BY id`);
const entry = (phone: Phone, id: string) =>
  phone.app.all('SELECT * FROM transactions WHERE id = ? AND deleted_at IS NULL', id)[0];
/** What every account moved by, as Accounts adds it up. */
function balances(phone: Phone): Record<string, number> {
  const totals: Record<string, number> = {};
  const add = (id: unknown, amount: number) => {
    totals[String(id ?? 'none')] =
      Math.round(((totals[String(id ?? 'none')] ?? 0) + amount) * 100) / 100;
  };
  for (const row of live(phone, 'transactions')) {
    if (row.type === 'transfer') {
      add(row.from_account_id, -Number(row.amount));
      add(row.to_account_id, Number(row.to_amount ?? row.amount));
    } else add(row.account_id, -Number(row.account_amount ?? row.amount));
  }
  return totals;
}

/** The assistant, connected as Lee. */
const cloudOfLee = () => hranaDb('http://u-lee', 'local');
const details = () => groupDetails(env, cloudOfLee(), 'u-lee', { group: GROUP, limit: 200 });
async function propose(...changes: object[]) {
  const batch = await planChanges(env, cloudOfLee(), 'u-lee', changes);
  return applyPlan(env, cloudOfLee(), 'u-lee', JSON.parse(JSON.stringify(batch)) as Batch);
}
const assistant = async (...changes: object[]) => expect(await propose(...changes)).toBe('applied');
const move = (transaction_id: string, shares = 'equal') => ({
  table: 'group_bills',
  op: 'create',
  values: { group_id: GROUP, transaction_id, shares },
});
const newBill = (id: string, values: object) => ({
  table: 'group_bills',
  op: 'create',
  id,
  values: {
    group_id: GROUP,
    date: DAY,
    note: id,
    currency: 'MYR',
    category: 'food',
    shares: 'equal',
    ...values,
  },
});
const payment = (id: string, values: object) => ({
  table: 'group_payments',
  op: 'create',
  id,
  values: { group_id: GROUP, currency: 'MYR', date: DAY, ...values },
});
const group = (table: string, op: string, id: string, rev: string, values = {}) => ({
  table,
  op,
  id,
  rev,
  values: { group_id: GROUP, ...values },
});

const realFetch = globalThis.fetch;
beforeEach(async () => {
  clouds = new Map(
    ['u-lee', 'u-sam', 'group'].map((name) => {
      const db = new DatabaseSync(':memory:');
      db.exec(SYNC_TABLES_SQL);
      return [name, db];
    }),
  );
  phones = [];
  onWrite = {};
  yen = 40;
  auth = new DatabaseSync(':memory:');
  auth.exec(
    readFileSync(path.resolve(__dirname, '../../../cloudflare/d1/cloud-sync/schema.sql'), 'utf8'),
  );
  for (const user of ['u-lee', 'u-sam', 'u-mia'])
    auth
      .prepare('INSERT INTO user VALUES(?,?,?,1,NULL,0,0)')
      .run(user, user, `${user}@example.com`);
  auth.exec(`INSERT INTO shared_ledgers(id,ledger_id,owner_user_id,name,db_name,db_url,created_at)
      VALUES('${SHARE}','${GROUP}','u-lee','Bali','g','http://group',1);
    INSERT INTO shared_albums VALUES('${SHARE}');
    INSERT INTO ledger_members VALUES('${SHARE}','u-sam',1),('${SHARE}','u-mia',1);`);
  env = {
    LOCAL_SYNC_URL: 'http://local',
    AUTH_DB: {
      prepare(sql: string) {
        const statement = auth.prepare(sql.replace(/\?(\d+)/g, ':p$1'));
        let values: Record<string, never> = {};
        return {
          bind(...params: never[]) {
            values = Object.fromEntries(params.map((value, i) => [`p${i + 1}`, value]));
            return this;
          },
          first: async () => statement.get(values) ?? null,
          all: async () => ({ results: statement.all(values) }),
          run: async () => ({ meta: statement.run(values) }),
        };
      },
    },
    SYNC_HUB: { idFromName: (id: string) => id, get: () => ({ fetch: async () => undefined }) },
  };
  // Turso's HTTP API over the same databases the phones sync with.
  globalThis.fetch = (async (url: string, init: { body: string }) => {
    const db = clouds.get(new URL(url).hostname)!;
    const execute = (stmt: { sql: string; args?: { type: string; value?: string }[] }) => {
      const query = db.prepare(stmt.sql);
      const rows = query.all(
        ...(stmt.args ?? []).map((arg) =>
          arg.type === 'integer' ? Number(arg.value) : (arg.value ?? null),
        ),
      );
      return {
        cols: query.columns(),
        rows: rows.map((row) => Object.values(row).map((value) => ({ type: 'text', value }))),
      };
    };
    const { requests } = JSON.parse(init.body);
    const host = new URL(url).hostname;
    const commits = init.body.includes('"COMMIT"');
    const event = commits ? onWrite[host] : undefined;
    if (event) delete onWrite[host];
    if (typeof event === 'function') await event();
    const results = requests.map((request: any) => {
      if (request.type === 'close') return { type: 'ok' };
      if (request.stmt) return { type: 'ok', response: { result: execute(request.stmt) } };
      const step_results: unknown[] = [];
      const step_errors: unknown[] = [];
      for (const { condition, stmt } of request.batch.steps) {
        const goes =
          !condition ||
          (condition.type === 'ok'
            ? !!step_results[condition.step]
            : !step_results[condition.cond.step]);
        try {
          step_results.push(goes ? execute(stmt) : null);
          step_errors.push(null);
        } catch (error) {
          step_results.push(null);
          step_errors.push({ message: String(error) });
        }
      }
      return { type: 'ok', response: { result: { step_results, step_errors } } };
    });
    if (event === 'lose the answer') throw new Error('connection lost');
    return { ok: true, json: async () => ({ results }) };
  }) as unknown as typeof fetch;

  // Everyone joins, as the Worker writes it.
  for (const [user, name] of [
    ['u-lee', 'Lee'],
    ['u-sam', 'Sam'],
    ['u-mia', 'Mia'],
  ]) {
    const db = clouds.get('group')!;
    const members = (
      db.prepare("SELECT row_id, data FROM sync_rows WHERE table_name='album_members'").all() as {
        row_id: string;
        data: string;
      }[]
    ).map((row) => ({ table: 'album_members', id: row.row_id, data: JSON.parse(row.data) }));
    const plan = planJoin(
      { members, rows: new Map() },
      { groupId: GROUP, userId: user, now: START, newId: () => `${user}-joined` },
      name,
    );
    for (const { table, id, data } of plan.writes)
      db.prepare('INSERT INTO sync_rows VALUES(?,?,?,?,?,1)').run(
        table,
        id,
        JSON.stringify(data),
        `w-${id}`,
        'worker',
      );
  }

  // Lee's phone: accounts, the group's album, and a personal album of three meals.
  const phone = openPhone('u-lee', 'lee-phone');
  phone.app.connection.exec(`
    DELETE FROM accounts;
    INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, sort_order, created_at, updated_at) VALUES
      ('cash', 'default', 'Cash', 'cash', 'MYR', 0, 0, '${START}', '${START}'),
      ('bank', 'default', 'Bank', 'debit', 'MYR', 0, 1, '${START}', '${START}'),
      ('card', 'default', 'Card', 'credit', 'MYR', 0, 2, '${START}', '${START}'),
      ('yen', 'default', 'Yen', 'cash', 'JPY', 0, 3, '${START}', '${START}');
    INSERT INTO albums (id, ledger_id, name, is_active, sort_order, created_at, updated_at) VALUES
      ('${GROUP}', 'default', 'Bali trip', 0, 0, '${START}', '${START}'),
      ('meals', 'default', 'Meals', 0, 1, '${START}', '${START}');`);
  if (!categoriesRepository.list().some((category) => category.type === 'expense'))
    phone.app.connection
      .exec(`INSERT INTO categories (id, name, type, icon, sort_order, is_default, created_at, updated_at)
      VALUES ('cat-food', 'Food', 'expense', 'meal', 0, 1, '${START}', '${START}'),
        ('cat-other', 'Other', 'expense', 'invoice', 1, 1, '${START}', '${START}');`);
  const food = categoriesRepository.list().find((category) => category.name === 'Food')!.id;
  for (const [id, amount, account] of [
    ['laksa', 30, 'cash'],
    ['satay', 10, 'bank'],
    ['cendol', 9.5, 'card'],
  ] as const)
    phone.app.connection.exec(`
      INSERT INTO transactions (id, ledger_id, type, amount, currency, reporting_currency, reporting_amount, fx_rate, date, account_id, category_id, note, details, receipt_uri, created_at, updated_at)
        VALUES ('${id}', 'default', 'expense', ${amount}, 'MYR', 'MYR', ${amount}, 1, '${DAY}T19:30:00', '${account}', '${food}', '${id}', 'mine', 'receipts/${id}.jpg', '${DAY}T01:00:00.000Z', '${DAY}T01:00:00.000Z');
      INSERT INTO album_transactions (id, album_id, transaction_id, sort_order, created_at, updated_at)
        VALUES ('link-${id}', 'meals', '${id}', 0, '${START}', '${START}');`);
  // The phone Cloud Sync was turned on with.
  await phone.personal.uploadAllReplacingCloud();
  await round(phone);
});

afterEach(() => {
  globalThis.fetch = realFetch;
  for (const phone of phones) {
    pointAt(phone);
    phone.app.close();
  }
  for (const db of clouds.values()) db.close();
  auth.close();
});

const MOVED = { cash: -30, bank: -10, card: -9.5 };

it('moves a personal album into a group, on every phone, and it stays', async () => {
  const [phone] = phones;
  const tablet = openPhone('u-lee', 'lee-tablet');
  const sams = openPhone('u-sam', 'sam-phone');
  await settle();
  expect(balances(phone)).toEqual(MOVED);
  const rev = (
    clouds.get('u-lee')!.prepare("SELECT rev FROM sync_rows WHERE row_id='meals'").get() as {
      rev: string;
    }
  ).rev;
  await assistant(move('laksa'), move('satay'), move('cendol'), {
    table: 'albums',
    op: 'delete',
    id: 'meals',
    rev,
  });
  await settle();
  for (const mine of [phone, tablet]) {
    // Still paid from the same accounts, for the same amounts, with what was on them.
    expect(balances(mine)).toEqual(MOVED);
    expect(entry(mine, 'laksa')).toMatchObject({
      account_id: 'cash',
      album_group_id: GROUP,
      details: 'mine',
      receipt_uri: 'receipts/laksa.jpg',
      amount: 30,
      note: 'laksa',
    });
    expect(live(mine, 'albums').map((album) => album.id)).toEqual([GROUP]);
    expect(live(mine, 'album_transactions').map((link) => link.album_id)).toEqual([
      GROUP,
      GROUP,
      GROUP,
    ]);
    // Each bill is split three ways, and nothing is left for the phone to put right.
    expect(live(mine, 'transaction_splits')).toHaveLength(9);
    expect(project(mine)).toBe(false);
  }
  // Sam sees the bills, and owes a share of each, on no account of theirs yet.
  expect(live(sams, 'album_expenses')).toHaveLength(3);
  expect(entry(sams, 'laksa')).toMatchObject({ amount: 10, account_id: null });
  expect(entry(sams, 'laksa').receipt_uri).toBeNull();
  // Later syncs change nothing any more: the cloud copies stand still.
  const stamp = () =>
    [...clouds.values()].map((db) =>
      JSON.stringify(db.prepare('SELECT * FROM sync_rows ORDER BY table_name, row_id').all()),
    );
  const before = stamp();
  await settle();
  expect(stamp()).toEqual(before);
});

it('keeps the accounts whichever of the two copies reaches the phone first', async () => {
  const [phone] = phones;
  await assistant(move('laksa'), newBill('dinner-bali0001', { amount: 90, account_id: 'card' }));
  // The group’s nudge came first: the entry is made with no account, then finds its own.
  pointAt(phone);
  await phone.group.syncNow();
  project(phone);
  expect(entry(phone, 'laksa').account_id).toBe('cash');
  await settle();
  expect(balances(phone)).toEqual({ ...MOVED, card: -99.5 });
  expect(entry(phone, 'dinner-bali0001').account_id).toBe('card');
  // A new phone that has only ever seen the cloud agrees.
  const fresh = openPhone('u-lee', 'lee-new');
  await settle();
  expect(balances(fresh)).toEqual({ ...MOVED, card: -99.5 });
});

it('does not lose an edit the phone had not sent yet', async () => {
  const [phone] = phones;
  pointAt(phone);
  phone.app.connection.exec(
    "UPDATE transactions SET details = 'edited offline', updated_at = '2026-12-21T00:00:00.000Z' WHERE id = 'laksa'",
  );
  await assistant(move('laksa'));
  await settle();
  expect(entry(phone, 'laksa')).toMatchObject({
    details: 'edited offline',
    account_id: 'cash',
    album_group_id: GROUP,
  });
  expect(balances(phone)).toEqual(MOVED);
  expect((await details()).bills.map((bill) => bill.id)).toEqual(['laksa']);
});

it.each([
  [
    'edited',
    "UPDATE transactions SET details = 'offline', updated_at = '2027-01-01' WHERE id = 'laksa'",
  ],
  [
    'deleted',
    "UPDATE transactions SET deleted_at = '2027-01-01', updated_at = '2027-01-01' WHERE id = 'laksa'",
  ],
])('keeps a move into a group over a phone that %s the expense offline', async (_, sql) => {
  const [phone] = phones;
  const tablet = openPhone('u-lee', 'lee-tablet');
  await settle();
  pointAt(phone);
  phone.app.connection.exec(`${sql};
    INSERT INTO albums (id, ledger_id, name, is_active, sort_order, created_at, updated_at)
      VALUES ('other', 'default', 'Other', 0, 2, '${START}', '${START}');
    UPDATE album_transactions SET album_id = 'other', updated_at = '2027-01-01' WHERE id = 'link-laksa';`);
  await assistant(move('laksa'));
  await settle();
  const [bill] = (await details()).bills;
  await assistant(
    group('group_bills', 'update', 'laksa', bill.rev, { amount: 60, shares: 'equal' }),
  );
  await settle();
  for (const mine of [phone, tablet]) {
    expect(entry(mine, 'laksa')).toMatchObject({
      amount: 60,
      account_id: 'cash',
      album_group_id: GROUP,
    });
    expect(balances(mine)).toEqual({ ...MOVED, cash: -60 });
  }
});

it('takes this phone’s data as it is when it is to replace the cloud’s', async () => {
  const [phone] = phones;
  await assistant(move('laksa'));
  pointAt(phone);
  phone.app.connection.exec(
    "UPDATE transactions SET amount = 77, updated_at = '2027-01-01' WHERE id = 'laksa'",
  );
  await phone.personal.uploadAllReplacingCloud();
  expect(entry(phone, 'laksa')).toMatchObject({ amount: 77, album_group_id: null });
});

it('keeps a move that was taken back once and then made, over an offline edit', async () => {
  const [phone] = phones;
  await settle();
  failOwnHalf('laksa', async () => undefined);
  expect(await propose(move('laksa'))).toBe('conflict');
  await settle();
  pointAt(phone);
  phone.app.connection.exec(`
    UPDATE transactions SET details = 'offline', updated_at = '2027-01-01' WHERE id = 'laksa';
    UPDATE album_transactions SET deleted_at = '2027-01-01', updated_at = '2027-01-01' WHERE id = 'link-laksa';`);
  await assistant(move('laksa'));
  await settle();
  expect(entry(phone, 'laksa')).toMatchObject({ details: 'offline', album_group_id: GROUP });
  expect(balances(phone)).toEqual(MOVED);
});

it('leaves an expense alone that was made the user’s own again', async () => {
  const [phone] = phones;
  const tablet = openPhone('u-lee', 'lee-tablet');
  await assistant(move('laksa'));
  await settle();
  // Taken out of the group on the phone, while the tablet changes its note.
  pointAt(phone);
  writeGroup(GROUP, [deletedBillRow('laksa')]);
  phone.app.connection.exec(`
    UPDATE transactions SET album_group_id = NULL, album_category = NULL, updated_at = '2027-01-01' WHERE id = 'laksa';
    UPDATE album_transactions SET deleted_at = '2027-01-01', updated_at = '2027-01-01' WHERE transaction_id = 'laksa';
    UPDATE transaction_splits SET deleted_at = '2027-01-01', updated_at = '2027-01-01' WHERE transaction_id = 'laksa';`);
  pointAt(tablet);
  tablet.app.connection.exec(
    "UPDATE transactions SET details = 'tablet', updated_at = '2026-12-31' WHERE id = 'laksa'",
  );
  await tablet.personal.syncNow();
  pointAt(phone);
  await phone.personal.syncNow();
  expect(entry(phone, 'laksa')).toMatchObject({ album_group_id: null, account_id: 'cash' });
  await phone.group.syncNow();
  project(phone);
  expect(entry(phone, 'laksa')).toMatchObject({ album_group_id: null, account_id: 'cash' });
});

it('puts a payment with nothing said where paybacks go, after one that said', async () => {
  const [phone] = phones;
  await assistant(newBill('dinner-bali0001', { amount: 90, account_id: 'card' }));
  await assistant(
    payment('p1-bali0001', { from: 'Sam', to: 'me', amount: 10, account_id: 'cash' }),
  );
  await assistant(payment('p2-bali0001', { from: 'Sam', to: 'me', amount: 20 }));
  await settle();
  expect(balances(phone)).toEqual({ cash: -20, bank: 10, card: -99.5 });
});

it('puts each payment on the account it was said to go through, whatever its shape', async () => {
  const [phone] = phones;
  const tablet = openPhone('u-lee', 'lee-tablet');
  openPhone('u-sam', 'sam-phone');
  await assistant(
    newBill('hotel-bali0001', { amount: 300, account_id: 'card' }),
    newBill('boat-bali0001', { amount: 90, paid_by: 'Sam' }),
    newBill('spa-bali0001', { amount: 60, paid_by: 'Mia' }),
  );
  await settle();
  const base = { ...MOVED, card: -309.5 };
  // Lee owes 30 to Sam and 20 to Mia until paid, on no account.
  expect(balances(phone)).toEqual({ ...base, none: -50 });
  const lee = async (expected: Record<string, number>) => {
    await settle();
    for (const mine of [phone, tablet]) {
      const { none = 0, ...accounts } = balances(mine);
      expect({ ...accounts, none }).toEqual({ none: 0, ...expected });
      expect(project(mine)).toBe(false);
    }
  };
  await assistant({
    table: 'group_settings',
    op: 'update',
    id: GROUP,
    values: { group_id: GROUP, simplify_debts: 0 },
  });
  // Mia pays part of what she owes on balance (100 less 20), into cash: not where paybacks go.
  await assistant(
    payment('p1-bali0001', { from: 'Mia', to: 'me', amount: 50, account_id: 'cash' }),
  );
  // What Lee owes her for the spa is set off against it.
  await lee({ ...base, cash: 20, none: -30 });
  await assistant(
    payment('p2-bali0001', { from: 'Mia', to: 'me', amount: 30, account_id: 'cash' }),
  );
  await lee({ ...base, cash: 50, none: -30 });
  // Sam pays all of it into the bank, where paybacks go anyway, with nothing said.
  await assistant(payment('p3-bali0001', { from: 'Sam', to: 'me', amount: 70 }));
  await lee({ ...base, cash: 50, bank: 60 });
  // Only Mia and Sam still have something between them, which is not Lee's.
  expect((await details()).balances).toMatchObject([{ from: MIA, to: SAM, amount: 10 }]);

  // Lee pays part of a share from cash, and the last of it by card.
  await assistant(newBill('van-bali0001', { amount: 60, paid_by: 'Sam', shares: '{"me":60}' }));
  await assistant(
    payment('p4-bali0001', { from: 'me', to: 'Sam', amount: 15, account_id: 'cash' }),
  );
  await lee({ ...base, cash: 35, bank: 60, none: -45 });
  await assistant(
    payment('p5-bali0001', { from: 'me', to: 'Sam', amount: 45, account_id: 'card' }),
  );
  await lee({ ...base, cash: 35, bank: 60, card: -354.5 });
  // Undone, the money goes back where it was.
  const last = (await details()).payments.find((item) => item.amount === 45)!;
  await assistant(group('group_payments', 'delete', last.id, last.rev));
  await lee({ ...base, cash: 35, bank: 60, none: -45 });
});

it('follows edits, deletes and restores of a bill, with payments on it', async () => {
  const [phone] = phones;
  openPhone('u-sam', 'sam-phone');
  await assistant(newBill('dinner-bali0001', { amount: 90, account_id: 'cash' }));
  await settle();
  await assistant(
    payment('p1-bali0001', { from: 'Sam', to: 'me', amount: 30, account_id: 'card' }),
  );
  await settle();
  const base = { cash: -120, bank: -10, card: 20.5 };
  expect(balances(phone)).toEqual(base);
  const rev = async () =>
    (await details()).bills.find((bill) => bill.id === 'dinner-bali0001')!.rev;
  await assistant(
    group('group_bills', 'update', 'dinner-bali0001', await rev(), {
      amount: 120,
      shares: 'equal',
      note: 'Seafood',
    }),
  );
  await settle();
  expect(balances(phone)).toEqual({ ...base, cash: -150 });
  expect(entry(phone, 'dinner-bali0001')).toMatchObject({ note: 'Seafood', account_id: 'cash' });
  await assistant(group('group_bills', 'delete', 'dinner-bali0001', await rev()));
  await settle();
  // The entry is gone; what Sam paid is owed back, on the group.
  expect(balances(phone)).toEqual(MOVED);
  expect((await details()).balances).toMatchObject([{ from: LEE, to: SAM, amount: 30 }]);
  const deleted = (
    await groupDetails(env, cloudOfLee(), 'u-lee', { group: GROUP, includeDeleted: true })
  ).bills[0];
  await assistant(group('group_bills', 'restore', 'dinner-bali0001', deleted.rev));
  await settle();
  expect(balances(phone)).toEqual({ ...base, cash: -150 });
  expect(project(phone)).toBe(false);
});

it('prices a bill and a payback in another currency once, and leaves them so', async () => {
  const [phone] = phones;
  openPhone('u-sam', 'sam-phone');
  // Charged 101 by the card, not the 100 of the day's rate.
  await assistant(
    newBill('sushi-bali0001', {
      amount: 4000,
      currency: 'JPY',
      account_id: 'card',
      account_amount: 101,
    }),
    newBill('ramen-bali0001', { amount: 1200, currency: 'JPY', account_id: 'yen', fx_rate: 0.025 }),
  );
  await settle();
  const base = { ...MOVED, card: -110.5, yen: -1200 };
  expect(balances(phone)).toEqual(base);
  await assistant(
    payment('p1-bali0001', {
      from: 'Sam',
      to: 'me',
      amount: 400,
      currency: 'JPY',
      account_id: 'yen',
    }),
  );
  await settle();
  // Paid along the bills between them; it stays yen in the yen account.
  const total = balances(phone);
  expect(total.yen).toBeGreaterThan(-1200);
  expect((await details()).balances.find((debt) => debt.from === SAM)!.amount).toBeCloseTo(1333.33);
  await settle();
  expect(balances(phone)).toEqual(total);
  expect(project(phone)).toBe(false);
});

/** The user's own half fails: their phone pushed one of its rows in that very moment. */
const failOwnHalf = (row: string, meanwhile: () => Promise<void>) => {
  onWrite['u-lee'] = async () => {
    await meanwhile();
    clouds.get('u-lee')!.prepare("UPDATE sync_rows SET rev = 'x' || rev WHERE row_id = ?").run(row);
  };
};

it('leaves nothing on a friend’s phone that synced a change before it was taken back', async () => {
  const sams = openPhone('u-sam', 'sam-phone');
  await settle();
  failOwnHalf('laksa', async () => {
    await round(sams);
    expect(entry(sams, 'laksa')).toBeDefined();
  });
  expect(await propose(move('laksa'))).toBe('conflict');
  await settle();
  expect(entry(sams, 'laksa')).toBeUndefined();
  expect((await details()).bills).toEqual([]);

  // A payment taken back leaves its bill following the group.
  await assistant(newBill('dinner-bali0001', { amount: 90, account_id: 'cash' }));
  await settle();
  failOwnHalf('bank', () => round(sams));
  expect(
    await propose(
      payment('p1-bali0001', { from: 'Sam', to: 'me', amount: 30, account_id: 'bank' }),
    ),
  ).toBe('conflict');
  const [bill] = (await details()).bills;
  await assistant(
    group('group_bills', 'update', bill.id, bill.rev, { amount: 120, shares: 'equal' }),
  );
  await settle();
  expect(entry(sams, bill.id)).toMatchObject({ amount: 40, account_id: null });
});

it('never takes back a bill a friend has paid on', async () => {
  const sams = openPhone('u-sam', 'sam-phone');
  await settle();
  failOwnHalf('laksa', async () => {
    await round(sams);
    writeGroup(GROUP, [
      paymentRow({
        id: 'sams-payment',
        expenseId: 'laksa',
        from: SAM,
        to: LEE,
        amount: 10,
        currency: 'MYR',
        date: DAY,
      }),
    ]);
    await round(sams);
  });
  expect(await propose(move('laksa'))).toBe('unknown');
  expect((await details()).bills).toHaveLength(1);
  expect((await details()).balances).toMatchObject([{ from: MIA, to: LEE, amount: 10 }]);
  // Moved again, the entry joins the bill as it is.
  await assistant(move('laksa'));
  await settle();
  expect(entry(phones[0], 'laksa')).toMatchObject({ account_id: 'cash', amount: 20 });
});

it.each([10, 20])(
  'keeps the chosen account when a tablet sees a payment of %i between saves',
  async (amount) => {
    const [phone] = phones;
    const tablet = openPhone('u-lee', 'lee-tablet');
    tablet.clock = -30 * 3_600_000;
    await assistant(
      newBill('one-bali0001', { amount: 40, account_id: 'card', shares: '{"Sam":20,"me":20}' }),
    );
    await settle();
    // The tablet has the group's payment before the Worker writes its private account.
    onWrite['u-lee'] = async () => {
      await round(tablet);
    };
    await assistant(payment('p1-bali0001', { from: 'Sam', to: 'me', amount, account_id: 'cash' }));
    expect(onWrite['u-lee']).toBeUndefined();
    // The phone has already applied and uploaded the account by the time the tablet catches up.
    await round(phone);
    await round(phone);
    await settle();
    for (const mine of [phone, tablet]) {
      expect(balances(mine)).toEqual({ ...MOVED, cash: -30 + amount, card: -49.5 });
      expect(project(mine)).toBe(false);
    }

    // A deliberate change on the tablet must still reach the phone.
    pointAt(tablet);
    const [paid] = (await details()).payments;
    projectGroup(GROUP, groupEnv(tablet), { hints: { accounts: new Map([[paid.id, 'card']]) } });
    await settle();
    for (const mine of [phone, tablet])
      expect(balances(mine)).toEqual({ ...MOVED, card: -49.5 + amount });

    // This member's next payment has no account choice. It uses the default.
    await assistant(group('group_payments', 'delete', paid.id, paid.rev));
    await settle();
    const storedPayment = clouds
      .get('u-lee')!
      .prepare(
        "SELECT row_id FROM sync_rows WHERE table_name='transaction_splits' AND json_extract(data,'$.settlement_id')=? AND json_extract(data,'$.deleted_at') IS NULL",
      )
      .all(paid.id);
    expect(storedPayment).toEqual([]);
    for (const mine of [phone, tablet]) {
      expect(balances(mine)).toEqual({ ...MOVED, card: -49.5 });
      expect(project(mine)).toBe(false);
    }
    await assistant(payment('p2-bali0001', { from: 'Sam', to: 'me', amount: 20 }));
    await settle();
    for (const mine of [phone, tablet])
      expect(balances(mine)).toEqual({ ...MOVED, bank: 10, card: -49.5 });
  },
);

it('also keeps an account chosen on a phone when the group syncs first', async () => {
  const [phone] = phones;
  const tablet = openPhone('u-lee', 'lee-tablet');
  await assistant(
    newBill('one-bali0001', { amount: 40, account_id: 'card', shares: '{"Sam":20,"me":20}' }),
  );
  await settle();
  pointAt(phone);
  writeGroup(GROUP, [
    paymentRow({
      id: 'paid-on-phone',
      expenseId: 'one-bali0001',
      from: SAM,
      to: LEE,
      amount: 20,
      currency: 'MYR',
      date: DAY,
    }),
  ]);
  projectGroup(GROUP, groupEnv(phone), {
    hints: { accounts: new Map([['paid-on-phone', 'cash']]) },
  });
  await phone.group.syncNow();
  await round(tablet);
  await round(phone);
  await settle();
  for (const mine of [phone, tablet])
    expect(balances(mine)).toEqual({ ...MOVED, cash: -10, card: -49.5 });
});

it('keeps the account said for a payment over a guess of a device whose clock is behind', async () => {
  const [phone] = phones;
  const tablet = openPhone('u-lee', 'lee-tablet');
  tablet.clock = -30 * 3_600_000;
  await assistant(
    newBill('one-bali0001', { amount: 40, account_id: 'card', shares: '{"Sam":20,"me":20}' }),
    newBill('two-bali0001', { amount: 40, account_id: 'card', shares: '{"Sam":20,"me":20}' }),
  );
  await settle();
  await assistant(
    payment('p1-bali0001', { from: 'Sam', to: 'me', amount: 30, account_id: 'cash' }),
  );
  // The tablet hears of the payment before it hears which account it was.
  await onClockOf(tablet, async () => {
    pointAt(tablet);
    await tablet.group.syncNow();
    project(tablet);
  });
  await settle();
  for (const mine of [phone, tablet])
    expect(balances(mine)).toEqual({ ...MOVED, cash: 0, card: -89.5 });
});

it('finds the account again after an older app threw it away', async () => {
  const [phone] = phones;
  await assistant(newBill('boat-bali0001', { amount: 90, paid_by: 'Sam' }));
  await settle();
  await assistant(
    payment('p1-bali0001', { from: 'me', to: 'Sam', amount: 10, account_id: 'cash' }),
  );
  // Before #1102 the app removed it, not knowing the payment, and made its own with no account.
  const cloud = clouds.get('u-lee')!;
  const [said] = cloud
    .prepare("SELECT row_id, data FROM sync_rows WHERE row_id LIKE '%:p1-bali0001.0'")
    .all() as { row_id: string; data: string }[];
  cloud
    .prepare("UPDATE sync_rows SET rev = 'older', data = ? WHERE row_id = ?")
    .run(JSON.stringify({ ...JSON.parse(said.data), deleted_at: START }), said.row_id);
  await settle();
  expect(balances(phone)).toEqual({ ...MOVED, cash: -40, none: -20 });
});

it('does not take back a bill someone has paid on as it was changed', async () => {
  const sams = openPhone('u-sam', 'sam-phone');
  await assistant(newBill('dinner-bali0001', { amount: 60, account_id: 'cash' }));
  await settle();
  const [bill] = (await details()).bills;
  const { rev } = clouds
    .get('u-lee')!
    .prepare("SELECT rev FROM sync_rows WHERE row_id = 'link-laksa'")
    .get() as { rev: string };
  failOwnHalf('link-laksa', async () => {
    await round(sams);
    writeGroup(GROUP, [
      paymentRow({
        id: 'sams',
        expenseId: bill.id,
        from: SAM,
        to: LEE,
        amount: 40,
        currency: 'MYR',
        date: DAY,
      }),
    ]);
    await round(sams);
  });
  expect(
    await propose(
      group('group_bills', 'update', bill.id, bill.rev, { amount: 120, shares: 'equal' }),
      { table: 'album_transactions', op: 'delete', id: 'link-laksa', rev },
    ),
  ).toBe('unknown');
  expect((await details()).bills[0].amount).toBe(120);
  expect((await details()).balances).toMatchObject([{ from: MIA, to: LEE, amount: 40 }]);
});

it('keeps the account of a payment through a bill deleted and restored before a sync', async () => {
  await assistant(newBill('dinner-bali0001', { amount: 60, account_id: 'card' }));
  await settle();
  await assistant(
    payment('p1-bali0001', { from: 'Sam', to: 'me', amount: 20, account_id: 'cash' }),
  );
  const read = async () =>
    (await groupDetails(env, cloudOfLee(), 'u-lee', { group: GROUP, includeDeleted: true }))
      .bills[0].rev;
  await assistant(group('group_bills', 'delete', 'dinner-bali0001', await read()));
  await settle();
  await assistant(group('group_bills', 'restore', 'dinner-bali0001', await read()));
  await settle();
  expect(balances(phones[0])).toEqual({ ...MOVED, cash: -10, card: -69.5 });
});

it('asks for the phone before a payment on a bill it has yet to bring back', async () => {
  await assistant(newBill('dinner-bali0001', { amount: 60, account_id: 'card' }));
  await settle();
  const rev = async () =>
    (await groupDetails(env, cloudOfLee(), 'u-lee', { group: GROUP, includeDeleted: true }))
      .bills[0].rev;
  await assistant(group('group_bills', 'delete', 'dinner-bali0001', await rev()));
  await settle();
  const restore = group('group_bills', 'restore', 'dinner-bali0001', await rev());
  const paid = payment('p1-bali0001', { from: 'Sam', to: 'me', amount: 20, account_id: 'cash' });
  await assistant(restore);
  await expect(propose(paid)).rejects.toThrow(/open Money2Time, then record the payment/);
  await settle();
  await assistant(paid);
  await settle();
  expect(balances(phones[0])).toEqual({ ...MOVED, cash: -10, card: -69.5 });
});

it('says of a payment only what then moves on the account', async () => {
  const [phone] = phones;
  openPhone('u-sam', 'sam-phone');
  await assistant(newBill('dinner-bali0001', { amount: 60, account_id: 'card', shares: 'equal' }));
  await assistant(
    payment('p1-bali0001', { from: 'Sam', to: 'me', amount: 20, account_id: 'cash' }),
  );
  const [bill] = (await details()).bills;
  await assistant(group('group_bills', 'delete', bill.id, bill.rev));
  await settle();
  // Given back on a bill that is gone: the group settles, and no account moves.
  const back = payment('p2-bali0001', { from: 'me', to: 'Sam', amount: 20, account_id: 'cash' });
  const batch = await planChanges(env, cloudOfLee(), 'u-lee', [back]);
  expect(batch.group!.shown[0].after).not.toHaveProperty('account');
  expect(batch.group!.notes.join()).toMatch(/counts 0\.00 MYR for this on Cash/);
  const before = balances(phone);
  await assistant(back);
  await settle();
  expect(balances(phone)).toEqual(before);
  expect((await details()).balances).toEqual([]);
});

it('says so when a payment moves the account the other way', async () => {
  const [phone] = phones;
  openPhone('u-sam', 'sam-phone');
  const all = (amount: number) => ({ amount, account_id: 'card', shares: `{"Sam":${amount}}` });
  await assistant(newBill('one-bali0001', all(100)));
  await assistant(payment('p1-bali0001', { from: 'Sam', to: 'me', amount: 100 }));
  const [bill] = (await details()).bills;
  await assistant(group('group_bills', 'update', bill.id, bill.rev, { amount: 40 }));
  await assistant(newBill('two-bali0001', all(30)));
  await settle();
  const pay = payment('p2-bali0001', { from: 'me', to: 'Sam', amount: 30, account_id: 'cash' });
  const batch = await planChanges(env, cloudOfLee(), 'u-lee', [pay]);
  const { account_moves_by: moves } = batch.group!.shown[0].after!;
  expect(batch.group!.notes.join()).toMatch(/counts \+30\.00 MYR for this on Cash, not -30\.00/);
  const { cash } = balances(phone);
  await assistant(pay);
  await settle();
  expect(balances(phone).cash - cash).toBeCloseTo(Number(moves));
});

it.each(['group', 'u-lee'])('keeps the accounts when the answer of %s is lost', async (host) => {
  const [phone] = phones;
  openPhone('u-sam', 'sam-phone');
  await settle();
  onWrite[host] = 'lose the answer';
  await assistant(
    newBill('dinner-bali0001', { amount: 90, account_id: 'card', shares: '{"me":45,"Sam":45}' }),
  );
  onWrite[host] = 'lose the answer';
  await assistant(
    payment('p1-bali0001', { from: 'Sam', to: 'me', amount: 45, account_id: 'cash' }),
  );
  await settle();
  expect(balances(phone)).toEqual({ cash: 15, bank: -10, card: -99.5 });
});

it('keeps the account of a payment that was made twice, once the other is undone', async () => {
  const [phone] = phones;
  await assistant(
    newBill('hotel-bali0001', { amount: 60, account_id: 'card', shares: '{"Sam":30,"me":30}' }),
    newBill('boat-bali0001', { amount: 100, paid_by: 'Sam', shares: '{"me":100}' }),
  );
  await settle();
  // Lee pays the 70 on balance from cash, and before that has gone up tells the assistant too.
  pointAt(phone);
  const open = openShares(
    albumGroupsRepository.listExpenses(GROUP),
    albumGroupsRepository.listSettlements(GROUP),
  );
  const rows = settleDebt(open, { from: LEE, to: SAM, currency: 'MYR', amount: 70 });
  writeGroup(
    GROUP,
    rows.map((row, index) =>
      paymentRow({ ...row, id: `phone.${index}`, currency: 'MYR', date: DAY }),
    ),
  );
  projectGroup(GROUP, groupEnv(phone), {
    hints: { accounts: new Map(rows.map((_, index) => [`phone.${index}`, 'cash'])) },
  });
  await assistant(
    payment('told-bali0001', { from: 'me', to: 'Sam', amount: 70, account_id: 'bank' }),
  );
  await settle();
  const twice = (await details()).payments.find((item) => item.id.startsWith('phone.'))!;
  await assistant(group('group_payments', 'delete', twice.id, twice.rev));
  await settle();
  expect(balances(phone)).toEqual({ ...MOVED, bank: -80, card: -69.5 });
});

// ---------------------------------------------------------------------------
// Any history: the assistant, Lee's phone and Sam's phone changing one group in
// any order, syncing when they like.

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Raise it, from another first seed in each of several runs at once, after a change to the rules. */
const SEEDS = Number(process.env.GROUP_SEEDS ?? 25);
const FIRST_SEED = Number(process.env.GROUP_FIRST_SEED ?? 1);
it.each(Array.from({ length: SEEDS }, (_, index) => FIRST_SEED + index))(
  'ends the same on every phone after any history (%i)',
  async (seed) => {
    const next = random(seed);
    const pick = <T>(list: readonly T[]) => list[Math.floor(next() * list.length)];
    const [phone] = phones;
    const tablet = openPhone('u-lee', 'lee-tablet');
    const sams = openPhone('u-sam', 'sam-phone');
    const hours = () => Math.round((next() - 0.5) * 60 * 3_600_000);
    if (next() < 0.3) for (const each of phones) each.clock = hours();
    await settle();
    /** Where each bill Lee paid was said to be paid from. */
    const paidFrom = new Map<string, string>();
    /** The account each payment of the assistant's went through. */
    const through = new Map<string, string>();
    const accounts = ['cash', 'bank', 'card'];
    let count = 0;
    const amount = () => Math.floor(next() * 9000 + 300) / 100;
    for (let step = 0; step < 14; step += 1) {
      const id = `n${(count += 1)}-bali0001`;
      const now = await details();
      const roll = next();
      if (roll < 0.12) {
        const meal = pick(['laksa', 'satay', 'cendol']);
        if (paidFrom.has(meal)) continue;
        await assistant(move(meal, pick(['equal', 'me'])));
        paidFrom.set(meal, { laksa: 'cash', satay: 'bank', cendol: 'card' }[meal]!);
      } else if (roll < 0.32) {
        const mine = next() < 0.6;
        const account = pick(accounts);
        await assistant(
          newBill(id, {
            amount: amount(),
            ...(mine ? { account_id: account } : { paid_by: pick(['Sam', 'Mia']) }),
          }),
        );
        if (mine) paidFrom.set(id, account);
      } else if (roll < 0.55 && now.balances.length) {
        const debt = pick(now.balances);
        const mine = debt.from === LEE || debt.to === LEE;
        const account = pick(accounts);
        const paid =
          next() < 0.6 ? debt.amount : Math.max(0.01, Math.floor(debt.amount * 50) / 100);
        const pay = payment(id, {
          from: debt.from,
          to: debt.to,
          amount: paid,
          ...(mine ? { account_id: account } : null),
        });
        // Now and then with every phone caught up, to hold the preview to its word.
        const exact = mine && next() < 0.4;
        if (exact) await settle();
        const before = balances(phone)[account] ?? 0;
        const { shown } = (await planChanges(env, cloudOfLee(), 'u-lee', [pay])).group!;
        await assistant(pay);
        if (exact) {
          await settle();
          // Closing an even group moves money of its own.
          const even = phone.app.all(
            "SELECT 1 FROM album_settlements WHERE id LIKE 'even-%' AND created_at >= (SELECT MAX(created_at) FROM album_settlements WHERE id LIKE ?)",
            `%${id}.%`,
          );
          if (!even.length)
            expect((balances(phone)[account] ?? 0) - before).toBeCloseTo(
              Number(shown[0].after!.account_moves_by ?? 0),
            );
        }
        if (mine) through.set(id, account);
      } else if (roll < 0.63 && now.payments.length) {
        const undone = pick(now.payments);
        await assistant(group('group_payments', 'delete', undone.id, undone.rev));
      } else if (roll < 0.72 && now.bills.length) {
        const bill = pick(now.bills);
        await assistant(
          next() < 0.35
            ? group('group_bills', 'delete', bill.id, bill.rev)
            : group('group_bills', 'update', bill.id, bill.rev, {
                amount: amount(),
                shares: 'equal',
              }),
        );
      } else if (roll < 0.86) {
        // Sam, on their own phone, with whatever it has.
        pointAt(sams);
        const total = amount();
        writeGroup(GROUP, [
          billRow({
            id,
            date: DAY,
            note: id,
            currency: 'MYR',
            category: 'food',
            paidBy: SAM,
            shares: [LEE, SAM].map((memberId) => ({ memberId, amount: total })),
          }),
        ]);
        project(sams);
      } else {
        // Lee settles with someone on the phone, which knows what was paid so far
        // (paid twice at once, the later of the two waits for its account).
        await round(phone);
        const open = openShares(
          albumGroupsRepository.listExpenses(GROUP),
          albumGroupsRepository.listSettlements(GROUP),
        );
        const debt = simplifyDebts(open).find((item) => item.from === LEE);
        if (!debt) continue;
        const rows = settleDebt(open, debt);
        const ids = batchPaymentIds(rows.length);
        writeGroup(
          GROUP,
          rows.map((row, index) =>
            paymentRow({ ...row, id: ids[index], currency: debt.currency, date: DAY }),
          ),
        );
        projectGroup(GROUP, groupEnv(phone), {
          hints: { accounts: new Map(ids.map((settlement) => [settlement, 'cash'])) },
        });
      }
      if (next() < 0.6) await round(pick(phones));
      // A group change can reach a device before the user's own data does.
      else if (next() < 0.4) {
        const first = pick(phones);
        await onClockOf(first, async () => {
          pointAt(first);
          await first.group.syncNow();
          project(first);
        });
      }
    }
    await settle();

    // One set of balances, whoever works it out.
    const told = (await details()).balances.map(({ from, to, amount: owed }) => [from, to, owed]);
    for (const each of phones) {
      pointAt(each);
      const open = openShares(
        albumGroupsRepository.listExpenses(GROUP),
        albumGroupsRepository.listSettlements(GROUP),
      );
      const debts = albumGroupsRepository.simplifiesDebts(GROUP)
        ? simplifyDebts(open)
        : pairwiseDebts(open);
      expect(debts.map(({ from, to, amount: owed }) => [from, to, owed])).toEqual(told);
      expect(project(each)).toBe(false);
    }
    // Both of Lee's phones show the same money in the same places.
    expect(balances(tablet)).toEqual(balances(phone));
    for (const [bill, account] of paidFrom) {
      const row = entry(phone, bill);
      if (row) expect([bill, row.account_id]).toEqual([bill, account]);
    }
    // Each payment is still on the account it was said to go through.
    for (const split of live(phone, 'transaction_splits')) {
      const act = String(split.settlement_id ?? '')
        .split('.')[0]
        .replace(/^rec-/, '');
      const said = through.get(act);
      if (said) expect([act, split.payback_account_id]).toEqual([act, said]);
    }
  },
);

// What syncs once did to money already paid back (#1082, #1102): moved it to
// another account, deleted it, or converted it again at a later day's rate.
it.each(Array.from({ length: Math.ceil(SEEDS / 2) }, (_, index) => FIRST_SEED + index))(
  'never moves or reprices money of bills an assistant did not change (%i)',
  async (seed) => {
    const next = random(seed * 7919);
    const pick = <T>(list: readonly T[]) => list[Math.floor(next() * list.length)];
    const [phone] = phones;
    const tablet = openPhone('u-lee', 'lee-tablet');
    const hours = (count: number) => Math.round((next() - 0.5) * 2 * count * 3_600_000);
    if (next() < 0.5) [phone.clock, tablet.clock] = [hours(30), hours(30)];
    openPhone('u-sam', 'sam-phone');
    /** Every entry of a group's bill or payment on a phone: where its money is, and how much. */
    const settled = (mine: Phone) =>
      new Map(
        live(mine, 'transactions')
          .filter((row) => row.account_id ?? row.from_account_id)
          .map((row) => [
            String(row.id),
            [
              row.account_id,
              row.from_account_id,
              row.to_account_id,
              // A bill gets smaller as it is paid back; what its payments came to never changes.
              ...(/:[tx]:/.test(String(row.id))
                ? [row.amount, row.to_amount, row.account_amount]
                : []),
            ],
          ]),
      );
    for (let step = 0; step < 9; step += 1) {
      await settle();
      const before = settled(phone);
      yen = 30 + Math.floor(next() * 20);
      const now = await details();
      const changed = new Set<string>();
      const id = `s${step}-bali0001`;
      const roll = next();
      if (roll < 0.45 || !now.balances.length) {
        const foreign = next() < 0.5;
        const total = foreign ? 1000 + Math.floor(next() * 5000) : 30 + Math.floor(next() * 200);
        const account = foreign ? pick(['yen', 'card']) : pick(['cash', 'bank', 'card']);
        await assistant(
          newBill(id, {
            amount: total,
            ...(foreign ? { currency: 'JPY' } : null),
            ...(next() < 0.65
              ? {
                  account_id: account,
                  ...(foreign ? { fx_rate: 1 / yen } : null),
                }
              : { paid_by: pick(['Sam', 'Mia']) }),
          }),
        );
      } else if (roll < 0.85) {
        const debt = pick(now.balances);
        const mine = debt.from === LEE || debt.to === LEE;
        await assistant(
          payment(id, {
            from: debt.from,
            to: debt.to,
            currency: debt.currency,
            amount: next() < 0.5 ? debt.amount : Math.ceil(debt.amount * 50) / 100,
            ...(mine ? { account_id: pick(['cash', 'bank', 'card', 'yen']) } : null),
          }),
        );
      } else if (now.bills.length) {
        const bill = pick(now.bills);
        changed.add(bill.id);
        await assistant(
          group('group_bills', 'update', bill.id, bill.rev, {
            // Raised or lowered, never the same.
            amount: Math.round(bill.amount) + (bill.amount > 20 ? pick([-9.5, 14.5]) : 14.5),
            shares: 'equal',
          }),
        );
      }
      await settle();
      const after = settled(phone);
      for (const [entryId, was] of before)
        if (!changed.has(entryId.replace(/:[tx]:.*$/, '')))
          expect([entryId, after.get(entryId)]).toEqual([entryId, was]);
      expect(balances(tablet)).toEqual(balances(phone));
    }
  },
);
