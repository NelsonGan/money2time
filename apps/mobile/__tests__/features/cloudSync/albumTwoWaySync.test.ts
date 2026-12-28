import { DatabaseSync } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

import {
  evenPayments,
  openShares,
  paidFrom,
  recordPaymentRows,
  settleDebt,
  simplifyDebts,
} from '~/features/albums/lib/groupDebts';
import {
  albumCategoryList,
  GroupWriteError,
  MAX_WRITE_ROWS,
  memberRowId,
  planJoin,
} from '~/features/albums/lib/groupPlan';
import { groupRecordings } from '~/features/albums/lib/groupRecordings';
import {
  batchPaymentIds,
  billRow,
  categoryRow,
  deletedBillRow,
  hideOwnSpendingRow,
  paymentRow,
  renameRow,
  undonePaymentsRows,
} from '~/features/albums/lib/groupRows';
import {
  listGroupActivity,
  listGroupBills,
  listGroupSettlements,
  myGroupsCurrencies,
  notifyAlbumGroups,
} from '~/features/albums/services/albumGroupStore';
import { followProfileName, writeGroup } from '~/features/albums/services/albumGroupWrites';
import { deleteGroupRowsLocally } from '~/features/cloudSync/services/ledgerChannels';
import { saveSharedLedger } from '~/features/cloudSync/services/sharedLedgerStore';
import { enableCapture, SyncEngine } from '~/features/cloudSync/services/syncEngine';
import { getDb, getSQLite } from '~/lib/db/client';
import privateSpendingMigration from '~/lib/db/migrations/122_album_member_private_spending';

import { openAppDatabase } from '../../helpers/appDatabase';

// A shared album synced both ways: two phones, each with the app's real
// database, its real sync engine and its real writer for the group, on one
// (fake) cloud database. A change is made on the phone, works offline, goes
// up with its activity entry, and comes down on the other phone; two phones
// changing one bill both log it, and the later push stands, as with any
// synced row.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
// The real Drizzle, where other tests use a stub (jest.config.js): the group's
// store runs its queries here.
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('expo-file-system', () => ({
  Paths: { document: {} },
  File: class {
    get exists() {
      return false;
    }
    get parentDirectory() {
      return { exists: true, create: () => undefined };
    }
    delete() {}
  },
  Directory: class {},
}));
jest.mock('~/services/userAssets', () => ({
  assetRelativePathFromRef: (value: string) => value,
  invalidateCustomUriCache: jest.fn(),
  getAlbumCoverUri: () => null,
}));
jest.mock('~/services/userAssetGc', () => ({ collectReferencedAssetPaths: () => new Set() }));
jest.mock('~/features/cloudSync/services/cloudSyncApi', () => ({
  CloudSyncApiError: class extends Error {
    constructor(readonly code: string) {
      super(code);
    }
  },
  existingMedia: jest.fn(async () => new Set()),
  uploadMedia: jest.fn(async () => undefined),
  downloadMedia: jest.fn(async () => undefined),
}));
jest.mock('~/features/cloudSync/services/sharedLedgerSync', () => ({ sharedLedgerSync: {} }));

const NOW = '2026-11-15T00:00:00.000Z';
const GROUP = 'trip';
const SHARE = 'trip-share';
const A = memberRowId(GROUP, 'u-a');
const B = memberRowId(GROUP, 'u-b');

interface Phone {
  name: string;
  userId: string;
  app: DatabaseSync;
  db: SQLiteDatabase;
  orm: ReturnType<typeof openAppDatabase>['orm'];
  engine: SyncEngine;
  /** The cloud's version this phone last pulled. */
  pulled: number;
  /** Row writes this phone sent to the cloud. */
  pushedRows: number;
}

let cloud: DatabaseSync;
let cloudVersion: number;
let phones: Record<'a' | 'b', Phone>;

/** Works on `phone` from now on: its database, and its account in the album. */
function on(phone: Phone): Phone {
  (getSQLite as jest.Mock).mockReturnValue(phone.db);
  (getDb as jest.Mock).mockReturnValue(phone.orm);
  // Also clears the store's in-memory list, which the other phone filled.
  saveSharedLedger({
    ledgerId: GROUP,
    shareId: SHARE,
    role: phone.userId === 'u-a' ? 'owner' : 'member',
    name: 'Bali',
    ownerName: 'Ann',
    memberCount: 2,
    active: true,
    userId: phone.userId,
    ownerUserId: 'u-a',
    kind: 'album',
  });
  return phone;
}

function makePhone(name: string, userId: string): Phone {
  const { connection: app, db, orm } = openAppDatabase();
  const phone: Phone = {
    name,
    userId,
    app,
    db,
    orm,
    engine: null as unknown as SyncEngine,
    pulled: 0,
    pushedRows: 0,
  };
  app.exec(
    `INSERT INTO settings (id, app_user_id, created_at, updated_at) VALUES ('primary', 'rc-${name}', '${NOW}', '${NOW}');
     INSERT OR IGNORE INTO ledgers (id, sort_order, created_at, updated_at) VALUES ('default', 0, '${NOW}', '${NOW}');
     INSERT INTO sync_state VALUES ('attached:${SHARE}', '1');
     INSERT INTO sync_state VALUES ('detached:${SHARE}', '1');`,
  );
  on(phone);
  enableCapture();
  const replica = {
    all: async (sql: string, args: (string | number | null)[] = []) =>
      cloud.prepare(sql).all(...args),
    run: async (sql: string, args: (string | number | null)[] = []) => {
      phone.pushedRows += 1;
      return cloud.prepare(sql).run(...args);
    },
    exec: async (sql: string) => void cloud.exec(sql),
    transaction: async (fn: () => Promise<void>) => {
      cloud.exec('BEGIN');
      try {
        await fn();
        cloud.exec('COMMIT');
      } catch (error) {
        cloud.exec('ROLLBACK');
        throw error;
      }
    },
    pull: async () => {
      const changed = phone.pulled !== cloudVersion;
      phone.pulled = cloudVersion;
      return changed;
    },
    push: async () => {
      cloudVersion += 1;
      phone.pulled = cloudVersion;
    },
    stats: async () => ({ cdcOperations: phone.pushedRows ? 1 : 0, mainWalSize: 0 }),
    checkpoint: async () => undefined,
  };
  phone.engine = new SyncEngine({
    userId,
    channel: SHARE,
    ledgerId: GROUP,
    url: 'local-test',
    getTursoToken: async () => 'local-test',
    getSessionToken: async () => 'local-test',
    mediaPath: `/v1/ledgers/${SHARE}/media`,
    deviceName: name,
  });
  Object.assign(phone.engine, { replica });
  return phone;
}

/** Someone joining, as the Worker writes it: straight into the cloud copy. */
function joinInCloud(userId: string, name: string) {
  const members = cloud
    .prepare("SELECT row_id, data FROM sync_rows WHERE table_name = 'album_members'")
    .all()
    .map((row) => ({
      table: 'album_members',
      id: String(row.row_id),
      data: JSON.parse(String(row.data)),
    }));
  const plan = planJoin(
    { members, rows: new Map() },
    { groupId: GROUP, userId, now: NOW, newId: () => `${userId}-${Math.random()}` },
    name,
  );
  for (const write of plan.writes) {
    cloud
      .prepare('INSERT OR REPLACE INTO sync_rows VALUES (?, ?, ?, ?, ?, ?)')
      .run(write.table, write.id, JSON.stringify(write.data), `w-${write.id}`, 'worker', 1);
  }
  cloudVersion += 1;
}

async function sync(phone: Phone) {
  on(phone);
  phone.pushedRows = 0;
  const outcome = await phone.engine.syncNow();
  expect(outcome.applyError ?? null).toBeNull();
  return outcome;
}

const rows = (phone: Phone, table: string) =>
  phone.app.prepare(`SELECT * FROM ${table} WHERE ledger_id = ? ORDER BY id`).all(GROUP) as Record<
    string,
    unknown
  >[];
const outbox = (phone: Phone) =>
  phone.app.prepare('SELECT table_name FROM sync_outbox ORDER BY table_name').all() as {
    table_name: string;
  }[];
const kinds = (phone: Phone) =>
  rows(phone, 'album_activity')
    .map((row) => `${row.kind}:${row.actor_user_id}`)
    .sort();

const dinner = (amounts: { a: number; b: number }, note = 'Dinner') =>
  billRow({
    id: 'dinner',
    date: '2026-11-15',
    note,
    currency: 'MYR',
    category: 'food',
    paidBy: A,
    shares: [
      { memberId: A, amount: amounts.a },
      { memberId: B, amount: amounts.b },
    ],
  });

beforeEach(async () => {
  cloud = new DatabaseSync(':memory:');
  cloud.exec(
    'CREATE TABLE sync_rows (table_name TEXT, row_id TEXT, data TEXT, rev TEXT, origin TEXT, updated_at INTEGER, PRIMARY KEY(table_name,row_id)); CREATE TABLE sync_info (key TEXT PRIMARY KEY, value TEXT);',
  );
  cloudVersion = 0;
  phones = { a: makePhone('a', 'u-a'), b: makePhone('b', 'u-b') };
  joinInCloud('u-a', 'Ann');
  joinInCloud('u-b', 'Ben');
  await sync(phones.a);
  await sync(phones.b);
});

afterEach(() => {
  phones.a.app.close();
  phones.b.app.close();
  cloud.close();
});

it('brings both people down to both phones', () => {
  expect(rows(phones.a, 'album_members').map((row) => row.name)).toEqual(['Ann', 'Ben']);
  expect(rows(phones.b, 'album_members').map((row) => row.name)).toEqual(['Ann', 'Ben']);
  // Pulled rows are never sent back up.
  expect(outbox(phones.a)).toEqual([]);
  expect(outbox(phones.b)).toEqual([]);
});

it('saves a change offline, stamped and logged, and sends only that when back online', async () => {
  on(phones.a);
  writeGroup(GROUP, [dinner({ a: 30, b: 30 })]);
  // Saved on the phone at once, with nothing sent yet.
  const [bill] = rows(phones.a, 'album_expenses');
  expect(bill).toMatchObject({ amount: 60, created_by: 'u-a', paid_by: A });
  expect(kinds(phones.a)).toEqual(['bill_added:u-a', 'member_joined:u-a', 'member_joined:u-b']);
  expect(outbox(phones.a).map((row) => row.table_name)).toEqual([
    'album_activity',
    'album_expenses',
  ]);

  const outcome = await sync(phones.a);
  expect(outcome.pushed).toBe(true);
  // The bill and its log entry: two rows on the wire, nothing else.
  expect(phones.a.pushedRows).toBe(2);
  expect(outbox(phones.a)).toEqual([]);

  await sync(phones.b);
  expect(rows(phones.b, 'album_expenses')[0]).toMatchObject({ amount: 60, created_by: 'u-a' });
  expect(kinds(phones.b)).toEqual(kinds(phones.a));
  expect(outbox(phones.b)).toEqual([]);
});

it('logs both edits when two phones change one bill offline, and keeps the later push', async () => {
  on(phones.a);
  writeGroup(GROUP, [dinner({ a: 30, b: 30 })]);
  await sync(phones.a);
  await sync(phones.b);

  // Both offline: Ann changes the note, Ben the amounts.
  on(phones.a);
  writeGroup(GROUP, [dinner({ a: 30, b: 30 }, 'Dinner at Locavore')]);
  on(phones.b);
  writeGroup(GROUP, [dinner({ a: 40, b: 40 })]);

  await sync(phones.a);
  await sync(phones.b);
  await sync(phones.a);

  // Ben pushed last: his bill stands on both phones.
  for (const phone of [phones.a, phones.b]) {
    expect(rows(phone, 'album_expenses')[0]).toMatchObject({
      amount: 80,
      note: 'Dinner',
      created_by: 'u-b',
    });
  }
  // Every change is in the log, on both phones, with the same entries.
  expect(kinds(phones.a)).toEqual([
    'bill_added:u-a',
    'bill_edited:u-a',
    'bill_edited:u-b',
    'member_joined:u-a',
    'member_joined:u-b',
  ]);
  expect(rows(phones.b, 'album_activity').map((row) => row.id)).toEqual(
    rows(phones.a, 'album_activity').map((row) => row.id),
  );
});

it('syncs payments, a delete and a rename both ways', async () => {
  on(phones.a);
  writeGroup(GROUP, [dinner({ a: 30, b: 30 })]);
  await sync(phones.a);
  await sync(phones.b);

  on(phones.b);
  writeGroup(GROUP, [
    paymentRow({
      id: 'pay-1',
      expenseId: 'dinner',
      from: B,
      to: A,
      amount: 30,
      currency: 'MYR',
      date: '2026-11-15',
    }),
  ]);
  writeGroup(GROUP, [renameRow(B, 'Benny')]);
  await sync(phones.b);
  await sync(phones.a);
  expect(rows(phones.a, 'album_settlements')[0]).toMatchObject({
    amount: 30,
    from_member: B,
    created_by: 'u-b',
  });
  expect(rows(phones.a, 'album_members').map((row) => row.name)).toEqual(['Ann', 'Benny']);

  on(phones.a);
  writeGroup(GROUP, [deletedBillRow('dinner')]);
  await sync(phones.a);
  await sync(phones.b);
  expect(rows(phones.b, 'album_expenses')[0].deleted_at).not.toBeNull();
  // Deleting a bill leaves its payments standing.
  expect(rows(phones.b, 'album_settlements')[0].deleted_at).toBeNull();
  expect(kinds(phones.b)).toEqual([
    'bill_added:u-a',
    'bill_deleted:u-a',
    'member_joined:u-a',
    'member_joined:u-b',
    'member_renamed:u-b',
    'payment_recorded:u-b',
  ]);
});

it('refuses a change from someone who is not in the album, and writes nothing', async () => {
  on(phones.a);
  phones.a.app.exec(
    `UPDATE album_members SET user_id = NULL WHERE id = '${A}'; DELETE FROM sync_outbox;`,
  );
  expect(() => writeGroup(GROUP, [dinner({ a: 30, b: 30 })])).toThrow(
    new GroupWriteError('not_member', 403),
  );
  expect(rows(phones.a, 'album_expenses')).toEqual([]);
  expect(outbox(phones.a)).toEqual([]);
});

it("never takes over another album's row through an id it chose, and logs nothing", async () => {
  on(phones.a);
  phones.a.app.exec(
    `INSERT INTO album_expenses (id, ledger_id, date, note, amount, currency, paid_by, shares_json, created_at, updated_at)
     VALUES ('dinner', 'other-album', '2026-11-01', 'Theirs', 5, 'MYR', 'x', '[]', '${NOW}', '${NOW}');
     DELETE FROM sync_outbox;`,
  );
  const logged = kinds(phones.a);
  expect(() => writeGroup(GROUP, [dinner({ a: 30, b: 30 })])).toThrow(
    new GroupWriteError('bad_row'),
  );
  expect(
    phones.a.app.prepare("SELECT ledger_id, note FROM album_expenses WHERE id = 'dinner'").all(),
  ).toEqual([{ ledger_id: 'other-album', note: 'Theirs' }]);
  // The whole change is refused: no log entry for a bill that is not there.
  expect(kinds(phones.a)).toEqual(logged);
  expect(outbox(phones.a)).toEqual([]);
});

it("follows the user's new Settings name where they still go by an automatic one", async () => {
  on(phones.a);
  // Ann never picked a name in the album: her new Settings name reaches it.
  expect(followProfileName(['Ann'], 'Annabel')).toBe(1);
  expect(rows(phones.a, 'album_members').map((row) => row.name)).toEqual(['Annabel', 'Ben']);
  expect(kinds(phones.a)).toContain('member_renamed:u-a');
  // A name she picked there stays; so does one someone else already has.
  expect(followProfileName(['Ann'], 'Ann Lee')).toBe(0);
  expect(followProfileName(['Annabel'], 'Ben')).toBe(0);
  expect(rows(phones.a, 'album_members').map((row) => row.name)).toEqual(['Annabel', 'Ben']);
  // It goes up like any change.
  await sync(phones.a);
  await sync(phones.b);
  expect(rows(phones.b, 'album_members').map((row) => row.name)).toEqual(['Annabel', 'Ben']);
});

it("brings one person's change to the album's categories to the other phone, logged", async () => {
  on(phones.a);
  writeGroup(GROUP, [
    categoryRow(GROUP, { key: 'food', name: 'Meals', icon: null, sortOrder: 0 }),
    categoryRow(GROUP, { key: 'c-tickets01', name: 'Tickets', icon: 'emoji:🎟️', sortOrder: 1 }),
    categoryRow(GROUP, {
      key: 'groceries',
      name: null,
      icon: null,
      sortOrder: 2,
      removed: true,
    }),
  ]);
  writeGroup(GROUP, [
    billRow({
      id: 'show',
      date: '2026-11-15',
      note: 'Show',
      currency: 'MYR',
      category: 'c-tickets01',
      categories: albumCategoryList([{ key: 'c-tickets01', name: 'Tickets', icon: 'emoji:🎟️' }]),
      paidBy: A,
      shares: [
        { memberId: A, amount: 20 },
        { memberId: B, amount: 20 },
      ],
    }),
  ]);
  await sync(phones.a);
  await sync(phones.b);
  const list = albumCategoryList(rows(phones.b, 'album_categories'));
  expect(list.map((category) => [category.key, category.name])).toEqual([
    ['food', 'Meals'],
    ['c-tickets01', 'Tickets'],
    ['transport', null],
    ['housing', null],
    ['bills', null],
    ['healthcare', null],
    ['shopping', null],
    ['experiences', null],
    ['other', null],
  ]);
  expect(rows(phones.b, 'album_expenses')[0]).toMatchObject({
    category_key: 'c-tickets01',
    category_name: 'Tickets',
    category_icon: 'emoji:🎟️',
  });
  expect(kinds(phones.b).filter((kind) => kind.startsWith('category_changed'))).toEqual([
    'category_changed:u-a',
    'category_changed:u-a',
    'category_changed:u-a',
  ]);
});

it('syncs a legacy payment, a bill-backed edit against the net and a complete undo', async () => {
  on(phones.a);
  const date = '2026-11-15';
  writeGroup(GROUP, [
    dinner({ a: 255, b: 255 }),
    billRow({
      id: 'hotel',
      date,
      note: 'Hotel',
      currency: 'MYR',
      category: 'food',
      paidBy: B,
      shares: [
        { memberId: A, amount: 100 },
        { memberId: B, amount: 100 },
      ],
    }),
  ]);
  writeGroup(
    GROUP,
    [15, 6.11].map((amount, i) =>
      paymentRow({
        id: 'old' + i,
        expenseId: 'hotel',
        from: A,
        to: B,
        amount,
        currency: 'MYR',
        date,
      }),
    ),
  );
  await sync(phones.a);
  await sync(phones.b);
  const previous = paymentsOn(phones.b);
  const [old] = groupRecordings(previous);
  expect(old).toMatchObject({ from: A, to: B, amount: 21.11 });
  expect(simplifyDebts(groupOn(phones.b))[0].amount).toBe(176.11);
  const open = groupOn(phones.b, []);
  const edited = recordPaymentRows(open, { ...old, amount: 30 }, previous);
  writeGroup(GROUP, [
    ...undonePaymentsRows(old.settlementIds, previous),
    ...edited.map((item, i) =>
      paymentRow({ ...item, id: 'rec-edited.' + i, date, currency: 'MYR' }),
    ),
  ]);
  await sync(phones.b);
  await sync(phones.a);
  const saved = paymentsOn(phones.a);
  expect(saved.filter((item) => !item.deletedAt)).toMatchObject([
    { expenseId: 'hotel', amount: 30, date },
  ]);
  expect(simplifyDebts(groupOn(phones.a))[0].amount).toBe(185);
  writeGroup(GROUP, undonePaymentsRows(groupRecordings(saved)[0].settlementIds, saved));
  await sync(phones.a);
  await sync(phones.b);
  expect(groupRecordings(paymentsOn(phones.b))).toEqual([]);
  expect(simplifyDebts(groupOn(phones.b))[0].amount).toBe(155);
});

// A big album: a debt across more bills than one change takes, and a big even
// group, each written in parts that sync whole.
/** The group as a phone holds it, read straight from its tables. */
function groupOn(phone: Phone, payments = paymentsOn(phone)) {
  const bills = rows(phone, 'album_expenses').map((r) => ({
    id: String(r.id),
    date: String(r.date),
    amount: Number(r.amount),
    currency: String(r.currency),
    paidBy: String(r.paid_by),
    shares: JSON.parse(String(r.shares_json)),
    deletedAt: (r.deleted_at as string | null) ?? null,
  }));
  return openShares(bills, payments);
}

function paymentsOn(phone: Phone) {
  return rows(phone, 'album_settlements').map((r) => ({
    id: String(r.id),
    groupId: GROUP,
    updatedAt: String(r.updated_at),
    createdBy: r.created_by as string | null,
    expenseId: r.expense_id as string | null,
    fromMember: String(r.from_member),
    toMember: String(r.to_member),
    amount: Number(r.amount),
    currency: String(r.currency),
    date: String(r.date),
    createdAt: String(r.created_at),
    deletedAt: (r.deleted_at as string | null) ?? null,
  }));
}

function addBills(count: number, owes: (n: number) => { paidBy: string; other: string }) {
  for (let start = 0; start < count; start += 500) {
    writeGroup(
      GROUP,
      Array.from({ length: Math.min(500, count - start) }, (_, k) => {
        const n = start + k;
        const { paidBy, other } = owes(n);
        return billRow({
          id: `bill-${n}`,
          date: `2026-${String(1 + (n % 12)).padStart(2, '0')}-${String(1 + (n % 28)).padStart(2, '0')}`,
          note: 'Bill',
          currency: 'MYR',
          category: 'food',
          paidBy,
          shares: [
            { memberId: paidBy, amount: 10 },
            { memberId: other, amount: 10 },
          ],
        });
      }),
    );
  }
}

/** What `settleGroupDebt` does: parts of at most MAX_WRITE_ROWS, until all of it is paid. */
function settleAll(phone: Phone) {
  on(phone);
  const [debt] = simplifyDebts(groupOn(phone));
  let left = Math.round(debt.amount * 100);
  const parts: number[] = [];
  while (left > 0) {
    const open = groupOn(phone);
    const current = simplifyDebts(open).find((d) => d.from === debt.from && d.to === debt.to)!;
    const payments = settleDebt(
      open,
      { ...debt, amount: Math.min(left / 100, current.amount) },
      { maxRows: MAX_WRITE_ROWS },
    );
    const ids = batchPaymentIds(payments.length);
    writeGroup(
      GROUP,
      payments.map((p, i) =>
        paymentRow({
          id: ids[i],
          expenseId: p.expenseId,
          from: p.from,
          to: p.to,
          amount: p.amount,
          currency: 'MYR',
          date: '2026-11-20',
        }),
      ),
    );
    parts.push(payments.length);
    left -= Math.round(paidFrom(payments, debt.from) * 100);
  }
  return { debt, parts };
}

it('a debt across 2500 bills is paid in two acts that reach the other phone settled', async () => {
  on(phones.a);
  addBills(2500, () => ({ paidBy: A, other: B }));
  await sync(phones.a);
  await sync(phones.b);
  expect(groupOn(phones.b)).toHaveLength(2500);
  // One act this big is refused by the planner.
  on(phones.b);
  const open = groupOn(phones.b);
  const [debt] = simplifyDebts(open);
  expect(debt).toMatchObject({ from: B, to: A, amount: 25000 });
  const all = settleDebt(open, debt);
  expect(all).toHaveLength(2500);
  const ids = batchPaymentIds(all.length);
  expect(() =>
    writeGroup(
      GROUP,
      all.map((p, i) =>
        paymentRow({
          id: ids[i],
          expenseId: p.expenseId,
          from: p.from,
          to: p.to,
          amount: p.amount,
          currency: 'MYR',
          date: '2026-11-20',
        }),
      ),
    ),
  ).toThrow(GroupWriteError);
  // In parts, Ben pays it all.
  const { parts } = settleAll(phones.b);
  expect(parts).toEqual([2000, 500]);
  const activity = rows(phones.b, 'album_activity').filter((r) => r.kind === 'payment_recorded');
  expect(activity.map((r) => JSON.parse(String(r.data_json)).amount).sort((x, y) => x - y)).toEqual(
    [5000, 20000],
  );
  await sync(phones.b);
  await sync(phones.a);
  expect(groupOn(phones.a)).toEqual([]);
  expect(simplifyDebts(groupOn(phones.a))).toEqual([]);
});

it('a big even group closes in parts on one phone, and the other sees it closed', async () => {
  on(phones.a);
  // Ann and Ben pay each other's bills in turn: even, with 2400 shares open.
  addBills(2400, (n) => (n % 2 ? { paidBy: A, other: B } : { paidBy: B, other: A }));
  expect(simplifyDebts(groupOn(phones.a))).toEqual([]);
  let acts = 0;
  let last = '';
  for (let part = 0; part < 20; part += 1) {
    const closing = evenPayments(groupOn(phones.a), MAX_WRITE_ROWS);
    if (!closing.length) break;
    const id = `even-${part}`;
    expect(id).not.toBe(last);
    last = id;
    expect(closing.length).toBeLessThanOrEqual(MAX_WRITE_ROWS);
    writeGroup(
      GROUP,
      closing.map((s, i) =>
        paymentRow({
          id: `${id}.${i}`,
          expenseId: s.expenseId,
          from: s.from,
          to: s.to,
          amount: s.amount,
          currency: s.currency,
          date: '2026-11-20',
        }),
      ),
      { reason: 'close_even' },
    );
    acts += 1;
    expect(simplifyDebts(groupOn(phones.a))).toEqual([]);
  }
  expect(acts).toBe(2);
  await sync(phones.a);
  await sync(phones.b);
  expect(groupOn(phones.b)).toEqual([]);
});

describe('own spending kept private', () => {
  const bill = (id: string, paidBy: string, shares: Record<string, number>, currency = 'MYR') =>
    billRow({
      id,
      date: '2026-11-15',
      note: id,
      currency,
      category: 'food',
      paidBy,
      shares: Object.entries(shares).map(([memberId, amount]) => ({ memberId, amount })),
    });
  /** The bills a phone's screens read, and those its Activity names. */
  const seen = (phone: Phone) => {
    on(phone);
    notifyAlbumGroups();
    return {
      bills: listGroupBills(GROUP)
        .map((item) => item.id)
        .sort(),
      log: [...new Set(listGroupActivity(GROUP).flatMap((entry) => entry.expenseId ?? []))].sort(),
    };
  };
  const both = (ids: string[]) => ({ bills: ids, log: ids });
  const hide = (hidden: boolean) => {
    on(phones.a);
    writeGroup(GROUP, [hideOwnSpendingRow(A, hidden)]);
  };
  const exchange = async () => {
    await sync(phones.a);
    await sync(phones.b);
  };
  const all = ['beer', 'dinner', 'shirt', 'treat'];
  const shared = ['beer', 'dinner', 'treat'];

  beforeEach(async () => {
    on(phones.a);
    writeGroup(GROUP, [
      // Ann's alone, in a currency nothing else uses.
      bill('shirt', A, { [A]: 1000 }, 'JPY'),
      bill('dinner', A, { [A]: 30, [B]: 30 }),
      bill('treat', A, { [B]: 12 }),
      // Ben's alone, which he shares.
      bill('beer', B, { [B]: 9 }),
    ]);
    await exchange();
  });

  it('is everyone’s to see until its member hides it, then only theirs', async () => {
    expect(seen(phones.b)).toEqual(both(all));
    expect(myGroupsCurrencies()).toContain('JPY');
    const logged = kinds(phones.a).length;
    hide(true);
    await exchange();
    expect(seen(phones.a)).toEqual(both(all));
    expect(seen(phones.b)).toEqual(both(shared));
    expect(myGroupsCurrencies()).not.toContain('JPY');
    // The choice itself is not in the log.
    expect(kinds(phones.b)).toHaveLength(logged);

    hide(false);
    await exchange();
    expect(seen(phones.b)).toEqual(both(all));
  });

  it('never changes what is owed, also on a bill left to one person after a payment', async () => {
    on(phones.b);
    writeGroup(GROUP, [
      paymentRow({
        id: 'pay-1',
        expenseId: 'dinner',
        from: B,
        to: A,
        amount: 30,
        currency: 'MYR',
        date: '2026-11-15',
      }),
    ]);
    await sync(phones.b);
    await sync(phones.a);
    hide(true);
    // Ben comes off the dinner he had paid his part of: it is owed back to him.
    writeGroup(GROUP, [bill('dinner', A, { [A]: 60 })]);
    await exchange();
    expect(seen(phones.b).bills).toEqual(shared);
    const owed = (phone: Phone) => {
      on(phone);
      notifyAlbumGroups();
      return openShares(listGroupBills(GROUP), listGroupSettlements(GROUP)).map(
        (share) => `${share.from === A ? 'Ann' : 'Ben'} owes ${share.amount} on ${share.expenseId}`,
      );
    };
    expect(owed(phones.a).sort()).toEqual(['Ann owes 30 on dinner', 'Ben owes 12 on treat']);
    expect(owed(phones.b)).toEqual(owed(phones.a));
  });

  it('holds on a phone that updates after the choice was made', async () => {
    hide(true);
    await exchange();
    // As the app before the column left it: pulled, with nowhere to keep it.
    phones.b.app.exec(`
      UPDATE sync_state SET value = '1' WHERE key = 'applying';
      UPDATE album_members SET hide_own_spending = NULL;
      UPDATE sync_state SET value = '0' WHERE key = 'applying';
    `);
    await sync(phones.b);
    expect(seen(phones.b)).toEqual(both(all));
    privateSpendingMigration.up(phones.b.db);
    await sync(phones.b);
    expect(seen(phones.b)).toEqual(both(shared));
    expect(outbox(phones.b)).toEqual([]);
  });

  it('says a shared bill changed as it becomes private, not what it is now', async () => {
    hide(true);
    writeGroup(GROUP, [bill('dinner', A, { [A]: 250 })]);
    await exchange();
    expect(seen(phones.b).bills).toEqual(['beer', 'treat']);
    const edit = listGroupActivity(GROUP).find((entry) => entry.kind === 'bill_edited');
    expect(edit?.bill).toMatchObject({ before: { amount: 60 }, after: null });
    seen(phones.a);
    const own = listGroupActivity(GROUP).find((entry) => entry.kind === 'bill_edited');
    expect(own?.bill).toMatchObject({ before: { amount: 60 }, after: { amount: 250 } });
  });

  it('survives a rename from the member’s own phone that has not heard of the choice', async () => {
    // Chosen elsewhere (the website, another phone of Ann's).
    const stored = () =>
      JSON.parse(
        String(
          cloud
            .prepare("SELECT data FROM sync_rows WHERE table_name = 'album_members' AND row_id = ?")
            .get(A)?.data,
        ),
      ) as Record<string, unknown>;
    cloud
      .prepare("UPDATE sync_rows SET data = ?, rev = 'w-hide' WHERE row_id = ?")
      .run(JSON.stringify({ ...stored(), hide_own_spending: 1 }), A);
    cloudVersion += 1;
    on(phones.a);
    writeGroup(GROUP, [renameRow(A, 'Annie')]);
    await exchange();
    expect(stored()).toMatchObject({ name: 'Annie', hide_own_spending: 1 });
    // Her phone takes the choice too, so its switch says so.
    expect(rows(phones.a, 'album_members').find((row) => row.id === A)).toMatchObject({
      name: 'Annie',
      hide_own_spending: 1,
    });
    expect(outbox(phones.a)).toEqual([]);
    expect(seen(phones.b)).toEqual(both(shared));
  });

  const chosen = () =>
    rows(phones.b, 'album_members').find((row) => row.id === A)?.hide_own_spending;
  const chooseElsewhere = (hidden: number) => {
    const member = cloud.prepare('SELECT data FROM sync_rows WHERE row_id = ?').get(A)!;
    cloud
      .prepare('UPDATE sync_rows SET data = ?, rev = ? WHERE row_id = ?')
      .run(
        JSON.stringify({ ...JSON.parse(String(member.data)), hide_own_spending: hidden }),
        `w-choice-${hidden}`,
        A,
      );
    cloudVersion += 1;
  };

  it('keeps the newest choice when a phone holding an older one sends a rename', async () => {
    // Used once before, so her phone holds "shared" and not an empty column.
    hide(true);
    hide(false);
    await exchange();
    chooseElsewhere(1);
    on(phones.a);
    writeGroup(GROUP, [renameRow(A, 'Annie')]);
    await exchange();
    expect(chosen()).toBe(1);
    expect(seen(phones.b)).toEqual(both(shared));
    expect(rows(phones.b, 'album_members').find((row) => row.id === A)?.name).toBe('Annie');

    // One made on this phone still goes up, also with a rename after it.
    hide(false);
    writeGroup(GROUP, [renameRow(A, 'Ann')]);
    await exchange();
    expect(chosen()).toBe(0);
    chooseElsewhere(1);
    on(phones.a);
    writeGroup(GROUP, [renameRow(A, 'Annie')]);
    await exchange();
    expect(chosen()).toBe(1);
  });

  it('sends a choice to hide that an app from before the marker left waiting', async () => {
    hide(true);
    hide(false);
    await exchange();
    // Offline on that app: nothing marks the choice, and nothing was looked for yet.
    hide(true);
    phones.a.app.exec("DELETE FROM sync_state WHERE key LIKE 'spending_choice%'");
    enableCapture();
    await exchange();
    expect(chosen()).toBe(1);
    expect(seen(phones.b)).toEqual(both(shared));
  });

  it('forgets a choice not sent when the group leaves the phone', () => {
    hide(true);
    const marked = () =>
      phones.a.app.prepare("SELECT key FROM sync_state WHERE key LIKE 'spending_choice:%'").all();
    expect(marked()).toHaveLength(1);
    deleteGroupRowsLocally(GROUP);
    expect(marked()).toEqual([]);
  });
});
