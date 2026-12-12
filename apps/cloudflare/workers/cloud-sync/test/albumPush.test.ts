import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

import {
  albumPushRequests,
  announceAlbumNews,
  type AlbumEventsRead,
  claimAlbumEvents,
  EVENT_MAX_AGE_MS,
  eventIdsOf,
  MAX_EVENTS,
  planAlbumPushes,
  readAlbumEvents,
} from '../src/albumPush.ts';
import type { GroupDb } from '../src/albumGroups.ts';
import { CLOUD_SCHEMA_SQL } from '../src/turso.ts';

// Push notifications for a shared album's new bills and payments: who each
// entry tells and what (the planner), the read against the group's database
// (`sync_rows`, as Turso runs it) and the claim that keeps a send single.

const NOW = Date.parse('2026-12-12T10:00:00.000Z');
const AT = new Date(NOW - 60_000).toISOString();
const NOW_ISO = new Date(NOW).toISOString();

// Ann (the writer), Ben and Cat have accounts; Dan is a name only.
const MEMBERS = [
  { id: 'm-ann', name: 'Ann', user_id: 'user-ann-0001' },
  { id: 'm-ben', name: 'Ben', user_id: 'user-ben-0001' },
  { id: 'm-cat', name: 'Cat', user_id: 'user-cat-0001' },
  { id: 'm-dan', name: 'Dan', user_id: null },
];
const ANN = 'user-ann-0001';
const BEN = 'user-ben-0001';
const CAT = 'user-cat-0001';
const AUDIENCE = [ANN, BEN, CAT];

function bill(id: string, fields: Record<string, unknown> = {}) {
  return {
    id,
    note: 'Dinner',
    amount: 90,
    currency: 'MYR',
    paid_by: 'm-ann',
    shares_json: JSON.stringify([
      { memberId: 'm-ann', amount: 30 },
      { memberId: 'm-ben', amount: 30 },
      { memberId: 'm-cat', amount: 30 },
    ]),
    deleted_at: null,
    ...fields,
  };
}

function entry(id: string, fields: Record<string, unknown> = {}) {
  return {
    id,
    kind: 'bill_added',
    actor_member_id: 'm-ann',
    actor_user_id: ANN,
    expense_id: 'bill-1',
    data_json: '{}',
    created_at: AT,
    ...fields,
  };
}

function read(
  entries: Record<string, unknown>[],
  bills: Record<string, unknown>[] = [bill('bill-1')],
  members = MEMBERS,
  payments: Record<string, unknown>[] = [],
): AlbumEventsRead {
  return {
    events: new Map(entries.map((row) => [String(row.id), row])),
    bills: new Map(bills.map((row) => [String(row.id), row])),
    payments,
    members: members.map((member) => ({
      id: member.id,
      name: member.name,
      userId: member.user_id,
      deletedAt: (member as { deleted_at?: string }).deleted_at ?? null,
    })),
  };
}

const ctx = { actorId: ANN, audience: AUDIENCE, now: NOW };

test('entry ids: well formed, each once, at most MAX_EVENTS', () => {
  assert.deepEqual(eventIdsOf(null), []);
  assert.deepEqual(eventIdsOf('abcdefgh'), []);
  assert.deepEqual(eventIdsOf(['abcdefgh', 'abcdefgh', 'short', 'has space!', 7, 'ABCD-1234']), [
    'abcdefgh',
    'ABCD-1234',
  ]);
  const many = Array.from({ length: MAX_EVENTS + 5 }, (_, i) => `event-${String(i).padStart(4, '0')}`);
  assert.equal(eventIdsOf(many).length, MAX_EVENTS);
});

test('a new bill tells everyone on it but its writer, with their own share', () => {
  const plan = planAlbumPushes(['act-0001'], read([entry('act-0001')]), ctx);
  assert.deepEqual(plan.retry, []);
  assert.deepEqual(
    plan.notices.map((notice) => notice.userId),
    [BEN, CAT],
  );
  assert.deepEqual(plan.notices[0].line, {
    key: 'notifications.group_activity.push.bill_added',
    values: { actor: 'Ann', title: 'Dinner', money: { money: 30, currency: 'MYR' } },
  });
  const untitled = planAlbumPushes(
    ['act-0001'],
    read([entry('act-0001')], [bill('bill-1', { note: '  ' })]),
    ctx,
  );
  assert.deepEqual(untitled.notices[0].line, {
    key: 'notifications.group_activity.push.bill_added_untitled',
    values: { actor: 'Ann', money: { money: 30, currency: 'MYR' } },
  });
});

test('someone else saying you paid a bill tells you what you paid', () => {
  const paidByBen = (note: string) =>
    bill('bill-1', {
      note,
      paid_by: 'm-ben',
      shares_json: JSON.stringify([
        { memberId: 'm-ann', amount: 60 },
        { memberId: 'm-ben', amount: 30 },
      ]),
    });
  const plan = planAlbumPushes(['act-0001'], read([entry('act-0001')], [paidByBen('')]), ctx);
  assert.deepEqual(plan.notices, [
    {
      eventId: 'act-0001',
      userId: BEN,
      line: {
        key: 'notifications.group_activity.push.bill_you_paid_untitled',
        values: { actor: 'Ann', money: { money: 90, currency: 'MYR' } },
      },
    },
  ]);
  const titled = planAlbumPushes(['act-0001'], read([entry('act-0001')], [paidByBen('Hotel')]), ctx);
  assert.deepEqual(titled.notices[0].line, {
    key: 'notifications.group_activity.push.bill_you_paid',
    values: { actor: 'Ann', title: 'Hotel', money: { money: 90, currency: 'MYR' } },
  });
});

test('nobody is told what is not theirs to hear', () => {
  const cases: [string, AlbumEventsRead, typeof ctx?][] = [
    // Written by another account than the one asking.
    ['other writer', read([entry('act-0001', { actor_user_id: BEN })])],
    // The writer's member named in the entry is someone else's.
    ['borrowed member', read([entry('act-0001', { actor_member_id: 'm-ben' })])],
    // Not news: an edit, a deleted bill, an old or future-dated entry.
    ['edit', read([entry('act-0001', { kind: 'bill_edited' })])],
    ['taken back', read([entry('act-0001', { deleted_at: AT })])],
    ['deleted bill', read([entry('act-0001')], [bill('bill-1', { deleted_at: AT })])],
    ['no bill', read([entry('act-0001')], [])],
    [
      'old',
      read([entry('act-0001', { created_at: new Date(NOW - EVENT_MAX_AGE_MS - 1).toISOString() })]),
    ],
    [
      'future',
      read([entry('act-0001', { created_at: new Date(NOW + 2 * 86_400_000).toISOString() })]),
    ],
    ['bad amount', read([entry('act-0001')], [bill('bill-1', { amount: -5 })])],
    // Ben and Cat are not in the share (D1), whatever the album's rows say.
    ['outside the share', read([entry('act-0001')]), { ...ctx, audience: [ANN] }],
  ];
  for (const [name, data, context] of cases) {
    const plan = planAlbumPushes(['act-0001'], data, context ?? ctx);
    assert.deepEqual(plan.notices, [], name);
    assert.deepEqual(plan.retry, [], name);
  }
});

test('a member who left, or two rows for one account, are told once at most', () => {
  const members = [
    ...MEMBERS.map((member) =>
      member.id === 'm-cat' ? { ...member, deleted_at: AT } : member,
    ),
    { id: 'm-ben2', name: 'Benny', user_id: BEN },
  ];
  const twoBens = bill('bill-1', {
    shares_json: JSON.stringify([
      { memberId: 'm-ben', amount: 30 },
      { memberId: 'm-ben2', amount: 30 },
      { memberId: 'm-cat', amount: 30 },
    ]),
  });
  const plan = planAlbumPushes(['act-0001'], read([entry('act-0001')], [twoBens], members), ctx);
  assert.deepEqual(
    plan.notices.map((notice) => notice.userId),
    [BEN],
  );
});

test('a payment tells its payer and payee, naming who recorded it; a close-even does not', () => {
  const payment = (from: string, to: string, fields: Record<string, unknown> = {}) =>
    entry('act-0002', {
      kind: 'payment_recorded',
      expense_id: null,
      data_json: JSON.stringify({ from, to, currency: 'MYR', amount: 45, bills: [] }),
      ...fields,
    });
  const money = { money: 45, currency: 'MYR' };
  const lines = (from: string, to: string) =>
    planAlbumPushes(['act-0002'], read([payment(from, to)], []), ctx).notices.map((notice) => [
      notice.userId,
      notice.line,
    ]);
  // Ann paid Ben: Ben hears it from her.
  assert.deepEqual(lines('m-ann', 'm-ben'), [
    [BEN, { key: 'notifications.group_activity.push.paid_you', values: { actor: 'Ann', money } }],
  ]);
  // Ann got Ben's payment: Ben hears she recorded it.
  assert.deepEqual(lines('m-ben', 'm-ann'), [
    [BEN, { key: 'notifications.group_activity.push.got_your_payment', values: { actor: 'Ann', money } }],
  ]);
  // Ann recorded Ben paying Cat: both hear it was Ann who said so.
  assert.deepEqual(lines('m-ben', 'm-cat'), [
    [
      CAT,
      {
        key: 'notifications.group_activity.push.says_paid_you',
        values: { actor: 'Ann', from: 'Ben', money },
      },
    ],
    [
      BEN,
      {
        key: 'notifications.group_activity.push.says_you_paid',
        values: { actor: 'Ann', to: 'Cat', money },
      },
    ],
  ]);
  // A payment with someone the album does not list, or no one else, says nothing.
  assert.deepEqual(lines('m-zed', 'm-ben'), []);
  assert.deepEqual(lines('m-ben', 'm-ben'), []);
  const even = payment('m-ben', 'm-cat', {
    data_json: JSON.stringify({ from: 'm-ben', to: 'm-cat', currency: 'MYR', amount: 45, even: true }),
  });
  assert.deepEqual(planAlbumPushes(['act-0002'], read([even], []), ctx).notices, []);
});

/** A payment row as a write keeps it: same writer and `created_at` as its entry. */
function settlement(id: string, from: string, to: string, fields: Record<string, unknown> = {}) {
  return {
    id,
    expense_id: null,
    from_member: from,
    to_member: to,
    amount: 45,
    currency: 'MYR',
    created_by: ANN,
    created_at: AT,
    deleted_at: null,
    ...fields,
  };
}

const paymentEntry = (from: string, to: string, fields: Record<string, unknown> = {}) =>
  entry('act-0002', {
    kind: 'payment_recorded',
    expense_id: null,
    data_json: JSON.stringify({ from, to, currency: 'MYR', amount: 45, bills: [] }),
    ...fields,
  });

test('a payment undone before the phone named it tells nobody', () => {
  const told = (payments: Record<string, unknown>[]) =>
    planAlbumPushes(['act-0002'], read([paymentEntry('m-ann', 'm-ben')], [], MEMBERS, payments), ctx)
      .notices.map((notice) => notice.userId);
  // Undo marks the payment's rows deleted; its entry stays as it was.
  assert.deepEqual(told([settlement('pay-1', 'm-ann', 'm-ben', { deleted_at: AT })]), []);
  assert.deepEqual(
    told([
      settlement('pay-1', 'm-ann', 'm-ben', { deleted_at: AT }),
      settlement('pay-2', 'm-ann', 'm-ben', { expense_id: 'bill-1', deleted_at: AT }),
    ]),
    [],
  );
  // Still there (or one of its rows is): told as before.
  assert.deepEqual(told([settlement('pay-1', 'm-ann', 'm-ben')]), [BEN]);
  assert.deepEqual(
    told([
      settlement('pay-1', 'm-ann', 'm-ben', { deleted_at: AT }),
      settlement('pay-2', 'm-ann', 'm-ben'),
    ]),
    [BEN],
  );
  // No rows found: the entry is believed, as before.
  assert.deepEqual(told([]), [BEN]);
  // Another write's or another account's undone rows say nothing about this one.
  assert.deepEqual(
    told([settlement('pay-1', 'm-ann', 'm-ben', { deleted_at: AT, created_at: new Date(NOW).toISOString() })]),
    [BEN],
  );
  assert.deepEqual(told([settlement('pay-1', 'm-ann', 'm-ben', { deleted_at: AT, created_by: BEN })]), [BEN]);
  // One write, two currencies between the same two people: each entry is judged by its own rows.
  const currencies = [
    settlement('pay-1', 'm-ann', 'm-ben', { currency: 'JPY', amount: 1000, deleted_at: AT }),
    settlement('pay-2', 'm-ann', 'm-ben'),
  ];
  assert.deepEqual(told(currencies), [BEN]);
  const yen = paymentEntry('m-ann', 'm-ben', {
    data_json: JSON.stringify({ from: 'm-ann', to: 'm-ben', currency: 'JPY', amount: 1000, bills: [] }),
  });
  assert.deepEqual(planAlbumPushes(['act-0002'], read([yen], [], MEMBERS, currencies), ctx).notices, []);
  // One write, two payments: only the undone one is quiet.
  const two = [
    settlement('pay-1', 'm-ann', 'm-ben', { deleted_at: AT }),
    settlement('pay-2', 'm-ann', 'm-cat'),
  ];
  assert.deepEqual(told(two), []);
  assert.deepEqual(
    planAlbumPushes(['act-0002'], read([paymentEntry('m-ann', 'm-cat')], [], MEMBERS, two), ctx).notices.map(
      (notice) => notice.userId,
    ),
    [CAT],
  );
});

test('an entry not in the database yet is named for a retry', () => {
  const plan = planAlbumPushes(['act-0001', 'act-0009'], read([entry('act-0001')]), ctx);
  assert.deepEqual(plan.retry, ['act-0009']);
  assert.equal(plan.notices.length, 2);
});

test('one notification per account: a line per entry, then "+N more"', () => {
  const ids = ['act-0001', 'act-0002', 'act-0003', 'act-0004', 'act-0005', 'act-0006'];
  const bills = ids.map((id, i) => bill(`bill-${i}`, { note: `Bill ${i}` }));
  const entries = ids.map((id, i) => entry(id, { expense_id: `bill-${i}` }));
  const plan = planAlbumPushes(ids, read(entries, bills), ctx);
  const group = { id: 'album-1', name: 'Bali trip' };

  const one = albumPushRequests(
    plan.notices.filter((notice) => notice.eventId === 'act-0001'),
    group,
  );
  assert.equal(one.length, 2);
  assert.deepEqual(one[0], {
    userId: BEN,
    topic: 'groups',
    title: 'Bali trip',
    lines: [plan.notices[0].line],
    data: { url: 'money2time://group/album-1', groupId: 'album-1' },
    threadId: 'group-album-1',
  });

  const two = albumPushRequests(
    plan.notices.filter((notice) => notice.eventId <= 'act-0002' && notice.userId === BEN),
    group,
  );
  assert.deepEqual(
    two[0].lines.map((line) => line.values?.title),
    ['Bill 0', 'Bill 1'],
  );

  const all = albumPushRequests(plan.notices, group);
  assert.deepEqual(
    all.map((request) => request.userId),
    [BEN, CAT],
  );
  assert.equal(all[0].lines.length, 4);
  assert.deepEqual(all[0].lines[3], {
    key: 'notifications.group_activity.push.more',
    values: { count: 3 },
  });
});

function groupDatabase() {
  const db = new DatabaseSync(':memory:');
  for (const sql of CLOUD_SCHEMA_SQL) db.exec(sql);
  let trips = 0;
  const group: GroupDb = {
    async queryAll(statements) {
      trips += 1;
      return statements.map(
        ({ sql, args }) => db.prepare(sql).all(...(args as never[])) as Record<string, unknown>[],
      );
    },
    async transaction() {
      throw new Error('read only');
    },
  };
  const put = (table: string, row: Record<string, unknown>) =>
    db
      .prepare(
        `INSERT INTO sync_rows (table_name, row_id, data, rev, origin, updated_at) VALUES (?, ?, ?, '1', 'test', 0)`,
      )
      .run(table, String(row.id), JSON.stringify(row));
  return { group, put, trips: () => trips };
}

test('the read finds the entries, the members and only their bills, in one round trip', async () => {
  const { group, put, trips } = groupDatabase();
  for (const member of MEMBERS) put('album_members', member);
  put('album_expenses', bill('bill-1'));
  put('album_expenses', bill('bill-other'));
  put('album_activity', entry('act-0001'));
  put('album_activity', entry('act-0002', { expense_id: 'bill-other' }));

  const found = await readAlbumEvents(group, ['act-0001', 'act-0404']);
  assert.equal(trips(), 1);
  assert.deepEqual([...found.events.keys()], ['act-0001']);
  assert.deepEqual([...found.bills.keys()], ['bill-1']);
  assert.deepEqual(
    found.members.map((member) => [member.id, member.userId]),
    MEMBERS.map((member) => [member.id, member.user_id]),
  );
  const plan = planAlbumPushes(['act-0001', 'act-0404'], found, ctx);
  assert.deepEqual(plan.retry, ['act-0404']);
  assert.deepEqual(
    plan.notices.map((notice) => notice.userId),
    [BEN, CAT],
  );
});

test('the read finds the payment rows written with a payment entry, so an undone one tells nobody', async () => {
  const { group, put, trips } = groupDatabase();
  for (const member of MEMBERS) put('album_members', member);
  put('album_activity', paymentEntry('m-ann', 'm-ben'));
  put('album_activity', entry('act-0003', { kind: 'payment_undone', expense_id: null, created_at: NOW_ISO }));
  put('album_settlements', settlement('pay-1', 'm-ann', 'm-ben', { deleted_at: NOW_ISO }));
  put('album_settlements', settlement('pay-other', 'm-ben', 'm-cat', { created_at: NOW_ISO }));

  const found = await readAlbumEvents(group, ['act-0002']);
  assert.equal(trips(), 1);
  assert.deepEqual(
    found.payments.map((row) => row.id),
    ['pay-1'],
  );
  assert.deepEqual(planAlbumPushes(['act-0002'], found, ctx).notices, []);
  // Naming only a bill entry reads no payment rows.
  put('album_activity', entry('act-0001'));
  assert.deepEqual((await readAlbumEvents(group, ['act-0001'])).payments, []);
});

/** D1's prepare/bind/all over node:sqlite. */
function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE album_push_events (
    ledger_id TEXT NOT NULL,
    activity_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (ledger_id, activity_id)
  )`);
  const prepare = (sql: string) => ({
    bind: (...args: unknown[]) => ({
      async all() {
        return { results: db.prepare(sql.replace(/\?\d+/g, '?')).all(...(args as never[])) };
      },
    }),
  });
  return { d1: { prepare } as unknown as D1Database, db };
}

test('each entry is claimed once, whichever request names it first', async () => {
  const { d1: database, db } = d1();
  const first = await claimAlbumEvents(database, 'share-1', ['act-0001', 'act-0002'], NOW);
  assert.deepEqual([...first].sort(), ['act-0001', 'act-0002']);
  const again = await claimAlbumEvents(database, 'share-1', ['act-0002', 'act-0003'], NOW);
  assert.deepEqual([...again], ['act-0003']);
  // Another share's entry of the same id is its own.
  const other = await claimAlbumEvents(database, 'share-2', ['act-0001'], NOW);
  assert.deepEqual([...other], ['act-0001']);
  assert.equal(
    (db.prepare('SELECT COUNT(*) AS n FROM album_push_events').get() as { n: number }).n,
    4,
  );
  assert.deepEqual([...(await claimAlbumEvents(database, 'share-1', [], NOW))], []);
});

test('announcing: sent once whoever names it, and named again when nothing could be claimed', async () => {
  const { group, put } = groupDatabase();
  for (const member of MEMBERS) put('album_members', member);
  put('album_expenses', bill('bill-1'));
  put('album_activity', entry('act-0001'));
  const sent: unknown[][] = [];
  const deps = (claims: D1Database) => ({
    openGroup: async () => group,
    claims,
    notifications: {
      async send(requests: readonly unknown[]) {
        sent.push([...requests]);
        return { accepted: requests.length, sent: requests.length };
      },
    },
    background: async (work: Promise<unknown>) => {
      await work;
    },
    now: NOW,
  });
  const share = { id: 'share-1', ledgerId: 'album-1', name: 'Bali trip' };
  const ids = ['act-0001', 'act-0404'];

  // D1 refused the claim: nothing is sent, and the phone names both again.
  const broken = {
    prepare() {
      throw new Error('D1_ERROR: busy');
    },
  } as unknown as D1Database;
  assert.deepEqual(await announceAlbumNews(share, ids, ctx, deps(broken)), ids);
  assert.equal(sent.length, 0);

  const { d1: claims } = d1();
  assert.deepEqual(await announceAlbumNews(share, ids, ctx, deps(claims)), ['act-0404']);
  assert.equal(sent.length, 1);
  assert.deepEqual(
    (sent[0] as { userId: string; title: string; data: Record<string, string> }[]).map(
      (request) => [request.userId, request.title, request.data.url],
    ),
    [
      [BEN, 'Bali trip', 'money2time://group/album-1'],
      [CAT, 'Bali trip', 'money2time://group/album-1'],
    ],
  );
  // The writer's other phone, or a retry, names it again: nothing more goes.
  assert.deepEqual(await announceAlbumNews(share, ids, ctx, deps(claims)), ['act-0404']);
  assert.equal(sent.length, 1);

  // The album could not be read: everything named comes back.
  const unreadable = { ...deps(claims), openGroup: async () => Promise.reject(new Error('down')) };
  assert.deepEqual(await announceAlbumNews(share, ids, ctx, unreadable), ids);
});
