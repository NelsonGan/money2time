import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { connected, fixture, type Fixture } from './mcpFixture.ts';

// Groups (albums shared with friends) through an assistant: the real Worker,
// with the user's own copy and each group in databases of their own, as on
// Turso. What the phones then make of it is tested with the app itself, in
// apps/mobile/__tests__/cloudflare/mcpGroups.test.ts.

const own = { ledger_id: 'default', recurrence_pattern: 'none', recurrence_interval: 1 };
const DAY = '2026-12-20';

/** Lee, connected, sharing the group Bali with Sam and Mia, with a personal album of three meals. */
async function trip(t: TestContext, mode: 'confirm' | 'full' = 'full') {
  const f = fixture();
  t.after(f.close);
  const group = await f.share('bali-0001', 'Bali', 'lee', ['sam', 'mia']);
  f.seed('albums', 'bali-0001', { ledger_id: 'default', name: 'Bali trip', sort_order: 0 });
  f.seed('albums', 'food', { ledger_id: 'default', name: 'Penang food', sort_order: 1 });
  f.seed('accounts', 'bank', {
    ledger_id: 'default',
    type: 'debit',
    currency: 'MYR',
    name: 'Bank',
  });
  f.seed('accounts', 'yen', { ledger_id: 'default', type: 'debit', currency: 'JPY', name: 'Yen' });
  f.seed('categories', 'cat-food', {
    ledger_id: 'default',
    type: 'expense',
    name: 'Food',
    icon: 'clay/meal',
  });
  f.seed('categories', 'cat-noodles', {
    ledger_id: 'default',
    type: 'expense',
    name: 'Noodles',
    parent_id: 'cat-food',
  });
  const meal = (id: string, amount: number, account_id: string, more = {}) => {
    f.seed('transactions', id, {
      ...own,
      type: 'expense',
      amount,
      currency: 'MYR',
      reporting_currency: 'MYR',
      reporting_amount: amount,
      fx_rate: 1,
      account_id,
      category_id: 'cat-noodles',
      date: DAY,
      note: id,
      details: 'mine: ' + id,
      receipt_uri: `receipts/${id}.jpg`,
      created_at: '2026-12-20T01:00:00.000Z',
      ...more,
    });
    f.seed('album_transactions', 'link-' + id, { album_id: 'food', transaction_id: id });
  };
  meal('laksa', 30, 'cash');
  meal('satay', 10, 'bank', { date: DAY + 'T19:30:00' });
  meal('cendol', 9.5, 'cash');
  const { rpc, call } = await connected(f);
  const { connections } = await (
    await f.post('/v1/mcp', { kind: 'connections', id: '', action: 'view', account: 'lee' })
  ).json();
  const setMode = (to: string) =>
    f.post('/v1/mcp', {
      kind: 'connections',
      id: connections[0].id,
      action: 'set_mode',
      account: 'lee',
      mode: to,
    });
  if (mode === 'full') assert.equal((await setMode('full')).status, 200);
  const write = (...changes: object[]) => call('write_changes', { changes });
  const details = (more = {}) => call('group_details', { group: 'bali-0001', ...more });
  const rowsOf = (db: typeof group, table: string) =>
    (
      db
        .prepare('SELECT row_id,data,rev,origin FROM sync_rows WHERE table_name=? ORDER BY row_id')
        .all(table) as { row_id: string; data: string; rev: string; origin: string }[]
    ).map((row) => ({ ...JSON.parse(row.data), __rev: row.rev, __origin: row.origin }));
  const mine = (table: string, id: string) => rowsOf(f.cloud, table).find((row) => row.id === id);
  const all = (table: string) => rowsOf(group, table);
  const people = Object.fromEntries(
    (await details()).members.map((member: any) => [member.name, member.id]),
  );
  /** Something done by a friend in the app or on the website. */
  const friend = async (user: string, rows: object[], money = false) => {
    const read = await (
      await f.send('/v1/ledgers/share-bali-0001/album', {
        headers: { authorization: 'Bearer session-' + user },
      })
    ).json();
    const response = await f.post(
      '/v1/ledgers/share-bali-0001/album',
      { action: 'write', via: 'web', rows, ...(money ? { moneyBase: read.moneyRev } : {}) },
      'session-' + user,
    );
    assert.equal(response.status, 200, await response.clone().text());
  };
  const dump = () => ({
    group: group.prepare('SELECT * FROM sync_rows ORDER BY table_name,row_id').all(),
    personal: f.cloud.prepare('SELECT * FROM sync_rows ORDER BY table_name,row_id').all(),
  });
  f.notices.length = 0;
  return { f, group, rpc, call, write, details, mine, all, people, friend, dump, setMode };
}

const bill = (values: object, more: object = {}) => ({
  table: 'group_bills',
  op: 'create',
  id: 'bill-' + Math.random().toString(36).slice(2, 10),
  values: { group_id: 'bali-0001', ...values },
  ...more,
});
const dinner = (values: object = {}, id = 'dinner-bali0001') =>
  bill(
    {
      date: DAY,
      note: 'Dinner',
      amount: 90,
      currency: 'MYR',
      category: 'food',
      shares: 'equal',
      account_id: 'cash',
      ...values,
    },
    { id },
  );
const pay = (values: object, id = 'pay-1') => ({
  table: 'group_payments',
  op: 'create',
  id,
  values: { group_id: 'bali-0001', currency: 'MYR', date: DAY, ...values },
});

test('moving three transactions of an album into a group, then deleting the album, in one go', async (t) => {
  const { f, call, write, details, mine, all, people } = await trip(t);
  const { directory } = await call('describe_data');
  assert.deepEqual(
    directory.trips.map((trip: any) => [trip.id, trip.name, trip.group ?? false]),
    [
      ['bali-0001', 'Bali trip', true],
      ['food', 'Penang food', false],
    ],
  );
  const result = await write(
    ...['laksa', 'satay', 'cendol'].map((transaction_id) => ({
      table: 'group_bills',
      op: 'create',
      values: { group_id: 'bali-0001', transaction_id, shares: 'equal' },
    })),
    { table: 'albums', op: 'delete', id: 'food', rev: 'old' },
  );
  assert.equal(result.status, 'applied');

  // The group has the three bills, under the ids they had, by its own category.
  const { bills, balances } = await details();
  assert.deepEqual(
    bills.map((b: any) => [b.id, b.amount, b.date, b.category, b.paid_by_name]).sort(),
    [
      ['cendol', 9.5, DAY, 'food', 'Lee'],
      ['laksa', 30, DAY, 'food', 'Lee'],
      ['satay', 10, DAY, 'food', 'Lee'],
    ],
  );
  // 10, 3.33 and 3.17 (9.50 is 3.17, 3.17 and 3.16, the user first).
  assert.deepEqual(balances.map((b: any) => [b.from_name, b.to_name, b.amount]).sort(), [
    ['Mia', 'Lee', 16.49],
    ['Sam', 'Lee', 16.5],
  ]);
  // The entries are the same ones, on the accounts they were paid from.
  for (const [id, account] of [
    ['laksa', 'cash'],
    ['satay', 'bank'],
    ['cendol', 'cash'],
  ]) {
    const entry = mine('transactions', id);
    assert.equal(entry.account_id, account);
    assert.equal(entry.album_group_id, 'bali-0001');
    assert.equal(entry.album_category, 'food');
    assert.equal(entry.receipt_uri, `receipts/${id}.jpg`);
    assert.equal(entry.details, 'mine: ' + id);
    assert.equal(entry.created_at, '2026-12-20T01:00:00.000Z');
    assert.equal(entry.date, DAY);
    assert.equal(mine('album_transactions', 'link-' + id).album_id, 'bali-0001');
  }
  // What is the user's own never leaves their copy.
  assert.doesNotMatch(JSON.stringify(all('album_expenses')), /cash|bank|receipts|mine: /);
  assert.ok(mine('albums', 'food').deleted_at);
  assert.equal(mine('albums', 'bali-0001').deleted_at, undefined);
  // Everyone's phones are told, the user's own data first, and the friends get one notice.
  assert.equal(f.notices[0], 'lee:personal');
  assert.deepEqual(
    f.notices.slice(1).sort(),
    ['lee', 'mia', 'sam'].map((user) => user + ':share-bali-0001'),
  );
  assert.deepEqual(f.pushes.map((push) => push.userId).sort(), ['mia', 'sam']);
  assert.equal(all('album_activity').filter((row) => row.kind === 'bill_added').length, 3);
  assert.equal(people.Lee, (await details()).you);
});

test('in Confirm mode the whole move is shown before it is saved, and declining it saves nothing', async (t) => {
  const { call, write, dump } = await trip(t, 'confirm');
  const before = dump();
  const move = () =>
    write(
      {
        table: 'group_bills',
        op: 'create',
        values: { group_id: 'bali trip', transaction_id: 'laksa', shares: '{"me":20,"Sam":10}' },
      },
      // Taken out of its album by hand too: moving it does that already.
      { table: 'album_transactions', op: 'delete', id: 'link-laksa', rev: 'old' },
    );
  const pending = await move();
  assert.equal(pending.status, 'pending');
  assert.equal(pending.changes.length, 1);
  assert.deepEqual(pending.changes[0], {
    table: 'group_bills',
    id: 'laksa',
    op: 'create',
    before: null,
    after: {
      group: 'Bali trip',
      date: DAY,
      note: 'laksa',
      amount: 30,
      currency: 'MYR',
      category: 'Food',
      paid_by: 'Lee',
      shares: 'Lee 20.00, Sam 10.00',
      moved_from_transaction: 'laksa',
    },
  });
  assert.match(pending.notes.join(), /keeps its account/);
  await call('confirm_changes', { id: pending.id, decision: 'decline' });
  assert.deepEqual(dump(), before);
  const again = await move();
  assert.equal(
    (await call('confirm_changes', { id: again.id, decision: 'approve' })).status,
    'applied',
  );
});

test('what cannot become a bill of a group is refused, with the reason', async (t) => {
  const { f, write, dump } = await trip(t);
  const laksa = JSON.parse(
    (f.cloud.prepare("SELECT data FROM sync_rows WHERE row_id='laksa'").get() as any).data,
  );
  f.seed('transactions', 'salary', { ...laksa, id: 'salary', type: 'income' });
  f.seed('transactions', 'gone', { ...laksa, id: 'gone', deleted_at: DAY });
  f.seed('transactions', 'phone', { ...laksa, id: 'phone', instalment_rule_id: 'plan' });
  f.seed('transactions', 'fee', { ...laksa, id: 'fee', fee_of_id: 'transfer' });
  f.seed('transactions', 'other', { ...laksa, id: 'other', album_group_id: 'tokyo' });
  f.seed('transactions', 'ended', { ...laksa, id: 'ended', album_category: 'food' });
  f.seed('transactions', 'home', { ...laksa, id: 'home', ledger_id: 'house' });
  f.seed('transactions', 'zero', { ...laksa, id: 'zero', amount: 0 });
  f.seed('transactions', 'split', { ...laksa, id: 'split' });
  f.seed('transaction_splits', 's', { transaction_id: 'split', amount: 5, person_name: 'Ben' });
  f.seed('transactions', 'part', { ...laksa, id: 'part' });
  f.seed('transaction_splits', 'p', {
    transaction_id: 'x-bali0001',
    paid_transaction_id: 'part',
    amount: 5,
  });
  f.seed('transactions', 'items', { ...laksa, id: 'items' });
  f.seed('receipt_splits', 'r', { transaction_id: 'items' });
  f.seed('transactions', 'odd', { ...laksa, id: 'odd', category_id: null });
  const before = dump();
  const move = (transaction_id: string, more = {}) =>
    write({
      table: 'group_bills',
      op: 'create',
      values: { group_id: 'bali-0001', transaction_id, shares: 'equal', ...more },
    });
  for (const [id, why] of [
    ['nothing', /No transaction has this/],
    ['salary', /Only an expense/],
    ['gone', /No transaction has this/],
    ['phone', /instalment plan/],
    ['fee', /fee of a transfer/],
    ['other', /another group/],
    ['ended', /another group/],
    ['home', /main ledger/],
    ['zero', /above zero/],
    ['split', /already split/],
    ['part', /already split/],
    ['items', /already split/],
    ['odd', /Choose a category of the group: food \(Food\), groceries/],
  ] as const)
    await assert.rejects(move(id), why, id);
  await assert.rejects(move('laksa', { amount: 40 }), /amount comes from the transaction/);
  await assert.rejects(move('laksa', { account_id: 'bank' }), /account_id comes from/);
  await assert.rejects(move('laksa', { paid_by: 'Sam' }), /they are its payer/);
  await assert.rejects(move('laksa', { shares: undefined }), /how the bill is split/);
  await assert.rejects(
    move('laksa', { shares: '{"Sam":10}' }),
    /add up to the bill: they come to 10/,
  );
  await assert.rejects(move('laksa', { shares: '{"Ben":30}' }), /Nobody in this group is "Ben"/);
  await assert.rejects(
    move('laksa', { group_id: 'food' }),
    /in no group "food", only in: "Bali trip"/,
  );
  await assert.rejects(
    write(
      {
        table: 'group_bills',
        op: 'create',
        values: { group_id: 'bali-0001', transaction_id: 'laksa', shares: 'me' },
      },
      { table: 'transactions', op: 'delete', id: 'laksa', rev: 'old' },
    ),
    /only the delete of the album/,
  );
  // The album still holds the others: nothing of the batch goes, for anyone.
  assert.equal(
    (
      await write(
        {
          table: 'group_bills',
          op: 'create',
          values: { group_id: 'bali-0001', transaction_id: 'laksa', shares: 'me' },
        },
        { table: 'albums', op: 'delete', id: 'food', rev: 'old' },
      )
    ).status,
    'conflict',
  );
  assert.deepEqual(dump(), before);
  assert.deepEqual(f.notices, []);
});

test('custom shares cannot silently round a bill or bypass its amount limit', async (t) => {
  const { write, details, dump, f } = await trip(t);
  const before = dump();
  // The shares add up to 10, but rounding each one would charge 9.99.
  const shares = { me: 3.333, Sam: 3.333, Mia: 3.334 };
  await assert.rejects(write(dinner({ amount: undefined, shares })), /two decimals/);
  await assert.rejects(
    write(dinner({ amount: 10, shares: { Sam: 0.004, me: 9.996 } })),
    /two decimals/,
  );
  await assert.rejects(
    write(dinner({ amount: undefined, shares: { me: 1e12, Sam: 1 } })),
    /too large/,
  );
  assert.deepEqual(dump(), before);
  assert.deepEqual(f.notices, []);

  await write(dinner({ amount: undefined, shares: { me: 3.33, Sam: 6.67, Mia: 0 } }));
  const [bill] = (await details()).bills;
  assert.equal(bill.amount, 10);
  const saved = dump();
  await assert.rejects(
    write({
      table: 'group_bills',
      op: 'update',
      id: bill.id,
      rev: bill.rev,
      values: { group_id: 'bali-0001', shares: JSON.stringify(shares) },
    }),
    /two decimals/,
  );
  assert.deepEqual(dump(), saved);
});

test('a new bill the user paid is in the group and on their account at once', async (t) => {
  const { call, write, details, mine, all } = await trip(t);
  assert.equal((await write(dinner())).status, 'applied');
  const [saved] = all('album_expenses');
  assert.equal(saved.created_by, 'lee');
  assert.equal(saved.amount, 90);
  const entry = mine('transactions', 'dinner-bali0001');
  assert.deepEqual(
    [
      entry.account_id,
      entry.amount,
      entry.reporting_amount,
      entry.album_group_id,
      entry.category_id,
    ],
    ['cash', 90, 90, 'bali-0001', 'cat-food'],
  );
  assert.equal(
    mine('album_transactions', 'bali-0001:dinner-bali0001').transaction_id,
    'dinner-bali0001',
  );
  // Sent again after an answer that was lost, it is not there twice.
  await assert.rejects(
    write(dinner()),
    /already in the group. If you sent this before, it was saved/,
  );
  await assert.rejects(write(dinner({ account_id: undefined }, 'x-bali0001')), /Say which account/);
  await assert.rejects(
    write(dinner({ account_id: 'nope' }, 'x-bali0001')),
    /not an account of the main/,
  );
  await assert.rejects(write(dinner({}, 'lunch')), /A transaction has this id/);
  await assert.rejects(write(dinner({ category: 'pets' }, 'x-bali0001')), /Choose a category/);
  await assert.rejects(write(dinner({ date: '2026-02-31' }, 'x-bali0001')), /YYYY-MM-DD/);
  await assert.rejects(write(dinner({ amount: 10.005 }, 'x-bali0001')), /two decimals/);
  await assert.rejects(write(dinner({ amount: -5 }, 'x-bali0001')), /above zero/);
  // Paid by a friend: the user's share of it, on no account until they pay it.
  assert.equal(
    (await write(dinner({ paid_by: 'Sam', account_id: undefined }, 'taxi-bali0001'))).status,
    'applied',
  );
  const share = mine('transactions', 'taxi-bali0001');
  assert.deepEqual([share.amount, share.account_id, share.album_group_id], [30, null, 'bali-0001']);
  await assert.rejects(
    write(dinner({ paid_by: 'Sam' }, 'x-bali0001')),
    /only for a bill the user paid/,
  );
  // Left for the user to pick: nothing is guessed.
  assert.equal((await write(dinner({ account_id: null }, 'open-bali0001'))).status, 'applied');
  assert.deepEqual(
    [
      mine('transactions', 'open-bali0001').amount,
      mine('transactions', 'open-bali0001').account_id,
    ],
    [90, null],
  );
  // The question tools count it in the trip at once.
  const found = await call('find_transactions', { trip: 'Bali trip' });
  assert.deepEqual(found.transactions.map((tx: any) => [tx.id, tx.amount, tx.account]).sort(), [
    ['dinner-bali0001', 90, 'Cash'],
    ['open-bali0001', 90, null],
    ['taxi-bali0001', 30, null],
  ]);
  assert.equal((await details()).matched, 3);
});

test('a bill in another currency needs its rate, and the trip’s own rate stands', async (t) => {
  const { f, write, mine } = await trip(t);
  await assert.rejects(
    write(dinner({ currency: 'JPY', amount: 3000 }, 'sushi-bali0001')),
    /transactions sushi-bali0001: Supply account_amount in MYR/,
  );
  await write(dinner({ currency: 'JPY', amount: 3000, account_amount: 90 }, 'sushi-bali0001'));
  assert.deepEqual(
    [
      mine('transactions', 'sushi-bali0001').account_amount,
      mine('transactions', 'sushi-bali0001').reporting_amount,
    ],
    [90, 90],
  );
  f.seed('albums', 'bali-0001', {
    ledger_id: 'default',
    name: 'Bali trip',
    // 1 MYR = 40 JPY, as the money changer gave.
    fx_rates_json: '{"base":"MYR","rates":{"JPY":40}}',
  });
  const result = await write(
    dinner({ currency: 'JPY', amount: 4000, account_amount: 999, fx_rate: 9 }, 'ramen-bali0001'),
  );
  assert.match(result.notes.join(), /rate the user set for this trip/);
  const ramen = mine('transactions', 'ramen-bali0001');
  assert.deepEqual(
    [ramen.fx_rate, ramen.reporting_amount, ramen.account_amount],
    [0.025, 100, 100],
  );
  // From a yen account, what left it is yen.
  await write(dinner({ currency: 'JPY', amount: 4000, account_id: 'yen' }, 'udon-bali0001'));
  const udon = mine('transactions', 'udon-bali0001');
  assert.deepEqual([udon.reporting_amount, udon.account_amount ?? null], [100, null]);
});

test('bills can be edited, deleted and restored for everyone, from the revision that was read', async (t) => {
  const { write, details, all, friend, people } = await trip(t);
  await write(dinner());
  const read = async (more = {}) =>
    (await details(more)).bills.find((b: any) => b.id === 'dinner-bali0001');
  const change = (op: string, rev: string, values = {}) =>
    write({
      table: 'group_bills',
      op,
      id: 'dinner-bali0001',
      rev,
      values: { group_id: 'bali-0001', ...values },
    });
  let { rev } = await read();
  await assert.rejects(change('update', rev, { amount: 60 }), /Supply shares with the new amount/);
  await assert.rejects(change('update', rev, { account_id: 'bank' }), /row of transactions/);
  await assert.rejects(change('update', rev), /Supply changed fields/);
  await assert.rejects(change('update', rev, { note: 'Dinner' }), /already is as these changes/);
  await assert.rejects(change('restore', rev), /not deleted/);
  await assert.rejects(change('update', 'old', { note: 'x-bali0001' }), /Stale revision/);
  assert.equal(
    (await change('update', rev, { note: 'Seafood', shares: '{"Sam":25,"Mia":25,"me":10}' }))
      .status,
    'applied',
  );
  const edited = await read();
  assert.deepEqual([edited.note, edited.amount, edited.shares.length], ['Seafood', 60, 3]);
  // Sam changes it on the website meanwhile: the assistant's copy is stale.
  await friend('sam', [
    {
      table: 'album_expenses',
      row: {
        id: 'dinner-bali0001',
        date: DAY,
        note: 'Crab',
        currency: 'MYR',
        category_key: 'food',
        paid_by: people.Lee,
        shares_json: JSON.stringify([{ memberId: people.Sam, amount: 60 }]),
      },
    },
  ]);
  await assert.rejects(change('delete', edited.rev), /Stale revision/);
  ({ rev } = await read());
  const { notes } = await change('delete', rev);
  assert.match(notes.join(), /for everyone/);
  assert.equal(await read(), undefined);
  const deleted = await read({ includeDeleted: true });
  assert.equal(deleted.deleted, true);
  await assert.rejects(change('update', deleted.rev, { note: 'x-bali0001' }), /Restore it first/);
  assert.equal((await change('restore', deleted.rev)).status, 'applied');
  assert.equal((await read()).note, 'Crab');
  assert.deepEqual(
    all('album_activity')
      .map((row) => row.kind)
      .filter((kind) => kind.startsWith('bill_'))
      .sort(),
    ['bill_added', 'bill_deleted', 'bill_edited', 'bill_edited', 'bill_restored'],
  );
});

test('a proposal someone overtakes while it waits saves nothing at all', async (t) => {
  const { f, call, write, details, friend, dump, people } = await trip(t, 'confirm');
  const approve = async (proposal: any, status: string) =>
    assert.equal(
      (await call('confirm_changes', { id: proposal.id, decision: 'approve' })).status,
      status,
    );
  await approve(await write(dinner()), 'applied');
  const settle = pay({ from: 'Sam', to: 'me', amount: 30, account_id: 'bank' });
  // A payment is planned from what is owed: a new bill meanwhile changes that.
  const payment = await write(settle);
  await friend('mia', [
    {
      table: 'album_expenses',
      row: {
        id: 'fruit',
        date: DAY,
        note: 'Fruit',
        currency: 'MYR',
        category_key: 'food',
        paid_by: people.Mia,
        shares_json: JSON.stringify([{ memberId: people.Lee, amount: 5 }]),
      },
    },
  ]);
  let before = dump();
  await approve(payment, 'conflict');
  assert.deepEqual(dump(), before);

  // The phone changed the transaction meanwhile: the group never hears of the move.
  const move = await write(bill({ transaction_id: 'laksa', shares: 'equal' }));
  f.cloud.exec("UPDATE sync_rows SET rev='newer' WHERE row_id='laksa'");
  before = dump();
  f.notices.length = 0;
  await approve(move, 'conflict');
  assert.deepEqual(dump(), before);
  assert.deepEqual(f.notices, []);

  // Someone on it left the group.
  const withSam = await write(dinner({ shares: '{"Sam":90}' }, 'late-bali0001'));
  assert.equal((await f.post('/v1/ledgers/share-bali-0001/leave', {}, 'session-sam')).status, 200);
  before = dump();
  await approve(withSam, 'conflict');
  assert.deepEqual(dump(), before);
  await assert.rejects(
    write(dinner({ shares: '{"Sam":90}' }, 'late-bali0001')),
    /no longer in this group/,
  );
  assert.equal((await details()).members.find((m: any) => m.name === 'Sam').left, true);

  // The user themselves was taken out.
  const last = await write(dinner({}, 'last-bali0001'));
  f.auth.exec("DELETE FROM shared_ledgers WHERE id='share-bali-0001'");
  await approve(last, 'conflict');
});

test('when the user’s own half cannot be saved, the group’s half is taken back', async (t) => {
  const { f, group, write, dump, all, mine, details } = await trip(t);
  await write(dinner());
  const move = (transaction_id: string) => bill({ transaction_id, shares: 'equal' });
  // A phone's push lands in the moment between the two.
  // (The rehearsal before it has no COMMIT, so it does not set this off.)
  f.before.personal = () => {
    f.cloud.exec("UPDATE sync_rows SET rev='pushed' WHERE row_id='laksa'");
  };
  const before = dump();
  f.pushes.length = 0;
  f.notices.length = 0;
  assert.equal((await write(move('laksa'))).status, 'conflict');
  const after = dump();
  // A phone that synced in between has to be told: the bill is there, deleted.
  assert.deepEqual(
    after.group.filter((row: any) => row.row_id !== 'laksa'),
    before.group,
  );
  const left = all('album_expenses').find((row) => row.id === 'laksa');
  assert.ok(left.deleted_at);
  // Nothing of what it was is left for the others to read.
  assert.deepEqual(
    [left.note, left.amount, JSON.parse(left.shares_json)],
    [null, 0, [{ memberId: left.paid_by, amount: 0.01 }]],
  );
  assert.equal((await details({ includeDeleted: true })).matched, 1);
  assert.deepEqual(
    after.personal.map((row: any) => ({ ...row, rev: 0 })),
    before.personal.map((row: any) => ({ ...row, rev: 0 })),
  );
  assert.deepEqual(f.pushes, []);
  assert.ok(f.notices.every((notice) => notice.endsWith(':share-bali-0001')));
  // It can be moved again after that.
  assert.equal((await write(move('laksa'))).status, 'applied');
  assert.equal(mine('transactions', 'laksa').album_group_id, 'bali-0001');
  // Someone built on the group's half in that moment: their change stands, and the answer says to look.
  f.before.personal = () => {
    f.cloud.exec("UPDATE sync_rows SET rev='pushed' WHERE row_id='satay'");
    group.exec(
      "UPDATE sync_rows SET rev='sam',data=json_set(data,'$.note','Satay!') WHERE row_id='satay'",
    );
  };
  assert.equal((await write(move('satay'))).status, 'unknown');
  assert.equal(all('album_expenses').find((row) => row.id === 'satay').note, 'Satay!');
  assert.equal(mine('transactions', 'satay').album_group_id, undefined);
  // Asked for again, the entry joins the bill that is there, and it is not added twice.
  const satay = f.cloud.prepare("SELECT data FROM sync_rows WHERE row_id='satay'").get() as any;
  assert.equal(JSON.parse(satay.data).account_id, 'bank');
  assert.equal((await write(move('satay'))).status, 'applied');
  assert.equal(mine('transactions', 'satay').album_group_id, 'bali-0001');
  assert.equal(all('album_expenses').filter((row) => row.id === 'satay').length, 1);
  assert.equal(
    all('album_activity').filter((row) => row.kind === 'bill_added' && row.expense_id === 'satay')
      .length,
    1,
  );
});

test('payments settle debts along the bills, say where the user’s money went, and can be undone', async (t) => {
  const { write, details, all, mine } = await trip(t);
  await write(
    dinner(),
    dinner({ paid_by: 'Sam', account_id: undefined, amount: 30, note: 'Taxi' }, 'taxi-bali0001'),
  );
  // Sam owes 30 for dinner less 10 for the taxi; Mia owes 30 and 10.
  assert.deepEqual(
    (await details()).balances.map((b: any) => [b.from_name, b.to_name, b.amount]).sort(),
    [
      ['Mia', 'Lee', 40],
      ['Sam', 'Lee', 10],
    ],
  );
  await assert.rejects(write(pay({ from: 'me', to: 'Sam', amount: 5 })), /Say which account/);
  await assert.rejects(write(pay({ from: 'Sam', to: 'Sam', amount: 5 })), /between two people/);
  await assert.rejects(
    write(pay({ from: 'Mia', to: 'Sam', amount: 5, account_id: 'cash' })),
    /only for a payment the user made or got/,
  );
  assert.equal(
    (await write(pay({ from: 'Mia', to: 'me', amount: 40, account_id: 'bank' }))).status,
    'applied',
  );
  assert.deepEqual(
    (await details()).balances.map((b: any) => [b.from_name, b.amount]),
    [['Sam', 10]],
  );
  // For the phone: which account it reached, on the user's own entry of the bill.
  const hint = mine('transaction_splits', 'dinner-bali0001:pay-1-bali0001.0');
  assert.deepEqual(
    [hint.payback_account_id, hint.settlement_id, hint.transaction_id, hint.is_self],
    ['bank', 'pay-1-bali0001.0', 'dinner-bali0001', 0],
  );
  await assert.rejects(
    write(pay({ from: 'Mia', to: 'me', amount: 40 })),
    /already in the group. If you sent this before, it was saved/,
  );
  // The last debt settled, the group is even and nothing stays open on its bills.
  await write(pay({ from: 'Sam', to: 'me', amount: 10 }, 'pay-2'));
  const even = await details();
  assert.deepEqual(even.balances, []);
  assert.equal(even.payments.length, 2);
  const payment = even.payments.find((p: any) => p.from_name === 'Mia');
  assert.deepEqual([payment.amount, payment.to_name], [40, 'Lee']);
  await assert.rejects(
    write({
      table: 'group_payments',
      op: 'delete',
      id: payment.id,
      values: { group_id: 'bali-0001' },
    }),
    /supply its rev/,
  );
  const undo = {
    table: 'group_payments',
    op: 'delete',
    id: payment.id,
    rev: payment.rev,
    values: { group_id: 'bali-0001' },
  };
  assert.equal((await write(undo)).status, 'applied');
  assert.deepEqual(
    (await details()).balances.map((b: any) => [b.from_name, b.amount]),
    [['Mia', 40]],
  );
  await assert.rejects(write(undo), /No such payment/);
  assert.ok(all('album_activity').some((row) => row.kind === 'payment_undone'));
  // More than is owed is cash all the same, and said so.
  const over = await write(pay({ from: 'Mia', to: 'me', amount: 50, account_id: 'bank' }, 'pay-3'));
  assert.match(over.notes.join(), /10\.00 of this payment is past what is owed/);
  assert.deepEqual(
    (await details()).balances.map((b: any) => [b.from_name, b.to_name, b.amount]),
    [['Lee', 'Mia', 10]],
  );
});

test('a payment can be put right in one batch: deleted and recorded again', async (t) => {
  const { write, details } = await trip(t);
  await write(dinner());
  await write(pay({ from: 'Sam', to: 'me', amount: 30, account_id: 'cash' }));
  const [wrong] = (await details()).payments;
  await write(
    {
      table: 'group_payments',
      op: 'delete',
      id: wrong.id,
      rev: wrong.rev,
      values: { group_id: 'bali-0001' },
    },
    pay({ from: 'Sam', to: 'me', amount: 20, account_id: 'cash' }, 'pay-right'),
  );
  const { payments, balances } = await details();
  assert.deepEqual(
    payments.map((p: any) => p.amount),
    [20],
  );
  assert.deepEqual(balances.map((b: any) => [b.from_name, b.amount]).sort(), [
    ['Mia', 30],
    ['Sam', 10],
  ]);
});

test('categories and settings of a group', async (t) => {
  const { f, write, details, all } = await trip(t);
  const values = (more: object) => ({ group_id: 'bali-0001', ...more });
  await write({
    table: 'group_categories',
    op: 'create',
    id: 'diving1',
    values: values({ name: 'Diving', icon: '🤿' }),
  });
  const added = (await details()).categories.at(-1);
  assert.deepEqual(added, { id: 'c-diving1', name: 'Diving', icon: 'emoji:🤿' });
  await write(dinner({ category: 'Diving' }));
  assert.equal(all('album_expenses')[0].category_name, 'Diving');
  await assert.rejects(
    write({
      table: 'group_categories',
      op: 'create',
      id: 'food22',
      values: values({ name: 'food' }),
    }),
    /has a category with that name/,
  );
  await assert.rejects(
    write({
      table: 'group_categories',
      op: 'update',
      id: 'food',
      values: values({ icon: 'custom:category-icons/x.png' }),
    }),
    /able to draw it/,
  );
  await write({
    table: 'group_categories',
    op: 'update',
    id: 'food',
    values: values({ name: 'Makan' }),
  });
  await write({ table: 'group_categories', op: 'delete', id: 'c-diving1', values: values({}) });
  const after = await details();
  assert.deepEqual(after.categories[0], { id: 'food', name: 'Makan', icon: 'meal' });
  assert.equal(after.bills[0].category, 'other');
  await assert.rejects(
    write({ table: 'group_categories', op: 'delete', id: 'other', values: values({}) }),
    /Other category always stays/,
  );
  const settings = (more: object) =>
    write({ table: 'group_settings', op: 'update', id: 'bali-0001', values: values(more) });
  assert.equal(after.group.simplify_debts, true);
  await settings({ simplify_debts: 0, my_name: 'Lee K', hide_own_spending: 1 });
  const changed = await details();
  assert.equal(changed.group.simplify_debts, false);
  assert.equal(changed.members[0].name, 'Lee K');
  await assert.rejects(settings({ my_name: 'sam' }), /already has that name/);
  await assert.rejects(settings({ simplify_debts: 2 }), /1 or 0/);
  // A bill of the user's alone is now theirs to see only.
  await write(dinner({ shares: 'me' }, 'spa-bali0001'));
  const seen = await (
    await f.send('/v1/ledgers/share-bali-0001/album', {
      headers: { authorization: 'Bearer session-sam' },
    })
  ).json();
  assert.ok(!seen.rows.some((row: any) => row.id === 'spa-bali0001'));
  assert.ok((await details()).bills.some((b: any) => b.id === 'spa-bali0001'));
});

test('what a friend keeps to themselves is not told, nor changed', async (t) => {
  const { write, details, friend, people } = await trip(t);
  await friend('mia', [
    { table: 'album_members', row: { id: people.Mia, hide_own_spending: 1 } },
    {
      table: 'album_expenses',
      row: {
        id: 'gift',
        date: DAY,
        note: 'A surprise for Lee',
        currency: 'MYR',
        category_key: 'shopping',
        paid_by: people.Mia,
        shares_json: JSON.stringify([{ memberId: people.Mia, amount: 200 }]),
      },
    },
  ]);
  const told = await details({ includeDeleted: true });
  assert.equal(told.matched, 0);
  assert.deepEqual(told.group.total_spent, {});
  assert.doesNotMatch(JSON.stringify(told), /surprise|200/);
  await assert.rejects(
    write({
      table: 'group_bills',
      op: 'delete',
      id: 'gift',
      rev: 'x-bali0001',
      values: { group_id: 'bali-0001' },
    }),
    /No such bill/,
  );
});

test('only groups the user is in can be read or changed', async (t) => {
  const { f, call, write } = await trip(t);
  await f.share('secret-01', 'Secret', 'sam', ['mia']);
  assert.deepEqual(
    (await call('group_details')).groups.map((g: any) => [g.id, g.name, g.started_by_user]),
    [['bali-0001', 'Bali trip', true]],
  );
  for (const group of ['secret-01', 'Secret', 'share-secret-01'])
    await assert.rejects(call('group_details', { group }), /The user is in no group/);
  await assert.rejects(write(bill({ group_id: 'secret-01' })), /The user is in no group/);
  await assert.rejects(write(bill({ group_id: undefined })), /Say which group/);
  await f.share('tokyo-001', 'Tokyo', 'sam', ['lee']);
  await assert.rejects(
    write(
      dinner(),
      dinner({ group_id: 'tokyo-001', paid_by: 'Sam', account_id: undefined }, 'y-bali0001'),
    ),
    /Change one group at a time/,
  );
  // The user's phone has not made its album yet, which their own entry goes in.
  await assert.rejects(
    write(dinner({ group_id: 'tokyo-001' })),
    /has not reached the user’s Cloud Sync copy/,
  );
  assert.equal(
    (
      await write(
        dinner({ group_id: 'tokyo-001', paid_by: 'Sam', account_id: undefined }, 'z-bali0001'),
      )
    ).status,
    'applied',
  );
});

test('what an assistant sends by habit is taken, or answered with what to do', async (t) => {
  const { call, write } = await trip(t);
  // Shares as an object, not as its text.
  await write(dinner({ shares: { Sam: 20, me: 10 }, amount: 30 }, 'taxi'));
  const [taxi] = (await call('group_details', { group: 'bali-0001' })).bills;
  assert.deepEqual(
    Object.fromEntries(taxi.shares.map((share: any) => [share.name, share.amount])),
    { Lee: 10, Sam: 20 },
  );
  await assert.rejects(
    write(dinner({ shares: [{ member: 'Sam', amount: 30 }], amount: 30 }, 'list')),
    /shares is "equal", "me", or a JSON object of member to amount/,
  );
  const values = {
    group_id: 'bali-0001',
    from: 'Sam',
    to: 'me',
    amount: 20,
    currency: 'MYR',
    date: '2026-12-22',
  };
  await assert.rejects(
    write({ table: 'group_payments', op: 'create', id: 'pay.fix', values }),
    /up to 47 letters, digits, - and _/,
  );
  await assert.rejects(
    write({ table: 'group_payments', op: 'update', id: 'pay', rev: 'r', values: { amount: 5 } }),
    /To correct one, delete it and record it again/,
  );
  await assert.rejects(
    write({ table: 'group_bills', op: 'delete', id: taxi.id, rev: taxi.rev }),
    /group_id in values/,
  );
});

test('a read-only connection reads groups and changes none', async (t) => {
  const { rpc, setMode, call } = await trip(t, 'confirm');
  assert.equal((await setMode('read')).status, 200);
  assert.equal((await call('group_details', { group: 'Bali trip' })).group.name, 'Bali trip');
  const refused = await rpc('tools/call', {
    name: 'write_changes',
    arguments: { changes: [dinner()] },
  });
  assert.equal(refused.status, 403);
});

test('a personal write cannot reach into a group sideways', async (t) => {
  const { write, dump, f } = await trip(t);
  f.seed('album_transactions', 'mine', { album_id: 'bali-0001', transaction_id: 'lunch' });
  const before = dump();
  await assert.rejects(
    write({
      table: 'album_transactions',
      op: 'create',
      id: 'sneaky',
      values: { album_id: 'bali-0001', transaction_id: 'laksa' },
    }),
    /friends, who would not see this entry. Create a group_bills row/,
  );
  await assert.rejects(
    write({
      table: 'album_transactions',
      op: 'update',
      id: 'link-laksa',
      rev: 'old',
      values: { album_id: 'bali-0001' },
    }),
    /Create a group_bills row/,
  );
  // Deleting the album on a phone leaves the group, or ends it for everyone.
  await assert.rejects(
    write({ table: 'albums', op: 'delete', id: 'bali-0001', rev: 'old' }),
    /end it for everyone/,
  );
  await assert.rejects(
    write({
      table: 'albums',
      op: 'update',
      id: 'bali-0001',
      rev: 'old',
      values: { cover_photo_uri: 'album-covers/a.jpg' },
    }),
    /cover of "Bali trip" is the same for everyone/,
  );
  assert.deepEqual(dump(), before);
  // What is the user's own on that album stays theirs.
  assert.equal(
    (
      await write({
        table: 'albums',
        op: 'update',
        id: 'bali-0001',
        rev: 'old',
        values: { start_date: '2026-12-19' },
      })
    ).status,
    'applied',
  );
});

test('a bill of someone else’s is never written over by a move', async (t) => {
  const { write, friend, people, all, details } = await trip(t);
  const sams = (paid_by: string, amount: number) => ({
    table: 'album_expenses',
    row: {
      id: 'laksa',
      date: DAY,
      note: 'Sam’s',
      currency: 'MYR',
      category_key: 'food',
      paid_by,
      shares_json: JSON.stringify([{ memberId: people.Sam, amount }]),
    },
  });
  await friend('sam', [sams(people.Sam, 60)]);
  await assert.rejects(
    write(bill({ transaction_id: 'laksa', shares: 'me' })),
    /Someone else’s bill/,
  );
  await friend('sam', [sams(people.Lee, 60)]);
  await assert.rejects(
    write(bill({ transaction_id: 'laksa', shares: 'me' })),
    /for another amount/,
  );
  assert.equal(all('album_expenses')[0].amount, 60);
  assert.equal((await details()).matched, 1);
});

test('what changed while a proposal waited is checked again before it is saved', async (t) => {
  const { f, call, write, friend, people, dump, details } = await trip(t, 'confirm');
  const refused = async (proposal: any) => {
    const before = dump();
    assert.equal(
      (await call('confirm_changes', { id: proposal.id, decision: 'approve' })).status,
      'conflict',
    );
    assert.deepEqual(dump(), before);
  };
  // The expense was split with a friend outside the group, who paid it back.
  const move = await write(bill({ transaction_id: 'laksa', shares: 'equal' }));
  f.seed('transaction_splits', 'private', {
    transaction_id: 'laksa',
    amount: 5,
    paid_transaction_id: 'back',
  });
  await refused(move);

  // Mia keeps her own spending to herself from now on.
  await friend('mia', [
    {
      table: 'album_expenses',
      row: {
        id: 'gift',
        date: DAY,
        note: 'Gift',
        currency: 'MYR',
        category_key: 'food',
        paid_by: people.Mia,
        shares_json: JSON.stringify([{ memberId: people.Mia, amount: 20 }]),
      },
    },
  ]);
  const { rev } = (await details()).bills[0];
  const edit = await write({
    table: 'group_bills',
    op: 'update',
    id: 'gift',
    rev,
    values: { group_id: 'bali-0001', shares: 'equal' },
  });
  await friend('mia', [{ table: 'album_members', row: { id: people.Mia, hide_own_spending: 1 } }]);
  await refused(edit);

  // A personal album became a group.
  f.seed('albums', 'empty-01', { ledger_id: 'default', name: 'Empty' });
  const remove = await write({ table: 'albums', op: 'delete', id: 'empty-01', rev: 'old' });
  await f.share('empty-01', 'Empty', 'lee', []);
  await refused(remove);

  // The group was ended, and another started from the same album.
  const add = await write(dinner());
  f.auth.exec("UPDATE shared_ledgers SET ledger_id='ended' WHERE id='share-bali-0001'");
  f.auth.exec("UPDATE shared_ledgers SET ledger_id='bali-0001' WHERE id='share-empty-01'");
  await refused(add);
});

test('ids are safe to repeat, in another group too, and never pass for the app’s own', async (t) => {
  const { write, details } = await trip(t);
  const saved = await write(dinner({}, 'meal'));
  assert.deepEqual(saved.group_ids, ['meal-bali0001']);
  for (const id of ['meal', 'meal-bali0001'])
    await assert.rejects(write(dinner({}, id)), /already in the group/);
  for (const id of ['even-1', 'rec-1'])
    await assert.rejects(write(pay({ from: 'Sam', to: 'me', amount: 1 }, id)), /the app’s own/);
  await write(pay({ from: 'Sam', to: 'me', amount: 5 }, 'x'.repeat(38)));
  assert.equal((await details()).payments.length, 1);
  // Full allow still wants an id on everything but a move into a group.
  await assert.rejects(
    write({
      table: 'transaction_splits',
      op: 'create',
      values: { transaction_id: 'laksa', amount: 5 },
    }),
    /stable unique id/,
  );
});

test('me is always the user, whatever a friend calls themselves', async (t) => {
  const { write, details, friend, people } = await trip(t);
  await friend('sam', [{ table: 'album_members', row: { id: people.Sam, name: 'Me' } }]);
  await write(dinner({ shares: '{"me":90}' }));
  assert.equal((await details()).bills[0].shares[0].member, people.Lee);
});

test('the preview says what a foreign bill charges, and what of a payment moves on no account', async (t) => {
  const { write } = await trip(t, 'confirm');
  const sushi = await write(dinner({ currency: 'JPY', amount: 2000, account_amount: 70 }));
  assert.equal(sushi.changes[0].after.account_amount, 70);
  assert.equal(sushi.changes[0].after.amount_in_MYR, 70);
  const loose = await write(pay({ from: 'me', to: 'Sam', amount: 25, account_id: 'cash' }));
  assert.equal(loose.changes[0].after.account, undefined);
  assert.match(loose.notes.join(), /counts 0\.00 MYR for this on Cash, not -25\.00/);
});

test('ten moves with long details fit in one proposal', async (t) => {
  const { f, write } = await trip(t);
  const laksa = JSON.parse(
    (f.cloud.prepare("SELECT data FROM sync_rows WHERE row_id='laksa'").get() as any).data,
  );
  const ids = Array.from({ length: 10 }, (_, index) => 'long' + index);
  for (const id of ids) f.seed('transactions', id, { ...laksa, id, details: 'x'.repeat(6400) });
  const result = await write(
    ...ids.map((transaction_id) => ({
      table: 'group_bills',
      op: 'create',
      values: { group_id: 'bali-0001', transaction_id, shares: 'me' },
    })),
  );
  assert.equal(result.status, 'applied');
});

test('a renamed category of the app’s own is there again when the change is taken back', async (t) => {
  const { f, write, details } = await trip(t);
  const categories = (await details()).categories;
  f.seed('albums', 'empty', { ledger_id: 'default', name: 'Empty' });
  f.before.personal = () => f.cloud.exec("UPDATE sync_rows SET rev='pushed' WHERE row_id='empty'");
  const result = await write(
    {
      table: 'group_categories',
      op: 'update',
      id: 'food',
      values: { group_id: 'bali-0001', name: 'Makan' },
    },
    { table: 'albums', op: 'delete', id: 'empty', rev: 'old' },
  );
  assert.equal(result.status, 'conflict');
  assert.deepEqual((await details()).categories, categories);
});

test('a bill moved again is not taken back once a friend has paid on it', async (t) => {
  const { f, group, write, people, details } = await trip(t);
  const move = bill({ transaction_id: 'laksa', shares: 'equal' });
  const push = () => f.cloud.exec("UPDATE sync_rows SET rev='x'||rev WHERE row_id='laksa'");
  f.before.personal = push;
  assert.equal((await write(move)).status, 'conflict');
  f.before.personal = () => {
    push();
    group.exec(
      `INSERT INTO sync_rows VALUES('album_settlements','sams','${JSON.stringify({
        id: 'sams',
        ledger_id: 'bali-0001',
        expense_id: 'laksa',
        from_member: people.Sam,
        to_member: people.Lee,
        amount: 10,
        currency: 'MYR',
        date: DAY,
        created_by: 'sam',
        created_at: '2026-12-21T00:00:00.000Z',
      })}','sam','phone',1)`,
    );
  };
  assert.equal((await write(move)).status, 'unknown');
  assert.equal((await details()).matched, 1);
});

test('a bill seen only for a payment on it is not changed once that is undone', async (t) => {
  const { call, write, friend, people, details } = await trip(t, 'confirm');
  const gift = (shares: object[]) => ({
    table: 'album_expenses',
    row: {
      id: 'gift',
      date: DAY,
      note: 'Gift',
      currency: 'MYR',
      category_key: 'food',
      paid_by: people.Mia,
      shares_json: JSON.stringify(shares),
    },
  });
  await friend('mia', [
    { table: 'album_members', row: { id: people.Mia, hide_own_spending: 1 } },
    gift([{ memberId: people.Sam, amount: 10 }]),
  ]);
  const payment = {
    id: 's1',
    expense_id: 'gift',
    from_member: people.Sam,
    to_member: people.Mia,
    amount: 10,
    currency: 'MYR',
    date: DAY,
  };
  await friend('sam', [{ table: 'album_settlements', row: payment }], true);
  await friend('mia', [gift([{ memberId: people.Mia, amount: 20 }])]);
  const { rev } = (await details()).bills[0];
  const remove = await write({
    table: 'group_bills',
    op: 'delete',
    id: 'gift',
    rev,
    values: { group_id: 'bali-0001' },
  });
  await friend('sam', [{ table: 'album_settlements', row: { id: 's1', deleted_at: 'undone' } }]);
  assert.equal((await details()).matched, 0);
  assert.equal(
    (await call('confirm_changes', { id: remove.id, decision: 'approve' })).status,
    'conflict',
  );
});

test('settings take the group as their id, and a cent is split as it is saved', async (t) => {
  const { write, details } = await trip(t);
  await write({
    table: 'group_settings',
    op: 'update',
    id: 'bali-0001',
    values: { simplify_debts: 0 },
  });
  assert.equal((await details()).group.simplify_debts, false);
  await write(dinner({ amount: 0.01 }));
  assert.equal((await details()).bills[0].shares.length, 1);
});

test('a proposal is only for the group as it was when it was shown', async (t) => {
  const { f, call, write, friend, people, details, dump } = await trip(t, 'confirm');
  const approve = async (proposal: any, status: string) =>
    assert.equal(
      (await call('confirm_changes', { id: proposal.id, decision: 'approve' })).status,
      status,
    );
  const refused = async (proposal: any, meanwhile: () => Promise<unknown>) => {
    await meanwhile();
    const before = dump();
    await approve(proposal, 'conflict');
    assert.deepEqual(dump(), before);
  };
  const lees = (rows: object[]) => friend('lee', rows);
  await approve(await write(dinner()), 'applied');
  const bills = async () => (await details()).bills;
  const on = (table: string, op: string, id: string, values: object, rev?: string) =>
    write({ table, op, id, ...(rev ? { rev } : {}), values: { group_id: 'bali-0001', ...values } });

  // A rename that also says what privacy was then, once the user has turned it on.
  await refused(
    await on('group_settings', 'update', 'bali-0001', { my_name: 'Lee K', hide_own_spending: 0 }),
    () => lees([{ table: 'album_members', row: { id: people.Lee, hide_own_spending: 1 } }]),
  );
  // An unpaid bill to delete, which Sam pays on.
  await refused(
    await on('group_bills', 'delete', 'dinner-bali0001', {}, (await bills())[0].rev),
    () =>
      friend(
        'sam',
        [
          {
            table: 'album_settlements',
            row: {
              id: 'sams',
              expense_id: 'dinner-bali0001',
              from_member: people.Sam,
              to_member: people.Lee,
              amount: 30,
              currency: 'MYR',
              date: DAY,
            },
          },
        ],
        true,
      ),
  );
  // A category that is gone, and one a friend made under the same id.
  const category = (key: string, more: object) => ({
    table: 'album_categories',
    row: { id: `ac-bali0001-${key}`, key, ...more },
  });
  await refused(await write(dinner({}, 'lunch2')), () =>
    friend('sam', [category('food', { deleted_at: 'removed' })]),
  );
  await refused(
    await on('group_categories', 'create', 'diving1', { name: 'Diving', icon: '🤿' }),
    () => friend('sam', [category('c-diving1', { name: 'Boats', icon: 'car' })]),
  );
  // The user's own rate for the trip prices the bill, and is not in the group.
  const yen = await write(
    dinner({ currency: 'JPY', amount: 4000, account_amount: 100, category: 'other' }, 'sushi'),
  );
  await refused(yen, async () =>
    f.cloud.exec(
      `UPDATE sync_rows SET rev='rate',data=json_set(data,'$.fx_rates_json','{"base":"MYR","rates":{"JPY":20}}') WHERE table_name='albums' AND row_id='bali-0001'`,
    ),
  );
});

test('a payment goes by itself, and a group’s changes apart from the user’s own records', async (t) => {
  const { write, dump } = await trip(t);
  await write(dinner());
  const before = dump();
  const one = pay({ from: 'Sam', to: 'me', amount: 10 }, 'one');
  await assert.rejects(write(one, pay({ from: 'Mia', to: 'me', amount: 10 }, 'two')), /by itself/);
  await assert.rejects(write(one, dinner({}, 'more')), /by itself/);
  await assert.rejects(
    write(dinner({}, 'more'), {
      table: 'albums',
      op: 'update',
      id: 'bali-0001',
      rev: 'old',
      values: { fx_rates_json: '{"base":"MYR","rates":{"JPY":20}}' },
    }),
    /only the delete of the album/,
  );
  assert.deepEqual(dump(), before);
});

test('undoing two old payments at once is two lines, not a payment nobody made', async (t) => {
  const { friend, people, all } = await trip(t);
  const old = (id: string, from: string, to: string) => ({
    table: 'album_settlements',
    row: {
      id,
      expense_id: null,
      from_member: from,
      to_member: to,
      amount: 10,
      currency: 'MYR',
      date: DAY,
    },
  });
  await friend('sam', [old('p1', people.Sam, people.Lee)], true);
  await new Promise((done) => setTimeout(done, 3));
  await friend('lee', [old('p2', people.Lee, people.Mia)], true);
  await friend(
    'sam',
    ['p1', 'p2'].map((id) => ({ table: 'album_settlements', row: { id, deleted_at: 'undone' } })),
  );
  assert.deepEqual(
    all('album_activity')
      .filter((row) => row.kind === 'payment_undone')
      .map((row) => JSON.parse(row.data_json))
      .map(({ from, to }) => `${from.slice(-3)}>${to.slice(-3)}`)
      .sort(),
    ['lee>mia', 'sam>lee'],
  );
});

test('what a payment moves is approved for the bill as its account was', async (t) => {
  const { f, call, write, dump } = await trip(t, 'confirm');
  const save = async (change: object) =>
    call('confirm_changes', { id: (await write(change)).id, decision: 'approve' });
  await save(dinner({ account_id: null }));
  const waiting = await write(pay({ from: 'Sam', to: 'me', amount: 30, account_id: 'cash' }));
  f.cloud.exec(
    "UPDATE sync_rows SET rev='placed',data=json_set(data,'$.account_id','bank') WHERE row_id='dinner-bali0001'",
  );
  const before = dump();
  assert.equal(
    (await call('confirm_changes', { id: waiting.id, decision: 'approve' })).status,
    'conflict',
  );
  assert.deepEqual(dump(), before);
});

test('a taken back bill is not confused with one whose id starts the same', async (t) => {
  const { f, write, friend, people, details } = await trip(t);
  await friend('sam', [
    {
      table: 'album_expenses',
      row: {
        id: 'laksa:2',
        date: DAY,
        note: 'Second bowl',
        currency: 'MYR',
        category_key: 'food',
        paid_by: people.Sam,
        shares_json: JSON.stringify([{ memberId: people.Sam, amount: 5 }]),
      },
    },
  ]);
  f.before.personal = () => f.cloud.exec("UPDATE sync_rows SET rev='pushed' WHERE row_id='laksa'");
  assert.equal(
    (await write(bill({ transaction_id: 'laksa', shares: 'equal' }))).status,
    'conflict',
  );
  assert.deepEqual(
    (await details()).bills.map((b: any) => b.id),
    ['laksa:2'],
  );
});

test('an album that ended as a group stays ended', async (t) => {
  const { f, call, write } = await trip(t, 'confirm');
  const ended = { ledger_id: 'default', name: 'Old', share_ended_at: '2026-01-01T00:00:00.000Z' };
  f.seed('albums', 'old-trip', ended);
  await assert.rejects(
    write({
      table: 'albums',
      op: 'update',
      id: 'old-trip',
      rev: 'old',
      values: { share_ended_at: null },
    }),
    /Managed field/,
  );
  f.seed('albums', 'soon', { ledger_id: 'default', name: 'Soon' });
  const link = await write({
    table: 'album_transactions',
    op: 'update',
    id: 'link-laksa',
    rev: 'old',
    values: { album_id: 'soon' },
  });
  f.seed('albums', 'soon', { ...ended, name: 'Soon' });
  assert.equal(
    (await call('confirm_changes', { id: link.id, decision: 'approve' })).status,
    'conflict',
  );
});

test('a payment’s preview knows of bills on no account', async (t) => {
  const { write, call } = await trip(t, 'confirm');
  const save = async (...changes: object[]) =>
    call('confirm_changes', { id: (await write(...changes)).id, decision: 'approve' });
  await save(dinner({ account_id: null }));
  const paid = pay({ from: 'Sam', to: 'me', amount: 30, account_id: 'cash' });
  const waiting = await write(paid);
  assert.equal(waiting.changes[0].after.account_moves_by, undefined);
  assert.match(waiting.notes.join(), /counts 0\.00 MYR .* no account yet/);
  // Nothing said of where money they got goes: said so.
  const left = await write(pay({ from: 'Sam', to: 'me', amount: 5, account_id: null }));
  assert.match(left.notes.join(), /paybacks go to by default/);
});

test('a share someone else paid for cannot be put on an account before it is paid', async (t) => {
  const { write, mine } = await trip(t);
  await write(dinner({ paid_by: 'Sam', account_id: undefined }));
  const { __rev } = mine('transactions', 'dinner-bali0001');
  await assert.rejects(
    write({
      table: 'transactions',
      op: 'update',
      id: 'dinner-bali0001',
      rev: __rev,
      values: { account_id: 'cash' },
    }),
    /undone \(account_id/,
  );
});

test('a bill of the user’s alone stays theirs when it is taken back', async (t) => {
  const { f, write } = await trip(t);
  await write({
    table: 'group_settings',
    op: 'update',
    id: 'bali-0001',
    values: { hide_own_spending: 1 },
  });
  f.before.personal = () => f.cloud.exec("UPDATE sync_rows SET rev='pushed' WHERE row_id='laksa'");
  assert.equal((await write(bill({ transaction_id: 'laksa', shares: 'me' }))).status, 'conflict');
  const seen = await (
    await f.send('/v1/ledgers/share-bali-0001/album', {
      headers: { authorization: 'Bearer session-sam' },
    })
  ).json();
  assert.doesNotMatch(JSON.stringify(seen.rows), /laksa/);
});

test('entries are not swapped into a group, nor put in one that ended', async (t) => {
  const { f, write } = await trip(t);
  f.seed('album_transactions', 'own', { album_id: 'bali-0001', transaction_id: 'lunch' });
  f.seed('albums', 'old-trip', {
    ledger_id: 'default',
    name: 'Old trip',
    share_ended_at: '2026-01-01T00:00:00.000Z',
  });
  const link = (id: string, values: object, op = 'update') =>
    write({
      table: 'album_transactions',
      op,
      id,
      ...(op === 'update' ? { rev: 'old' } : {}),
      values,
    });
  await assert.rejects(link('own', { transaction_id: 'laksa' }), /friends, who would not see/);
  await assert.rejects(link('own', { album_id: 'food' }), /friends, who would not see/);
  await assert.rejects(link('link-laksa', { album_id: 'old-trip' }), /was a group, and stays/);
  f.seed('album_transactions', 'link-laksa', { album_id: 'old-trip', transaction_id: 'laksa' });
  await assert.rejects(
    write(bill({ transaction_id: 'laksa', shares: 'me' })),
    /in a group that ended/,
  );
});

test('an old transaction in UTC is moved on the day the user says', async (t) => {
  const { f, write, details } = await trip(t);
  f.cloud.exec(
    "UPDATE sync_rows SET data=json_set(data,'$.date','2026-12-19T17:00:00.000Z') WHERE row_id='laksa'",
  );
  const move = (more = {}) => bill({ transaction_id: 'laksa', shares: 'me', ...more });
  await assert.rejects(write(move()), /Give the day it shows in the app/);
  await write(move({ date: DAY }));
  assert.equal((await details()).bills[0].date, DAY);
});

test('what was taken back can be sent again under its id, and is news then', async (t) => {
  const { f, write, details, all } = await trip(t);
  f.before.personal = () => f.cloud.exec("UPDATE sync_rows SET rev='pushed' WHERE row_id='cash'");
  assert.equal((await write(dinner())).status, 'conflict');
  assert.deepEqual(f.pushes, []);
  assert.equal((await write(dinner())).status, 'applied');
  assert.equal((await details()).matched, 1);
  assert.equal(f.pushes.length, 2);
  assert.deepEqual(
    all('album_activity')
      .map((row) => row.kind)
      .filter((kind) => kind.startsWith('bill_')),
    ['bill_added'],
  );
});

test('a payment put right counts the same whichever way round it is sent', async (t) => {
  const { write, details } = await trip(t);
  await write(dinner());
  await write(pay({ from: 'Sam', to: 'me', amount: 30, account_id: 'cash' }));
  const [wrong] = (await details()).payments;
  const undo = {
    table: 'group_payments',
    op: 'delete',
    id: wrong.id,
    rev: wrong.rev,
    values: { group_id: 'bali-0001' },
  };
  const result = await write(
    pay({ from: 'Sam', to: 'me', amount: 20, account_id: 'cash' }, 'right'),
    undo,
  );
  assert.doesNotMatch(result.notes.join(), /not \+20\.00/);
  assert.equal((await details()).balances.find((b: any) => b.from_name === 'Sam').amount, 10);
  // Nothing of the user's own goes with a payment.
  await assert.rejects(
    write(pay({ from: 'Mia', to: 'me', amount: 5 }, 'other'), {
      table: 'album_transactions',
      op: 'delete',
      id: 'link-laksa',
      rev: 'old',
    }),
    /by itself/,
  );
});

test('two new categories whose ids are cut to the same one are not made one', async (t) => {
  const { write } = await trip(t);
  const make = (id: string, name: string) => ({
    table: 'group_categories',
    op: 'create',
    id: 'a'.repeat(32) + id,
    values: { group_id: 'bali-0001', name, icon: 'car' },
  });
  await assert.rejects(write(make('1', 'Boats'), make('2', 'Vans')), /already added/);
});

test('a batch taken back can be sent again, also with a bill someone else paid', async (t) => {
  const { f, write, details } = await trip(t);
  const both = () => write(dinner(), dinner({ paid_by: 'Sam', account_id: undefined }, 'taxi'));
  const fail = () => {
    f.before.personal = () => f.cloud.exec("UPDATE sync_rows SET rev='x'||rev WHERE row_id='cash'");
  };
  fail();
  assert.equal((await both()).status, 'conflict');
  assert.equal((await both()).status, 'applied');
  assert.equal((await details()).matched, 2);
  // A phone synced it in between, and has it deleted under that id.
  fail();
  assert.equal((await write(dinner({}, 'late'))).status, 'conflict');
  f.seed('transactions', 'late-bali0001', { album_group_id: 'bali-0001', deleted_at: DAY });
  await assert.rejects(write(dinner({}, 'late')), /with a new id/);
});
