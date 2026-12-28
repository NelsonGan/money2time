import { billShareFraction, billShareValue } from '~/features/albums/lib/albumBillSides';
import { DEFAULT_ALBUM_CATEGORY_LIST } from '~/features/albums/lib/albumCategories';
import { albumRemovalPrompts, planAlbumRemoval } from '~/features/albums/lib/albumRemoval';
import {
  openShares,
  pairwiseDebts,
  settleDebt,
  simplifyDebts,
} from '~/features/albums/lib/groupDebts';
import { categoryRowId } from '~/features/albums/lib/groupPlan';
import { deletedBillRow, undonePaymentRows } from '~/features/albums/lib/groupRows';
import {
  albumBreakdownRow,
  countsInAlbumBreakdown,
  groupBillShareEntry,
} from '~/features/albums/lib/memberShare';
import {
  albumLedgerId,
  ensureLocalAlbum,
  isAlbumDeleted,
  mainLedgerTakesSharedAlbums,
  releaseAlbumGroup,
  syncAlbumCover,
} from '~/features/albums/services/albumGroupStore';
import {
  evenGroupPayments,
  type GroupEnv,
  paybackAccountFor,
  projectGroup as projectEntries,
  setPaymentAccountAmount,
} from '~/features/albums/services/albumGroupSync';
import { writeGroup } from '~/features/albums/services/albumGroupWrites';
import {
  removeSharedLedger,
  saveSharedLedger,
} from '~/features/cloudSync/services/sharedLedgerStore';
import { periodTransactions } from '~/features/insights/lib/periodTransactions';
import { daySubtotals } from '~/features/transactions/lib/activityDays';
import { buildPaybackRows, indexPaybacks } from '~/features/transactions/lib/paybackGroups';
import { aggregateSettleUpByPerson } from '~/features/transactions/lib/settleUp';
import { owedToPayer } from '~/features/transactions/lib/splitPayer';
import { getDb, getSQLite } from '~/lib/db/client';
import { DEFAULT_LEDGER_ID, setActiveLedgerId } from '~/lib/db/ledgerScope';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import { albumGroupsRepository } from '~/lib/repositories/albumGroupsRepository';
import { albumsRepository } from '~/lib/repositories/albumsRepository';
import { investmentsRepository } from '~/lib/repositories/investmentsRepository';
import { transactionSplitsRepository } from '~/lib/repositories/transactionSplitsRepository';
import { transactionsRepository } from '~/lib/repositories/transactionsRepository';

import { groupRows } from '../helpers/albumGroupRows';
import { openAppDatabase } from '../helpers/appDatabase';
import { projectAsSaved } from '../helpers/projectAsSaved';

// A shared album's group turned into the user's own entries. Real SQL against
// real SQLite, through the real repositories: what lands in `transactions`
// and `transaction_splits` is what Balances, the lists and the totals then
// read.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
// Drizzle's driver imports it for live queries only.
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
// The real Drizzle, where other tests use a stub (jest.config.js): the
// repositories run their queries here.
// Both names map to that one stub, so one mock stands for the two.
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));
// The group's writer names its error type; nothing here goes to the network.
jest.mock('~/features/cloudSync/services/cloudSyncApi', () => ({
  CloudSyncApiError: class extends Error {},
}));
const mockCoverFileHere = jest.fn((_path: string | null | undefined) => true);
jest.mock('~/services/userAssets', () => ({
  getProfileAvatarUri: () => null,
  getAlbumCoverUri: (path: string | null | undefined) =>
    mockCoverFileHere(path) ? `file:///${path}` : null,
}));

const NOW = '2026-11-12T00:00:00.000Z';
const GROUP = 'bali';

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

/** The user's own bills and payments were saved on this phone, from 'cash'. */
const projectGroup = (...args: Parameters<typeof projectEntries>) =>
  projectAsSaved('cash', ...args);

let app: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  app.connection.exec(`
    INSERT INTO albums (id, ledger_id, name, is_active, sort_order, created_at, updated_at)
      VALUES ('${GROUP}', 'default', 'Bali trip', 1, 0, '${NOW}', '${NOW}');
  `);
  saveAlbumShare();
});

/** The album shared, with the user, Aisha and Ben in its group. */
function saveAlbumShare() {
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
  groupRows.createMember(GROUP, { id: 'ben', name: 'Ben' });
}

afterEach(() => {
  removeSharedLedger(GROUP);
  app.close();
});

// Saved by whoever paid it, unless `by` says otherwise: the user's own
// account ('u-me') or Aisha's.
function addBill(
  id: string,
  paidBy: string,
  amount = 90,
  by = paidBy === 'me' ? 'u-me' : 'u-aisha',
) {
  groupRows.upsertExpense({
    id,
    groupId: GROUP,
    date: '2026-11-12',
    note: 'Dinner',
    amount,
    currency: 'MYR',
    category: 'food',
    paidBy,
    shares: ['me', 'aisha', 'ben'].map((memberId) => ({ memberId, amount: amount / 3 })),
    createdBy: by,
  });
}

// Recorded by Aisha unless `by` says otherwise.
function pay(
  id: string,
  expenseId: string | null,
  from: string,
  to: string,
  amount: number,
  at: string,
  by = 'u-aisha',
) {
  groupRows.createSettlement({
    id,
    groupId: GROUP,
    expenseId,
    fromMember: from,
    toMember: to,
    amount,
    currency: 'MYR',
    date: at.slice(0, 10),
    createdBy: by,
    createdAt: at,
  });
}

/**
 * Records what `evenGroupPayments` asks for, as the Worker would: the open
 * shares of a group that came out even, closed as one act.
 */
function closeEven(): boolean {
  const rows = evenGroupPayments(GROUP);
  for (const { row } of rows) {
    groupRows.createSettlement({
      id: row.id as string,
      groupId: GROUP,
      expenseId: row.expense_id as string,
      fromMember: row.from_member as string,
      toMember: row.to_member as string,
      amount: row.amount as number,
      currency: row.currency as string,
      date: row.date as string,
      createdBy: env.userId,
    });
  }
  return rows.length > 0;
}

const tx = (id: string) =>
  app.all(
    'SELECT amount, account_id, category_id, note, album_group_id, reporting_amount, deleted_at, type, from_account_id, to_account_id FROM transactions WHERE id = ?',
    id,
  )[0];
const liveTransactions = () =>
  app.all('SELECT id, type, amount FROM transactions WHERE deleted_at IS NULL ORDER BY id');
const balances = () => {
  const list = transactionsRepository.list();
  const summary = aggregateSettleUpByPerson(list, { reportingCurrency: 'MYR' });
  return Object.fromEntries(summary.people.map((person) => [person.name, person.netReporting]));
};

describe('a bill another member paid', () => {
  it('is the user’s share, owed to them, on no account', () => {
    addBill('dinner', 'aisha');
    expect(projectGroup(GROUP, env)).toBe(true);
    expect(tx('dinner')).toMatchObject({
      amount: 30,
      account_id: null,
      category_id: 'food',
      note: 'Dinner',
      album_group_id: GROUP,
      reporting_amount: 30,
    });
    const splits = transactionSplitsRepository.listByTransactionId('dinner');
    expect(
      splits.map((split) => [split.personName, split.amount, split.shareAmount, split.isPayer]),
    ).toEqual([
      ['Me', 30, null, false],
      ['Aisha', 0, 30, true],
      ['Ben', 0, 30, false],
    ]);
    expect(owedToPayer(splits, 30)).toMatchObject({ personName: 'Aisha', owed: 30, total: 30 });
    expect(balances()).toEqual({ Aisha: -30 });
    // In the album, and nothing more to do the second time.
    expect(
      app.all('SELECT transaction_id FROM album_transactions WHERE album_id = ?', GROUP),
    ).toEqual([{ transaction_id: 'dinner' }]);
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('matches monthly spending when a VND share was paid in parts at different rates', () => {
    const rated = (VND: number) => ({
      ...env,
      rateTable: { ...env.rateTable, rates: { MYR: 1, VND } },
    });
    groupRows.upsertExpense({
      id: 'pho',
      groupId: GROUP,
      date: '2026-12-10',
      note: 'Pho',
      amount: 120000,
      currency: 'VND',
      category: 'food',
      paidBy: 'aisha',
      shares: ['me', 'aisha'].map((memberId) => ({ memberId, amount: 60000 })),
      createdBy: 'u-aisha',
    });
    projectGroup(GROUP, rated(6200));
    groupRows.createSettlement({
      id: 'part',
      groupId: GROUP,
      expenseId: 'pho',
      fromMember: 'me',
      toMember: 'aisha',
      amount: 20000,
      currency: 'VND',
      date: '2026-12-12',
      createdBy: 'u-me',
    });
    projectGroup(GROUP, rated(6150));
    // The remaining 40,000 kept its original rate. The paid 20,000 was priced separately.
    const entries = transactionsRepository.list();
    const month = periodTransactions(
      entries,
      { start: '2026-12-01', end: '2026-12-31' },
      new Set(),
      true,
    );
    expect(month.map((row) => row.reportingAmount).sort()).toEqual([3.25, 6.45]);
    const [bill] = albumGroupsRepository.listExpenses(GROUP);
    const shares = groupBillShareEntry(bill, 'me', (id) => id);
    const counted = entries.filter((row) =>
      countsInAlbumBreakdown(row, { isBill: row.id === bill.id }, true),
    );
    expect(counted.map((row) => row.id)).toEqual(['pho']);
    const row = albumBreakdownRow(
      counted[0],
      shares,
      { kind: 'self' },
      'MYR',
      rated(6000).rateTable,
      new Map(entries.map((entry) => [entry.id, entry])),
    );
    expect(row).toMatchObject({ amount: 60000, reportingAmount: 9.7 });
    expect(billShareValue(row!, 60000, row!.fxRate!)).toBe(9.7);
    const subtotal = daySubtotals([row!], {
      isTimeMode: false,
      getDisplayValueForTransaction: (entry) => entry.amount,
      reimbursementsCountAsExpense: true,
      subtotalShareOf: (entry) => billShareFraction(entry, 60000, 'MYR'),
    });
    expect(subtotal.expenseSubtotal).toBe(9.7);
    // With the payment outside this album the saved cost is incomplete.
    expect(
      albumBreakdownRow(
        counted[0],
        shares,
        { kind: 'self' },
        'MYR',
        rated(6000).rateTable,
        new Map(),
      )?.reportingAmount,
    ).toBe(10);
  });

  it('paid back in parts: each part is its own expense, the last puts the bill on its account', () => {
    addBill('dinner', 'aisha');
    pay('s1', 'dinner', 'me', 'aisha', 12, '2026-11-13T08:00:00.000Z', 'u-me');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 18, account_id: null });
    expect(tx('dinner:x:s1')).toMatchObject({
      type: 'expense',
      amount: 12,
      account_id: 'cash',
      category_id: 'food',
      album_group_id: null,
    });
    let splits = transactionSplitsRepository.listByTransactionId('dinner');
    expect(owedToPayer(splits, 18)).toMatchObject({ owed: 18, total: 30, paid: 12 });
    expect(balances()).toEqual({ Aisha: -18 });

    pay('s2', 'dinner', 'me', 'aisha', 18, '2026-11-14T08:00:00.000Z');
    projectGroup(GROUP, env, { hints: { accounts: new Map([['s2', 'bank']]) } });
    expect(tx('dinner')).toMatchObject({ amount: 18, account_id: 'bank' });
    splits = transactionSplitsRepository.listByTransactionId('dinner');
    expect(owedToPayer(splits, 18)).toMatchObject({ owed: 0, total: 30, paid: 30 });
    expect(balances()).toEqual({ Aisha: 0 });
    expect(projectGroup(GROUP, env)).toBe(false);

    // The first part undone: the bill is owed again, less the part still paid.
    groupRows.softDeleteSettlement(GROUP, 's1');
    projectGroup(GROUP, env);
    expect(tx('dinner:x:s1').deleted_at).not.toBeNull();
    expect(tx('dinner')).toMatchObject({ amount: 12, account_id: null });
    expect(tx('dinner:x:s2')).toMatchObject({ amount: 18, account_id: 'bank' });
    expect(balances()).toEqual({ Aisha: -12 });
  });
});

describe('a bill the user paid', () => {
  it('keeps a recorded payback frozen when exchange rates refresh', () => {
    const usd = {
      ...env,
      currencyOf: (id: string) => (id === 'bank' ? 'USD' : 'MYR'),
      rateTable: { base: 'MYR', rates: { MYR: 1, USD: 0.25 }, asOfDate: null },
    };
    addBill('dinner', 'me');
    pay('s1', 'dinner', 'aisha', 'me', 10, '2026-11-13T08:00:00.000Z');
    // Picked by the user: the bank holds another currency than the bill's.
    projectGroup(GROUP, usd, { hints: { accounts: new Map([['s1', 'bank']]) } });
    const transfer = () =>
      app.all(
        'SELECT amount, currency, to_amount FROM transactions WHERE id = ?',
        'dinner:t:s1',
      )[0];
    expect(transfer()).toEqual({ amount: 10, currency: 'MYR', to_amount: 2.5 });
    const refreshed = { ...usd, rateTable: { ...usd.rateTable, rates: { MYR: 1, USD: 0.3 } } };
    expect(projectGroup(GROUP, refreshed)).toBe(false);
    expect(transfer()).toEqual({ amount: 10, currency: 'MYR', to_amount: 2.5 });
    // An unrelated member rename must not reprice that historical payment either.
    groupRows.updateMember(GROUP, 'ben', { name: 'Benjamin' });
    projectGroup(GROUP, refreshed);
    expect(transfer().to_amount).toBe(2.5);
    groupRows.updateMember(GROUP, 'aisha', { name: 'Ash' });
    projectGroup(GROUP, refreshed);
    expect(tx('dinner:t:s1').note).toBe('Ash: Dinner');
    expect(transfer().to_amount).toBe(2.5);
    expect(projectGroup(GROUP, refreshed)).toBe(false);
  });

  it('prices a payback again that was written 1:1 while the rate was missing', () => {
    const noRate = {
      ...env,
      currencyOf: (id: string) => (id === 'bank' ? 'USD' : 'MYR'),
      rateTable: { base: 'MYR', rates: { MYR: 1 }, asOfDate: null },
    };
    addBill('dinner', 'me');
    pay('s1', 'dinner', 'aisha', 'me', 10, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, noRate, { hints: { accounts: new Map([['s1', 'bank']]) } });
    const toAmount = () =>
      app.all('SELECT to_amount FROM transactions WHERE id = ?', 'dinner:t:s1')[0].to_amount;
    expect(toAmount()).toBe(10);
    const rated = { ...noRate, rateTable: { ...noRate.rateTable, rates: { MYR: 1, USD: 0.25 } } };
    projectGroup(GROUP, rated);
    expect(toAmount()).toBe(2.5);
    // Then it is frozen like any other.
    projectGroup(GROUP, {
      ...rated,
      rateTable: { ...rated.rateTable, rates: { MYR: 1, USD: 0.3 } },
    });
    expect(toAmount()).toBe(2.5);
  });

  it('prices a payback again once its receiving account changes currency', () => {
    let bankCurrency = 'MYR';
    const live = {
      ...env,
      currencyOf: (id: string) => (id === 'bank' ? bankCurrency : 'MYR'),
      rateTable: { base: 'MYR', rates: { MYR: 1, SGD: 0.3 }, asOfDate: null },
    };
    addBill('dinner', 'me');
    pay('s1', 'dinner', 'aisha', 'me', 10, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, live);
    const toAmount = () =>
      app.all('SELECT to_amount FROM transactions WHERE id = ?', 'dinner:t:s1')[0].to_amount;
    expect(toAmount()).toBeNull();
    bankCurrency = 'SGD';
    projectGroup(GROUP, live);
    expect(toAmount()).toBe(3);
  });

  it('converts its entries at the album’s own rate, and at the app’s again once it is put back', () => {
    const rated = {
      ...env,
      rateTable: { base: 'MYR', rates: { MYR: 1, VND: 6280 }, asOfDate: null },
    };
    groupRows.upsertExpense({
      id: 'pho',
      groupId: GROUP,
      date: '2026-11-12',
      note: 'Pho',
      amount: 300000,
      currency: 'VND',
      category: 'food',
      paidBy: 'aisha',
      shares: ['me', 'aisha', 'ben'].map((memberId) => ({ memberId, amount: 100000 })),
      createdBy: 'u-aisha',
    });
    const entry = () =>
      app.all('SELECT amount, reporting_amount, fx_rate FROM transactions WHERE id = ?', 'pho')[0];
    projectGroup(GROUP, rated);
    expect(entry()).toEqual({ amount: 100000, reporting_amount: 15.92, fx_rate: 1 / 6280 });

    // The album's rate (1 MYR = 6,000 VND) replaces the rate the entry froze.
    const own = { ...rated, fixedRateFor: (code: string) => (code === 'VND' ? 1 / 6000 : null) };
    expect(projectGroup(GROUP, own)).toBe(true);
    expect(entry()).toEqual({ amount: 100000, reporting_amount: 16.67, fx_rate: 1 / 6000 });
    expect(projectGroup(GROUP, own)).toBe(false);

    // Back on the app's rate, once; then frozen at it as before.
    const back = { ...rated, fixedRateFor: () => 1 / 6280 };
    projectGroup(GROUP, back);
    expect(entry()).toEqual({ amount: 100000, reporting_amount: 15.92, fx_rate: 1 / 6280 });
    const moved = { ...rated, rateTable: { ...rated.rateTable, rates: { MYR: 1, VND: 6500 } } };
    expect(projectGroup(GROUP, moved)).toBe(false);
  });

  it('moves an account in the main currency at the album’s rate too, like a new entry', () => {
    const rated = {
      ...env,
      rateTable: { base: 'MYR', rates: { MYR: 1, VND: 6280 }, asOfDate: null },
    };
    groupRows.upsertExpense({
      id: 'ticket',
      groupId: GROUP,
      date: '2026-11-12',
      note: 'Ticket',
      amount: 600000,
      currency: 'VND',
      category: 'fun',
      paidBy: 'me',
      shares: ['me', 'aisha', 'ben'].map((memberId) => ({ memberId, amount: 200000 })),
      createdBy: 'u-me',
    });
    const entry = () =>
      app.all(
        'SELECT amount, reporting_amount, account_amount FROM transactions WHERE id = ?',
        'ticket',
      )[0];
    projectGroup(GROUP, rated);
    expect(entry()).toEqual({ amount: 600000, reporting_amount: 95.54, account_amount: 95.54 });
    projectGroup(GROUP, { ...rated, fixedRateFor: () => 1 / 6000 });
    expect(entry()).toEqual({ amount: 600000, reporting_amount: 100, account_amount: 100 });
  });

  it('is the whole bill, with what each member owes', () => {
    addBill('dinner', 'me');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: 'cash', album_group_id: GROUP });
    expect(balances()).toEqual({ Aisha: 30, Ben: 30 });
  });

  it('a member’s payment lowers the expense and moves the money to the payback account', () => {
    addBill('dinner', 'me');
    pay('s1', 'dinner', 'aisha', 'me', 10, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 80, reporting_amount: 80 });
    expect(tx('dinner:t:s1')).toMatchObject({
      type: 'transfer',
      amount: 10,
      from_account_id: 'cash',
      to_account_id: 'bank',
    });
    expect(balances()).toEqual({ Aisha: 20, Ben: 30 });
    const aisha = transactionSplitsRepository
      .listByTransactionId('dinner')
      .filter((split) => split.albumMemberId === 'aisha');
    expect(
      aisha.map((split) => [split.amount, !!split.paidAt, split.settlementId, split.partOfSplitId]),
    ).toEqual([
      [20, false, null, null],
      [10, true, 's1', 'dinner:aisha'],
    ]);
    expect(projectGroup(GROUP, env)).toBe(false);

    // The rest: the share's own row is the last payment.
    pay('s2', 'dinner', 'aisha', 'me', 20, '2026-11-14T08:00:00.000Z');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 60 });
    expect(balances()).toEqual({ Aisha: 0, Ben: 30 });

    // Both undone: the bill and the account are as they were.
    groupRows.softDeleteSettlement(GROUP, 's1');
    groupRows.softDeleteSettlement(GROUP, 's2');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 90, reporting_amount: 90 });
    expect(liveTransactions()).toEqual([{ id: 'dinner', type: 'expense', amount: 90 }]);
    expect(balances()).toEqual({ Aisha: 30, Ben: 30 });
  });

  it('keeps the account the phone chose, and writes no transfer within one account', () => {
    addBill('dinner', 'me');
    pay('s1', 'dinner', 'aisha', 'me', 30, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env, { hints: { accounts: new Map([['s1', 'cash']]) } });
    expect(liveTransactions()).toEqual([{ id: 'dinner', type: 'expense', amount: 60 }]);
    // Projected again without the hint, the row's own account stands.
    expect(projectGroup(GROUP, env)).toBe(false);
  });
});

it('a payback into an investment tracked by its worth is money added to it, until undone', () => {
  const go = accountsRepository.create({
    name: 'GO+',
    type: 'investment',
    currency: 'MYR',
    includeInTotals: true,
    startingBalance: 0,
  });
  getSQLite().withTransactionSync(() => {
    investmentsRepository.insertHolding(
      {
        accountId: go,
        kind: 'savings',
        name: 'GO+',
        symbol: null,
        logoId: null,
        unit: 'value',
        currency: 'MYR',
        assetId: null,
        priceSource: 'manual',
      },
      true,
      {
        trade: {
          type: 'buy',
          date: '2026-11-01',
          quantity: 1000,
          price: 1,
          fee: 0,
          cashAmount: null,
          transfer: null,
        },
        price: null,
        priceDate: '2026-11-01',
      },
    );
  });
  const added = () =>
    investmentsRepository
      .listEntries(investmentsRepository.listHoldings())
      .filter(({ transactionId }) => transactionId)
      .map(({ type, quantity, transactionId }) => [type, quantity, transactionId]);
  addBill('dinner', 'me');
  pay('s1', 'dinner', 'aisha', 'me', 10, '2026-11-13T08:00:00.000Z');
  projectGroup(GROUP, env, { hints: { accounts: new Map([['s1', go]]) } });
  expect(added()).toEqual([['buy', 10, 'dinner:t:s1']]);
  // The account's own currency is another: what really arrived is set by hand.
  const dollars = { ...env, currencyOf: (id: string) => (id === 'cash' ? 'USD' : 'MYR') };
  projectGroup(GROUP, dollars);
  expect(setPaymentAccountAmount(GROUP, 'me', ['s1'], 12)).toBe(true);
  expect(added()).toEqual([['buy', 12, 'dinner:t:s1']]);

  groupRows.softDeleteSettlement(GROUP, 's1');
  projectGroup(GROUP, env);
  expect(added()).toEqual([]);
});

describe('a payback in another currency than "paid to"', () => {
  // A trip in đồng: the bill paid from a đồng wallet ('cash'), the user's
  // "paid to" account a ringgit bank ('bank').
  const vnd: GroupEnv = {
    ...env,
    currencyOf: (id: string) => (id === 'cash' || id === 'cash2' ? 'VND' : 'MYR'),
    rateTable: { base: 'MYR', rates: { MYR: 1, VND: 0.00016 }, asOfDate: null },
  };
  function addVndBill(id: string) {
    groupRows.upsertExpense({
      id,
      groupId: GROUP,
      date: '2026-11-12',
      note: 'Banh Mi',
      amount: 300000,
      currency: 'VND',
      category: 'food',
      paidBy: 'me',
      shares: ['me', 'aisha', 'ben'].map((memberId) => ({ memberId, amount: 100000 })),
      createdBy: 'u-me',
    });
  }
  function payVnd(id: string, amount: number) {
    groupRows.createSettlement({
      id,
      groupId: GROUP,
      expenseId: 'banhmi',
      fromMember: 'aisha',
      toMember: 'me',
      amount,
      currency: 'VND',
      date: '2026-11-13',
      createdBy: 'u-aisha',
      createdAt: '2026-11-13T08:00:00.000Z',
    });
  }

  it('stays in the wallet the bill was paid from, in its own currency', () => {
    addVndBill('banhmi');
    payVnd('s1', 100000);
    projectGroup(GROUP, vnd);
    expect(tx('banhmi')).toMatchObject({ amount: 200000, account_id: 'cash' });
    // No transfer into the bank: the đồng never turned into ringgit.
    expect(liveTransactions()).toEqual([{ id: 'banhmi', type: 'expense', amount: 200000 }]);
    const aisha = transactionSplitsRepository
      .listByTransactionId('banhmi')
      .find((split) => split.settlementId === 's1');
    expect(aisha?.paybackAccountId).toBe('cash');
  });

  it('follows the bill to the account it was moved to, not the one it was first on', () => {
    addVndBill('banhmi');
    projectGroup(GROUP, vnd);
    projectGroup(GROUP, vnd, { expenseId: 'banhmi', hints: { entry: { accountId: 'cash2' } } });
    expect(tx('banhmi')).toMatchObject({ account_id: 'cash2' });
    payVnd('s1', 100000);
    projectGroup(GROUP, vnd);
    // No transfer back to the wallet the bill was first on.
    expect(liveTransactions()).toEqual([{ id: 'banhmi', type: 'expense', amount: 200000 }]);
  });

  it('keeps the amount the user says the bank really got, through later syncs', () => {
    addVndBill('banhmi');
    payVnd('s1', 100000);
    projectGroup(GROUP, vnd, { hints: { accounts: new Map([['s1', 'bank']]) } });
    expect(tx('banhmi:t:s1')).toMatchObject({ type: 'transfer', to_account_id: 'bank' });
    expect(setPaymentAccountAmount(GROUP, 'me', ['s1'], 17.5)).toBe(true);
    const toAmount = () =>
      app.all('SELECT to_amount FROM transactions WHERE id = ?', 'banhmi:t:s1')[0].to_amount;
    expect(toAmount()).toBe(17.5);
    expect(projectGroup(GROUP, vnd)).toBe(false);
    // A rename (or fresh rates) leaves it as the user set it.
    groupRows.updateMember(GROUP, 'aisha', { name: 'Ash' });
    projectGroup(GROUP, {
      ...vnd,
      rateTable: { ...vnd.rateTable, rates: { MYR: 1, VND: 0.0002 } },
    });
    expect(toAmount()).toBe(17.5);
  });

  it('a set amount counts the part on no bill too, and adds up to the cent', () => {
    addVndBill('banhmi');
    payVnd('s1', 100000);
    groupRows.createSettlement({
      id: 's2',
      groupId: GROUP,
      expenseId: null,
      fromMember: 'aisha',
      toMember: 'me',
      amount: 100000,
      currency: 'VND',
      date: '2026-11-13',
      createdBy: 'u-aisha',
      createdAt: '2026-11-13T08:00:00.000Z',
    });
    projectGroup(GROUP, vnd, { hints: { accounts: new Map([['s1', 'bank']]) } });
    // RM33.33 for both halves: the bill's half holds RM16.67 of it.
    setPaymentAccountAmount(GROUP, 'me', ['s1', 's2'], 33.33);
    expect(tx('banhmi:t:s1')).toMatchObject({ type: 'transfer' });
    expect(
      app.all('SELECT to_amount FROM transactions WHERE id = ?', 'banhmi:t:s1')[0].to_amount,
    ).toBe(16.67);
  });

  it('keeps the amount the bank got when the bill sat on a ringgit card', () => {
    // The đồng bill was charged to a ringgit card: the payback moves ringgit
    // from the card to the bank, at the card's rate, and the bank gets what
    // the user says it really got.
    const rated = {
      ...vnd,
      rateTable: { base: 'MYR', rates: { MYR: 1, VND: 6250 }, asOfDate: null },
    };
    addVndBill('banhmi');
    projectGroup(GROUP, rated, { expenseId: 'banhmi', hints: { entry: { accountId: 'card' } } });
    payVnd('s1', 100000);
    projectGroup(GROUP, rated, { hints: { accounts: new Map([['s1', 'bank']]) } });
    const transfer = () =>
      app.all(
        'SELECT amount, currency, to_amount FROM transactions WHERE id = ?',
        'banhmi:t:s1',
      )[0];
    expect(transfer()).toEqual({ amount: 16, currency: 'MYR', to_amount: null });
    expect(setPaymentAccountAmount(GROUP, 'me', ['s1'], 15.5)).toBe(true);
    expect(transfer()).toEqual({ amount: 16, currency: 'MYR', to_amount: 15.5 });
    expect(projectGroup(GROUP, rated)).toBe(false);
    expect(transfer().to_amount).toBe(15.5);
    // The album's own rate reprices the card's side, never what the bank got.
    projectGroup(GROUP, { ...rated, fixedRateFor: (code) => (code === 'VND' ? 1 / 5000 : null) });
    expect(transfer()).toEqual({ amount: 20, currency: 'MYR', to_amount: 15.5 });
  });

  it('a set amount for what left the user, in whole cents that come to it', () => {
    // The user pays Aisha 70,000 for her coffee and she pays them 30,000 on
    // the banh mi, as one act: 40,000 left the bank, which says RM1.50.
    addVndBill('banhmi');
    groupRows.upsertExpense({
      id: 'coffee',
      groupId: GROUP,
      date: '2026-11-12',
      note: 'Coffee',
      amount: 140000,
      currency: 'VND',
      category: 'food',
      paidBy: 'aisha',
      shares: ['me', 'aisha'].map((memberId) => ({ memberId, amount: 70000 })),
      createdBy: 'u-aisha',
    });
    for (const [id, expenseId, from, to, amount] of [
      ['act.0', 'coffee', 'me', 'aisha', 70000],
      ['act.1', 'banhmi', 'aisha', 'me', 30000],
    ] as const) {
      groupRows.createSettlement({
        id,
        groupId: GROUP,
        expenseId,
        fromMember: from,
        toMember: to,
        amount,
        currency: 'VND',
        date: '2026-11-13',
        createdBy: 'u-me',
        createdAt: '2026-11-13T08:00:00.000Z',
      });
    }
    const picked = new Map([
      ['act.0', 'bank'],
      ['act.1', 'bank'],
    ]);
    projectGroup(GROUP, vnd, { hints: { accounts: picked } });
    expect(setPaymentAccountAmount(GROUP, 'me', ['act.0', 'act.1'], 1.5)).toBe(true);
    const out = app.all('SELECT account_amount FROM transactions WHERE id = ?', 'coffee')[0];
    const into = app.all('SELECT to_amount FROM transactions WHERE id = ?', 'banhmi:t:act.1')[0];
    // RM2.63 out and RM1.13 in: the bank is RM1.50 down, to the cent.
    expect([out.account_amount, into.to_amount]).toEqual([2.63, 1.13]);
  });

  it('a set amount is for what reached the user, when the act also had them pay', () => {
    // Aisha pays the user 100,000 on the banh mi and the user pays her 40,000
    // on her coffee, as one act: 60,000 reached the bank, which got RM10.
    addVndBill('banhmi');
    groupRows.upsertExpense({
      id: 'coffee',
      groupId: GROUP,
      date: '2026-11-12',
      note: 'Coffee',
      amount: 80000,
      currency: 'VND',
      category: 'food',
      paidBy: 'aisha',
      shares: ['me', 'aisha'].map((memberId) => ({ memberId, amount: 40000 })),
      createdBy: 'u-aisha',
    });
    for (const [id, expenseId, from, to, amount] of [
      ['act.0', 'banhmi', 'aisha', 'me', 100000],
      ['act.1', 'coffee', 'me', 'aisha', 40000],
    ] as const) {
      groupRows.createSettlement({
        id,
        groupId: GROUP,
        expenseId,
        fromMember: from,
        toMember: to,
        amount,
        currency: 'VND',
        date: '2026-11-13',
        createdBy: 'u-me',
        createdAt: '2026-11-13T08:00:00.000Z',
      });
    }
    const picked = new Map([
      ['act.0', 'bank'],
      ['act.1', 'bank'],
    ]);
    projectGroup(GROUP, vnd, { hints: { accounts: picked } });
    expect(setPaymentAccountAmount(GROUP, 'me', ['act.0', 'act.1'], 10)).toBe(true);
    // RM16.67 came in and RM6.67 went out: the bank is RM10 up.
    const into = app.all('SELECT to_amount FROM transactions WHERE id = ?', 'banhmi:t:act.0')[0];
    const out = app.all(
      'SELECT account_amount, account_id FROM transactions WHERE id = ?',
      'coffee',
    )[0];
    expect(into.to_amount).toBe(16.67);
    expect(out).toEqual({ account_amount: 6.67, account_id: 'bank' });
    expect(projectGroup(GROUP, vnd)).toBe(false);
  });

  it('one that already went to "paid to" stays there until the user moves it', () => {
    addVndBill('banhmi');
    payVnd('s1', 100000);
    // As an older app sent it: into the bank, converted.
    projectGroup(GROUP, vnd, { hints: { accounts: new Map([['s1', 'bank']]) } });
    expect(tx('banhmi:t:s1')).toMatchObject({ type: 'transfer', to_account_id: 'bank' });
    expect(projectGroup(GROUP, vnd)).toBe(false);
    // The user picks the wallet from the Payment row: the transfer goes.
    expect(projectGroup(GROUP, vnd, { hints: { accounts: new Map([['s1', 'cash']]) } })).toBe(true);
    expect(tx('banhmi:t:s1').deleted_at).not.toBeNull();
    expect(tx('banhmi')).toMatchObject({ amount: 200000, account_id: 'cash' });
    expect(projectGroup(GROUP, vnd)).toBe(false);
  });
});

describe('money already paid back', () => {
  // A trip in đồng, 1 MYR = 5,000 VND the day it was paid back; the bill is on
  // a đồng wallet ('dong') and the payback landed in a ringgit one ('wallet').
  const CURRENCIES: Record<string, string> = { dong: 'VND', usd: 'USD' };
  const at = (vnd: number): GroupEnv => ({
    ...env,
    currencyOf: (id) => CURRENCIES[id] ?? 'MYR',
    rateTable: { base: 'MYR', rates: { MYR: 1, VND: vnd, USD: 0.25 }, asOfDate: null },
  });
  const accounts = (id: string) => ({ hints: { accounts: new Map([['s1', id]]) } });
  const billOn = (id: string) => ({ expenseId: 'pho', hints: { entry: { accountId: id } } });
  const payback = () =>
    app.all(
      `SELECT amount, currency, to_amount, from_account_id, to_account_id, deleted_at
         FROM transactions WHERE id = ?`,
      'pho:t:s1',
    )[0];
  /** What the wallet got. */
  const got = () => payback().to_amount ?? payback().amount;

  function paidBack({ mine = 100000 } = {}) {
    groupRows.upsertExpense({
      id: 'pho',
      groupId: GROUP,
      date: '2026-11-12',
      note: 'Pho',
      amount: mine + 100000,
      currency: 'VND',
      category: 'food',
      paidBy: 'me',
      shares: [
        { memberId: 'me', amount: mine },
        { memberId: 'aisha', amount: 100000 },
      ],
      createdBy: 'u-me',
    });
    projectEntries(GROUP, at(5000), billOn('dong'));
    groupRows.createSettlement({
      id: 's1',
      groupId: GROUP,
      expenseId: 'pho',
      fromMember: 'aisha',
      toMember: 'me',
      amount: 100000,
      currency: 'VND',
      date: '2026-11-13',
      createdBy: 'u-aisha',
      createdAt: '2026-11-13T08:00:00.000Z',
    });
    projectEntries(GROUP, at(5000), accounts('wallet'));
    expect(got()).toBe(20);
  }

  /**
   * The bill and its shares written again later on a guessed account, as an
   * older app did when its entry was missing: only the transfer is left as it was.
   */
  function writtenAgainOn(account: string) {
    app.connection.exec(`
      UPDATE transactions SET created_at = '2026-01-01T00:00:00.000Z' WHERE id = 'pho:t:s1';
      UPDATE transactions SET account_id = '${account}', account_amount = 20,
        created_at = '2026-06-01T00:00:00.000Z' WHERE id = 'pho';
      UPDATE transaction_splits SET payback_account_id = '${account}', paid_transaction_id = NULL,
        created_at = '2026-06-01T00:00:00.000Z' WHERE settlement_id = 's1';`);
  }

  it('keeps what it came to when it is put on another account and back', () => {
    paidBack();
    projectEntries(GROUP, at(4000), accounts('bank'));
    expect(payback()).toMatchObject({ to_account_id: 'bank', to_amount: 20 });
    projectEntries(GROUP, at(4000), accounts('wallet'));
    expect(payback()).toMatchObject({ to_account_id: 'wallet', to_amount: 20 });
    // By way of the bill's own account too, where it needs no transfer.
    projectEntries(GROUP, at(4000), accounts('dong'));
    expect(payback().deleted_at).not.toBeNull();
    projectEntries(GROUP, at(4000), accounts('wallet'));
    expect(payback()).toMatchObject({ to_amount: 20, deleted_at: null });
  });

  it('is priced for an account in another currency', () => {
    paidBack();
    projectEntries(GROUP, at(4000), accounts('usd'));
    expect(payback()).toMatchObject({ to_account_id: 'usd', to_amount: 6.25 });
  });

  it('keeps what it came to when the bill is put on another account and back', () => {
    paidBack();
    const cost = () =>
      app.all('SELECT reporting_amount, fx_rate FROM transactions WHERE id = ?', 'pho')[0];
    const before = cost();
    projectEntries(GROUP, at(4000), billOn('card'));
    expect(payback()).toMatchObject({ from_account_id: 'card', to_account_id: 'wallet' });
    expect(got()).toBe(20);
    // Nor does the bill cost anything else for it.
    expect(cost()).toEqual(before);
    projectEntries(GROUP, at(4000), billOn('dong'));
    expect(payback()).toMatchObject({ amount: 100000, currency: 'VND', to_amount: 20 });
    expect(cost()).toEqual(before);
    expect(projectEntries(GROUP, at(3000))).toBe(false);
  });

  it('keeps the rate of a bill paid back in full, whatever today’s is', () => {
    paidBack({ mine: 0 });
    projectEntries(GROUP, at(5000), billOn('card'));
    expect(payback()).toMatchObject({ amount: 20, currency: 'MYR', to_amount: null });
    // The card is charged nothing in the end, so nothing may move it later.
    for (const rate of [4000, 6000]) expect(projectEntries(GROUP, at(rate))).toBe(false);
    expect(payback()).toMatchObject({ amount: 20, currency: 'MYR', to_amount: null });
  });

  it('a bill deleted and restored costs what it did', () => {
    paidBack();
    const live = () =>
      app.all(
        `SELECT id, amount, reporting_amount, fx_rate, to_amount FROM transactions
          WHERE deleted_at IS NULL ORDER BY id`,
      );
    const before = live();
    groupRows.softDeleteExpense(GROUP, 'pho', 'u-me');
    projectEntries(GROUP, at(4000));
    expect(live()).toEqual([]);
    app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
    projectEntries(GROUP, at(4000));
    expect(live()).toEqual(before);
  });

  it('what the user paid on a bill deleted and restored is back on its account', () => {
    addBill('taxi', 'aisha', 60);
    pay('t1', 'taxi', 'me', 'aisha', 5, '2026-11-13T08:00:00.000Z');
    pay('t2', 'taxi', 'me', 'aisha', 15, '2026-11-14T08:00:00.000Z');
    const picked = new Map([
      ['t1', 'wallet'],
      ['t2', 'card'],
    ]);
    projectEntries(GROUP, at(5000), { hints: { accounts: picked } });
    const paid = () => [tx('taxi:x:t1'), tx('taxi')].map((row) => [row.amount, row.account_id]);
    expect(paid()).toEqual([
      [5, 'wallet'],
      [15, 'card'],
    ]);
    groupRows.softDeleteExpense(GROUP, 'taxi', 'u-aisha');
    projectEntries(GROUP, at(5000));
    expect(liveTransactions()).toEqual([]);
    app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
    projectEntries(GROUP, at(5000));
    expect(paid()).toEqual([
      [5, 'wallet'],
      [15, 'card'],
    ]);
  });

  it('is never deleted for a share written again on a guess, and puts the bill right', () => {
    paidBack();
    const before = payback();
    writtenAgainOn('bank');
    expect(projectEntries(GROUP, at(4000))).toBe(true);
    expect(payback()).toEqual(before);
    expect(tx('pho')).toMatchObject({ account_id: 'dong' });
    expect(projectEntries(GROUP, at(3000))).toBe(false);
    // Put right once: the account is the user's to change after that.
    app.connection.exec("UPDATE transactions SET account_id = 'card' WHERE id = 'pho'");
    projectEntries(GROUP, at(4000));
    expect(tx('pho')).toMatchObject({ account_id: 'card' });
    expect(got()).toBe(20);
  });

  it('is never deleted for the guesses on the other payments of its act', () => {
    // One act: Aisha pays the pho and a bigger dinner, and is paid for a taxi.
    const bill = (id: string, paidBy: string, amount: number) =>
      groupRows.upsertExpense({
        id,
        groupId: GROUP,
        date: '2026-11-12',
        note: id,
        amount,
        currency: 'MYR',
        category: 'food',
        paidBy,
        shares: [{ memberId: paidBy === 'me' ? 'aisha' : 'me', amount }],
        createdBy: 'u-me',
      });
    bill('pho', 'me', 20);
    bill('dinner', 'me', 60);
    bill('taxi', 'aisha', 10);
    projectEntries(GROUP, at(5000), billOn('card'));
    projectEntries(GROUP, at(5000), {
      expenseId: 'dinner',
      hints: { entry: { accountId: 'wallet' } },
    });
    pay('act.0', 'pho', 'aisha', 'me', 20, '2026-11-13T08:00:00.000Z');
    pay('act.1', 'dinner', 'aisha', 'me', 60, '2026-11-13T08:00:00.000Z');
    pay('act.2', 'taxi', 'me', 'aisha', 10, '2026-11-13T08:00:00.000Z');
    const act = ['act.0', 'act.1', 'act.2'];
    projectEntries(GROUP, at(5000), {
      hints: { accounts: new Map(act.map((id) => [id, 'wallet'])) },
    });
    expect(tx('pho:t:act.0')).toMatchObject({ from_account_id: 'card', to_account_id: 'wallet' });
    app.connection.exec(`
      UPDATE transactions SET created_at = '2026-01-01T00:00:00.000Z' WHERE id = 'pho:t:act.0';
      UPDATE transactions SET account_id = 'bank', created_at = '2026-06-01T00:00:00.000Z'
        WHERE album_group_id IS NOT NULL;
      UPDATE transaction_splits SET payback_account_id = 'bank', paid_transaction_id = NULL,
        created_at = '2026-06-01T00:00:00.000Z' WHERE settlement_id IS NOT NULL;`);
    for (let sync = 0; sync < 3; sync += 1) {
      projectEntries(GROUP, at(4000));
      expect(tx('pho:t:act.0')).toMatchObject({
        amount: 20,
        from_account_id: 'card',
        to_account_id: 'wallet',
        deleted_at: null,
      });
      expect(tx('pho')).toMatchObject({ account_id: 'card' });
    }
    expect(projectEntries(GROUP, at(3000))).toBe(false);
  });

  it('a lowered bill cuts what it came to once, its account here or not', () => {
    paidBack();
    groupRows.upsertExpense({
      id: 'pho',
      groupId: GROUP,
      date: '2026-11-12',
      note: 'Pho',
      amount: 150000,
      currency: 'VND',
      category: 'food',
      paidBy: 'me',
      shares: [
        { memberId: 'me', amount: 100000 },
        { memberId: 'aisha', amount: 50000 },
      ],
      createdBy: 'u-me',
    });
    projectEntries(GROUP, {
      ...at(4000),
      currencyOf: (id) => (id === 'dong' ? null : at(4000).currencyOf(id)),
    });
    projectEntries(GROUP, at(4000));
    expect(payback()).toMatchObject({ amount: 50000, currency: 'VND', to_amount: 10 });
  });

  it('is not erased by a rest too small to read the bill’s rate from', () => {
    paidBack({ mine: 0 });
    projectEntries(GROUP, at(5000), billOn('card'));
    const parts = (rest: number) => {
      app.connection.exec(`UPDATE album_settlements SET amount = 50000 WHERE id = 's1'`);
      groupRows.createSettlement({
        id: 's2',
        groupId: GROUP,
        expenseId: 'pho',
        fromMember: 'aisha',
        toMember: 'me',
        amount: 50000 - rest,
        currency: 'VND',
        date: '2026-11-14',
        createdBy: 'u-aisha',
        createdAt: '2026-11-14T08:00:00.000Z',
      });
      projectEntries(GROUP, at(4000), { hints: { accounts: new Map([['s2', 'wallet']]) } });
    };
    // ₫10 left of it is RM0.00.
    parts(10);
    const moved = () =>
      app
        .all("SELECT amount FROM transactions WHERE id LIKE 'pho:t:%' AND deleted_at IS NULL")
        .map((row) => row.amount);
    expect(moved()).toEqual([10, 10]);
    expect(projectEntries(GROUP, at(3000))).toBe(false);
    // Undone, the bill is back at its own rate.
    groupRows.softDeleteSettlement(GROUP, 's2');
    projectEntries(GROUP, at(3000));
    expect(
      app.all('SELECT amount, account_amount FROM transactions WHERE id = ?', 'pho')[0],
    ).toEqual({ amount: 50000, account_amount: 10 });
  });

  describe('on a card in a third currency', () => {
    // Reported in ringgit, charged in dollars: no rate of the bill's says what
    // the card gives back, only its figures.
    const card = (usd: number): GroupEnv => ({
      ...at(5000),
      rateTable: { base: 'MYR', rates: { MYR: 1, VND: 5000, USD: usd }, asOfDate: null },
    });
    const paidIn = (id: string, amount: number, usd: number, day: number) => {
      groupRows.createSettlement({
        id,
        groupId: GROUP,
        expenseId: 'pho',
        fromMember: 'aisha',
        toMember: 'me',
        amount,
        currency: 'VND',
        date: `2026-11-${day}`,
        createdBy: 'u-aisha',
        createdAt: `2026-11-${day}T08:00:00.000Z`,
      });
      projectEntries(GROUP, card(usd), { hints: { accounts: new Map([[id, 'wallet']]) } });
    };
    const moved = (id: string) =>
      app.all(
        'SELECT amount, currency, to_amount FROM transactions WHERE id = ?',
        `pho:t:${id}`,
      )[0];

    it('is not priced again by the next payment', () => {
      groupRows.upsertExpense({
        id: 'pho',
        groupId: GROUP,
        date: '2026-11-12',
        note: 'Pho',
        amount: 110000,
        currency: 'VND',
        category: 'food',
        paidBy: 'me',
        shares: [{ memberId: 'aisha', amount: 110000 }],
        createdBy: 'u-me',
      });
      projectEntries(GROUP, card(0.25), billOn('usd'));
      paidIn('u1', 100000, 0.25, 13);
      expect(moved('u1')).toEqual({ amount: 5, currency: 'USD', to_amount: 20 });
      paidIn('u2', 5000, 0.5, 14);
      paidIn('u3', 4900, 0.5, 15);
      expect(moved('u1')).toEqual({ amount: 5, currency: 'USD', to_amount: 20 });
      expect([moved('u2').amount, moved('u3').amount]).toEqual([0.25, 0.25]);
    });
  });

  it('moves the bill’s rate, not that of the cent left of it', () => {
    paidBack({ mine: 30 });
    app.connection.exec("UPDATE album_settlements SET deleted_at = '2026-11-13'");
    projectEntries(GROUP, at(5000), billOn('card'));
    groupRows.createSettlement({
      id: 's9',
      groupId: GROUP,
      expenseId: 'pho',
      fromMember: 'aisha',
      toMember: 'me',
      amount: 100000,
      currency: 'VND',
      date: '2026-11-14',
      createdBy: 'u-aisha',
      createdAt: '2026-11-14T08:00:00.000Z',
    });
    projectEntries(GROUP, at(4000), { hints: { accounts: new Map([['s9', 'wallet']]) } });
    expect(tx('pho:t:s9')).toMatchObject({ amount: 20, from_account_id: 'card' });
  });

  describe('what the user paid', () => {
    const usdBill = (amount: number) =>
      groupRows.upsertExpense({
        id: 'taxi',
        groupId: GROUP,
        date: '2026-11-12',
        note: 'Taxi',
        amount,
        currency: 'VND',
        category: 'food',
        paidBy: 'aisha',
        shares: [{ memberId: 'me', amount }],
        createdBy: 'u-aisha',
      });
    const paidPart = (id: string, amount: number, account: string, vnd: number, day: number) => {
      groupRows.createSettlement({
        id,
        groupId: GROUP,
        expenseId: 'taxi',
        fromMember: 'me',
        toMember: 'aisha',
        amount,
        currency: 'VND',
        date: `2026-11-${day}`,
        createdBy: 'u-me',
        createdAt: `2026-11-${day}T08:00:00.000Z`,
      });
      projectEntries(GROUP, at(vnd), { hints: { accounts: new Map([[id, account]]) } });
    };
    const charged = (id: string) =>
      app.all('SELECT amount, account_amount, account_id FROM transactions WHERE id = ?', id)[0];

    it('costs what it does the day it is paid, not the day the bill was added', () => {
      usdBill(100000);
      projectEntries(GROUP, at(5000));
      paidPart('t1', 50000, 'wallet', 4000, 13);
      paidPart('t2', 50000, 'wallet', 4000, 14);
      expect([charged('taxi:x:t1').account_amount, charged('taxi').account_amount]).toEqual([
        12.5, 12.5,
      ]);
    });

    it('keeps what it was charged as the bill grows and shrinks', () => {
      usdBill(100000);
      paidPart('t1', 100000, 'wallet', 5000, 13);
      expect(charged('taxi')).toMatchObject({ amount: 100000, account_amount: 20 });
      usdBill(150000);
      projectEntries(GROUP, at(4000));
      expect(charged('taxi:x:t1')).toMatchObject({ account_amount: 20, account_id: 'wallet' });
      expect(charged('taxi')).toMatchObject({ amount: 50000, account_id: null });
      usdBill(100000);
      projectEntries(GROUP, at(3000));
      expect(charged('taxi')).toEqual({
        amount: 100000,
        account_amount: 20,
        account_id: 'wallet',
      });
      expect(tx('taxi:x:t1').deleted_at).not.toBeNull();
    });

    it('keeps the amount the user set through a bill lowered to almost nothing', () => {
      usdBill(100000);
      paidPart('t1', 100000, 'wallet', 5000, 13);
      setPaymentAccountAmount(GROUP, 'me', ['t1'], 21);
      usdBill(2000);
      projectEntries(GROUP, at(4000));
      usdBill(100000);
      projectEntries(GROUP, at(4000));
      expect(charged('taxi')).toMatchObject({ amount: 100000, account_amount: 21 });
    });

    it('stays where it was charged until the account it goes to is here', () => {
      usdBill(100000);
      paidPart('t1', 100000, 'wallet', 5000, 13);
      setPaymentAccountAmount(GROUP, 'me', ['t1'], 21);
      app.connection.exec(
        "UPDATE transaction_splits SET payback_account_id = 'bank' WHERE settlement_id = 't1'",
      );
      projectEntries(GROUP, {
        ...at(4000),
        currencyOf: (id) => (id === 'bank' ? null : at(4000).currencyOf(id)),
      });
      expect(charged('taxi')).toMatchObject({ account_amount: 21, account_id: 'wallet' });
      projectEntries(GROUP, at(4000));
      expect(charged('taxi')).toMatchObject({ account_amount: 21, account_id: 'bank' });
    });

    it('keeps the amount the user set, on another account of the same currency too', () => {
      usdBill(100000);
      paidPart('t1', 100000, 'wallet', 5000, 13);
      expect(setPaymentAccountAmount(GROUP, 'me', ['t1'], 21)).toBe(true);
      projectEntries(GROUP, at(4000), { hints: { accounts: new Map([['t1', 'bank']]) } });
      expect(charged('taxi')).toMatchObject({ account_amount: 21, account_id: 'bank' });
    });
  });

  it('a restored bill’s payment is back where the user had it, not in "paid to"', () => {
    paidBack();
    const back = () => {
      groupRows.softDeleteExpense(GROUP, 'pho', 'u-me');
      projectEntries(GROUP, at(4000));
      app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
      projectEntries(GROUP, at(4000));
    };
    // On the bill's own account, where there is no transfer.
    projectEntries(GROUP, at(5000), billOn('card'));
    projectEntries(GROUP, at(5000), accounts('card'));
    expect(payback().deleted_at).not.toBeNull();
    back();
    expect(payback().deleted_at).not.toBeNull();
    // On another one.
    projectEntries(GROUP, at(4000), accounts('wallet'));
    back();
    expect(payback()).toMatchObject({ to_account_id: 'wallet', deleted_at: null });
  });

  it('follows its account into another currency while its bill is deleted', () => {
    addBill('lunch', 'me', 60);
    projectEntries(GROUP, env, { expenseId: 'lunch', hints: { entry: { accountId: 'card' } } });
    pay('l1', 'lunch', 'aisha', 'me', 20, '2026-11-13T08:00:00.000Z');
    projectEntries(GROUP, env, { hints: { accounts: new Map([['l1', 'wallet']]) } });
    groupRows.softDeleteExpense(GROUP, 'lunch', 'u-me');
    projectEntries(GROUP, env);
    transactionsRepository.redenominateAccount('card', 'USD', 0.25);
    const usd = { ...at(5000), currencyOf: (id: string) => (id === 'card' ? 'USD' : 'MYR') };
    app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
    projectEntries(GROUP, usd);
    expect(
      app.all('SELECT amount, currency, account_amount FROM transactions WHERE id = ?', 'lunch')[0],
    ).toEqual({ amount: 40, currency: 'MYR', account_amount: 10 });
    expect(
      app.all('SELECT amount, currency, to_amount FROM transactions WHERE id = ?', 'lunch:t:l1')[0],
    ).toEqual({ amount: 5, currency: 'USD', to_amount: 20 });
  });

  it('what its account got is converted with the account, into the bill’s currency too', () => {
    paidBack();
    const back = () => {
      app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
      projectEntries(GROUP, {
        ...at(4000),
        currencyOf: (id) => (id === 'wallet' ? 'VND' : at(4000).currencyOf(id)),
      });
    };
    groupRows.softDeleteExpense(GROUP, 'pho', 'u-me');
    projectEntries(GROUP, at(5000));
    transactionsRepository.redenominateAccount('wallet', 'VND', 4000);
    back();
    expect(payback()).toMatchObject({ amount: 100000, to_amount: 80000, deleted_at: null });
    back();
    expect(payback()).toMatchObject({ to_amount: 80000 });
  });

  it('follows a rate the album was given while its bill was deleted', () => {
    paidBack();
    projectEntries(GROUP, at(5000), billOn('card'));
    projectEntries(GROUP, at(5000), accounts('usd'));
    expect(payback()).toMatchObject({ amount: 20, currency: 'MYR' });
    groupRows.softDeleteExpense(GROUP, 'pho', 'u-me');
    projectEntries(GROUP, at(5000));
    app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
    projectEntries(GROUP, {
      ...at(4000),
      fixedRateFor: (code) => (code === 'VND' ? 1 / 4000 : null),
    });
    expect(
      app.all('SELECT account_amount FROM transactions WHERE id = ?', 'pho')[0].account_amount,
    ).toBe(25);
    expect(payback()).toMatchObject({ amount: 25, currency: 'MYR' });
  });

  it('one that a lowered bill had no room for comes back for its part', () => {
    paidBack({ mine: 0 });
    projectEntries(GROUP, at(5000), billOn('card'));
    const owes = (amount: number) =>
      groupRows.upsertExpense({
        id: 'pho',
        groupId: GROUP,
        date: '2026-11-12',
        note: 'Pho',
        amount,
        currency: 'VND',
        category: 'food',
        paidBy: 'me',
        shares: [{ memberId: 'aisha', amount }],
        createdBy: 'u-me',
      });
    owes(200000);
    groupRows.createSettlement({
      id: 's2',
      groupId: GROUP,
      expenseId: 'pho',
      fromMember: 'aisha',
      toMember: 'me',
      amount: 100000,
      currency: 'VND',
      date: '2026-11-14',
      createdBy: 'u-aisha',
      createdAt: '2026-11-14T08:00:00.000Z',
    });
    projectEntries(GROUP, at(5000), { hints: { accounts: new Map([['s2', 'usd']]) } });
    const second = () =>
      app.all(
        'SELECT amount, to_amount, to_account_id, deleted_at FROM transactions WHERE id = ?',
        'pho:t:s2',
      )[0];
    expect(second()).toMatchObject({ amount: 20, to_amount: 5, to_account_id: 'usd' });
    owes(100000);
    projectEntries(GROUP, at(4000));
    expect(second().deleted_at).not.toBeNull();
    owes(150000);
    projectEntries(GROUP, at(4000));
    expect(second()).toEqual({
      amount: 10,
      to_amount: 2.5,
      to_account_id: 'usd',
      deleted_at: null,
    });
  });

  it('moves its part when two phones wrote its share and its transfer for different ones', () => {
    // The transfer is the first phone's, from before the share was lowered to
    // half; the share is the second's, from after.
    for (const [bill, currency, full] of [
      ['room', 'MYR', 300],
      ['tour', 'VND', 300000],
    ] as const) {
      groupRows.upsertExpense({
        id: bill,
        groupId: GROUP,
        date: '2026-11-12',
        note: bill,
        amount: full,
        currency,
        category: 'food',
        paidBy: 'me',
        shares: ['me', 'aisha'].map((memberId) => ({ memberId, amount: full / 2 })),
        createdBy: 'u-me',
      });
      projectEntries(GROUP, at(5000), {
        expenseId: bill,
        hints: { entry: { accountId: 'card' } },
      });
      groupRows.createSettlement({
        id: `${bill}-1`,
        groupId: GROUP,
        expenseId: bill,
        fromMember: 'aisha',
        toMember: 'me',
        amount: full / 2,
        currency,
        date: '2026-11-13',
        createdBy: 'u-aisha',
        createdAt: '2026-11-13T08:00:00.000Z',
      });
      projectEntries(GROUP, at(5000), {
        hints: { accounts: new Map([[`${bill}-1`, 'wallet']]) },
      });
      const id = `${bill}:t:${bill}-1`;
      const { amount } = tx(id);
      app.connection.exec(`UPDATE transactions SET amount = amount * 2 WHERE id = '${id}'`);
      projectEntries(GROUP, at(4000));
      expect(tx(id)).toMatchObject({ amount, to_account_id: 'wallet' });
      expect(projectEntries(GROUP, at(3000))).toBe(false);
    }
  });

  describe('two halves of a bill on a ringgit card', () => {
    const owes = (amount: number) =>
      groupRows.upsertExpense({
        id: 'pho',
        groupId: GROUP,
        date: '2026-11-12',
        note: 'Pho',
        amount,
        currency: 'VND',
        category: 'food',
        paidBy: 'me',
        shares: [{ memberId: 'aisha', amount }],
        createdBy: 'u-me',
      });
    const moved = () =>
      app
        .all("SELECT amount FROM transactions WHERE id LIKE 'pho:t:%' AND deleted_at IS NULL")
        .map((row) => row.amount);
    beforeEach(() => {
      owes(200000);
      projectEntries(GROUP, at(5000), billOn('card'));
      ['s1', 's2'].forEach((id, index) =>
        groupRows.createSettlement({
          id,
          groupId: GROUP,
          expenseId: 'pho',
          fromMember: 'aisha',
          toMember: 'me',
          amount: 100000,
          currency: 'VND',
          date: '2026-11-13',
          createdBy: 'u-aisha',
          createdAt: `2026-11-13T08:00:0${index}.000Z`,
        }),
      );
      const both = new Map([
        ['s1', 'wallet'],
        ['s2', 'wallet'],
      ]);
      projectEntries(GROUP, at(5000), { hints: { accounts: both } });
      expect(moved()).toEqual([20, 20]);
    });

    it('both take the rate the album was given while one had no room', () => {
      owes(100000);
      projectEntries(GROUP, at(5000));
      const album = { ...at(4000), fixedRateFor: (c: string) => (c === 'VND' ? 1 / 4000 : null) };
      projectEntries(GROUP, album);
      owes(200000);
      projectEntries(GROUP, album);
      expect(moved()).toEqual([25, 25]);
    });

    it('one cut to a cent comes back whole', () => {
      owes(100030);
      projectEntries(GROUP, at(4000));
      owes(200000);
      projectEntries(GROUP, at(4000));
      expect(moved()).toEqual([20, 20]);
    });
  });

  it('another payment on a restored bill does not take the account of the one it replaces', () => {
    addBill('taxi', 'aisha', 60);
    pay('t1', 'taxi', 'me', 'aisha', 20, '2026-11-13T08:00:00.000Z');
    projectEntries(GROUP, env, { hints: { accounts: new Map([['t1', 'wallet']]) } });
    expect(tx('taxi')).toMatchObject({ account_id: 'wallet' });
    groupRows.softDeleteExpense(GROUP, 'taxi', 'u-aisha');
    projectEntries(GROUP, env);
    app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
    groupRows.softDeleteSettlement(GROUP, 't1');
    pay('t2', 'taxi', 'me', 'aisha', 20, '2026-11-14T08:00:00.000Z');
    projectEntries(GROUP, env);
    expect(tx('taxi')).toMatchObject({ amount: 20, account_id: null });
  });

  it('one the group never got does not hold a bill back once the trip is joined again', () => {
    addBill('lunch', 'me', 90);
    projectEntries(GROUP, env, { expenseId: 'lunch', hints: { entry: { accountId: 'card' } } });
    pay('never', 'lunch', 'aisha', 'me', 10, '2026-11-13T08:00:00.000Z', 'u-me');
    projectEntries(GROUP, env, { hints: { accounts: new Map([['never', 'wallet']]) } });
    expect(tx('lunch')).toMatchObject({ amount: 80 });
    // Left before it was sent, and joined again: the group has the bill alone.
    app.connection.exec(`
      UPDATE transactions SET album_group_id = NULL;
      DELETE FROM album_settlements;`);
    addBill('lunch', 'me', 120);
    pay('l2', 'lunch', 'aisha', 'me', 15, '2026-11-14T08:00:00.000Z');
    projectEntries(GROUP, env);
    expect(tx('lunch')).toMatchObject({ amount: 105, album_group_id: GROUP });
    expect(tx('lunch:t:never').deleted_at).not.toBeNull();
    expect(projectEntries(GROUP, env)).toBe(false);
  });

  it('a restored one waits for its account like any other', () => {
    paidBack();
    const before = payback();
    groupRows.softDeleteExpense(GROUP, 'pho', 'u-me');
    projectEntries(GROUP, at(5000));
    app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
    projectEntries(GROUP, {
      ...at(4000),
      currencyOf: (id) => (id === 'wallet' ? null : at(4000).currencyOf(id)),
    });
    projectEntries(GROUP, at(4000));
    expect(payback()).toEqual(before);
  });

  it('is kept for a share written again on a phone whose clock was behind', () => {
    paidBack();
    const before = payback();
    writtenAgainOn('bank');
    app.connection.exec(
      "UPDATE transactions SET created_at = '2027-01-01T00:00:00.000Z' WHERE id = 'pho:t:s1'",
    );
    projectEntries(GROUP, at(4000));
    expect(payback()).toEqual(before);
    expect(tx('pho')).toMatchObject({ account_id: 'dong' });
  });

  describe('into an account the user has deleted since', () => {
    const addAccount = (id: string, deletedAt: string | null) =>
      app.connection.exec(`
        INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, sort_order,
            created_at, updated_at, deleted_at)
          VALUES ('${id}', 'default', '${id}', 'cash', 'MYR', 0, 0, '${NOW}', '${NOW}',
            ${deletedAt ? `'${deletedAt}'` : 'NULL'})`);

    it('goes where it would without one when its bill is restored', () => {
      paidBack();
      groupRows.softDeleteExpense(GROUP, 'pho', 'u-aisha');
      projectEntries(GROUP, at(5000));
      addAccount('wallet', NOW);
      app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
      projectEntries(GROUP, at(4000));
      // Đồng, for a bill paid from the đồng wallet: it stays there.
      expect(payback().deleted_at).not.toBeNull();
      expect(
        app.all("SELECT payback_account_id FROM transaction_splits WHERE settlement_id = 's1'"),
      ).toEqual([{ payback_account_id: 'dong' }]);
      expect(projectEntries(GROUP, at(3000))).toBe(false);
    });

    it('goes to "paid to" when a lowered bill is raised again', () => {
      const share = (amount: number) =>
        groupRows.upsertExpense({
          id: 'pho',
          groupId: GROUP,
          date: '2026-11-12',
          note: 'Pho',
          amount,
          currency: 'MYR',
          category: 'food',
          paidBy: 'me',
          shares: [{ memberId: 'aisha', amount }],
          createdBy: 'u-me',
        });
      share(100);
      projectEntries(GROUP, at(5000), billOn('card'));
      pay('s0', 'pho', 'aisha', 'me', 60, '2026-11-13T08:00:00.000Z');
      pay('s1', 'pho', 'aisha', 'me', 40, '2026-11-13T09:00:00.000Z');
      projectEntries(GROUP, at(5000), accounts('wallet'));
      share(60);
      projectEntries(GROUP, at(5000));
      expect(payback().deleted_at).not.toBeNull();
      addAccount('wallet', NOW);
      share(100);
      projectEntries(GROUP, at(5000));
      expect(payback()).toMatchObject({ amount: 40, to_account_id: 'bank', deleted_at: null });
    });

    it('what the user paid from it waits for an account', () => {
      addBill('taxi', 'aisha', 60);
      pay('t1', 'taxi', 'me', 'aisha', 20, '2026-11-13T08:00:00.000Z');
      projectEntries(GROUP, env, { hints: { accounts: new Map([['t1', 'wallet']]) } });
      groupRows.softDeleteExpense(GROUP, 'taxi', 'u-aisha');
      projectEntries(GROUP, env);
      addAccount('wallet', NOW);
      app.connection.exec('UPDATE album_expenses SET deleted_at = NULL');
      projectEntries(GROUP, env);
      expect(tx('taxi')).toMatchObject({ amount: 20, account_id: null, deleted_at: null });
    });
  });

  it('is left alone while its account is still on its way to this phone', () => {
    paidBack();
    const before = payback();
    const without = (missing: string): GroupEnv => ({
      ...at(4000),
      currencyOf: (id) => (id === missing ? null : at(4000).currencyOf(id)),
    });
    groupRows.updateMember(GROUP, 'aisha', { name: 'Ash' });
    for (const id of ['wallet', 'dong']) {
      projectEntries(GROUP, without(id));
      expect(payback()).toEqual(before);
    }
    projectEntries(GROUP, at(4000));
    expect(payback()).toEqual(before);
    expect(tx('pho:t:s1').note).toBe('Ash: Pho');
  });
});

describe('paybackAccountFor', () => {
  const currencies: Record<string, string> = { bank: 'MYR', wallet: 'VND', usd: 'USD' };
  const withPaidTo = (id: string | null) => ({
    currencyOf: (account: string) => currencies[account] ?? null,
    defaultPaybackAccountId: id,
  });

  it('is "paid to" when it holds the bill\'s currency', () => {
    expect(paybackAccountFor(withPaidTo('bank'), 'MYR', 'wallet')).toBe('bank');
  });

  it("is the bill's own account when only that one holds the bill's currency", () => {
    expect(paybackAccountFor(withPaidTo('bank'), 'VND', 'wallet')).toBe('wallet');
    // The "paid to" account written on the share by default gives way too.
    expect(paybackAccountFor(withPaidTo('bank'), 'VND', 'wallet', 'bank')).toBe('wallet');
  });

  it('keeps "paid to" when neither holds the bill\'s currency', () => {
    expect(paybackAccountFor(withPaidTo('bank'), 'THB', 'usd')).toBe('bank');
  });

  it('keeps an account the share names that is not "paid to"', () => {
    expect(paybackAccountFor(withPaidTo('bank'), 'VND', 'wallet', 'usd')).toBe('usd');
  });

  it('is the bill\'s own account without a "paid to" one', () => {
    expect(paybackAccountFor(withPaidTo(null), 'VND', 'wallet')).toBe('wallet');
  });
});

describe('one album per entry', () => {
  it('takes a group’s bill back from another album it was put in, and files it by the bill', () => {
    app.connection.exec(`
      INSERT INTO albums (id, ledger_id, name, sort_order, created_at, updated_at)
        VALUES ('tokyo', 'default', 'Tokyo', 1, '${NOW}', '${NOW}');
    `);
    groupRows.upsertExpense({
      id: 'taxi',
      groupId: GROUP,
      date: '2026-11-12',
      note: 'Taxi',
      amount: 30,
      currency: 'MYR',
      category: 'transport',
      paidBy: 'aisha',
      shares: [
        { memberId: 'me', amount: 15 },
        { memberId: 'aisha', amount: 15 },
      ],
      createdBy: 'u-aisha',
    });
    const categoryFor = jest.fn((category: string) => `mine-${category}`);
    projectGroup(GROUP, { ...env, categoryIdFor: categoryFor });
    expect(tx('taxi')).toMatchObject({ category_id: 'mine-transport' });
    // Another phone of the user's (an older app) put it in Tokyo too.
    app.connection.exec(`
      UPDATE album_transactions SET deleted_at = '${NOW}' WHERE transaction_id = 'taxi';
      INSERT INTO album_transactions (id, album_id, transaction_id, sort_order, created_at, updated_at)
        VALUES ('x', 'tokyo', 'taxi', 0, '${NOW}', '${NOW}');
    `);
    projectGroup(GROUP, { ...env, categoryIdFor: categoryFor });
    expect(albumsRepository.getAllTransactionIdsByAlbum().get(GROUP)).toContain('taxi');
    expect(albumsRepository.getAllTransactionIdsByAlbum().get('tokyo')).toBeUndefined();
    // Its own link row moved to another album: taken back, and then left alone.
    app.connection.exec(
      `UPDATE album_transactions SET album_id = 'tokyo' WHERE id = '${GROUP}:taxi'`,
    );
    projectGroup(GROUP, { ...env, categoryIdFor: categoryFor });
    expect(albumsRepository.getAllTransactionIdsByAlbum().get(GROUP)).toContain('taxi');
    expect(albumsRepository.getAllTransactionIdsByAlbum().get('tokyo')).toBeUndefined();
    expect(projectGroup(GROUP, { ...env, categoryIdFor: categoryFor })).toBe(false);
  });
});

describe('changes to a bill', () => {
  it('follows an edit and the bill’s album category, and goes with the bill', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, env);
    // The category is the group's: the entry is filed under the user's own
    // category for it, whatever was put on the entry here.
    transactionsRepository.update('dinner', { categoryId: 'drinks' });
    addBill('dinner', 'aisha', 120);
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 40, category_id: 'food' });

    // Now the user paid it (saved in the editor, which names the account):
    // the same entry becomes the whole bill.
    addBill('dinner', 'me', 120);
    projectGroup(GROUP, env, { expenseId: 'dinner', hints: { entry: { accountId: 'cash' } } });
    expect(tx('dinner')).toMatchObject({ amount: 120, account_id: 'cash' });
    expect(balances()).toEqual({ Aisha: 40, Ben: 40 });

    groupRows.softDeleteExpense(GROUP, 'dinner', 'u-me');
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([]);
    // And comes back with it.
    addBill('dinner', 'me', 120);
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([{ id: 'dinner', type: 'expense', amount: 120 }]);
    expect(balances()).toEqual({ Aisha: 40, Ben: 40 });
  });

  it('gives a new bill the place the editor picked, kept by later projections', () => {
    addBill('lunch', 'me', 90);
    const place = {
      latitude: 3.1579,
      longitude: 101.7123,
      placeName: 'Suria KLCC',
      placeAddress: 'Lorong Kuda',
      placeId: null,
      placeCategory: null,
    };
    projectGroup(GROUP, env, {
      expenseId: 'lunch',
      hints: { entry: { accountId: 'cash', ...place } },
    });
    const placeOf = (id: string) =>
      app.all('SELECT amount, place_name, latitude FROM transactions WHERE id = ?', id)[0];
    expect(placeOf('lunch')).toMatchObject({ place_name: 'Suria KLCC', latitude: 3.1579 });
    // The place is the user's own, never the group's: an edit from the group keeps it.
    addBill('lunch', 'me', 120);
    projectGroup(GROUP, env);
    expect(placeOf('lunch')).toMatchObject({ amount: 120, place_name: 'Suria KLCC' });
  });

  it('a deleted bill keeps its payments, owed back, and a restore brings it back with them', () => {
    addBill('dinner', 'me');
    pay('s1', 'dinner', 'aisha', 'me', 10, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env);
    groupRows.softDeleteExpense(GROUP, 'dinner', 'u-aisha');
    projectGroup(GROUP, env);
    // The user's side goes with the bill; Aisha's payment stays in the group,
    // where the user now owes it back.
    expect(liveTransactions()).toEqual([]);
    const standing = albumGroupsRepository.listSettlements(GROUP).filter((s) => !s.deletedAt);
    expect(standing.map((s) => s.id)).toEqual(['s1']);
    expect(pairwiseDebts(openShares(albumGroupsRepository.listExpenses(GROUP), standing))).toEqual([
      { from: 'me', to: 'aisha', currency: 'MYR', amount: 10 },
    ]);
    // Restored as it was, on the account it had: the payment counts on it
    // again, paid back into the payback account as before.
    addBill('dinner', 'me', 90, 'u-aisha');
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([
      { id: 'dinner', type: 'expense', amount: 80 },
      { id: 'dinner:t:s1', type: 'transfer', amount: 10 },
    ]);
    expect(tx('dinner')).toMatchObject({ account_id: 'cash' });
    expect(balances()).toEqual({ Aisha: 20, Ben: 30 });
  });

  it('a restored bill keeps the account the user had given it', () => {
    addBill('dinner', 'me', 90, 'u-aisha');
    projectGroup(GROUP, env, { expenseId: 'dinner', hints: { entry: { accountId: 'bank' } } });
    groupRows.softDeleteExpense(GROUP, 'dinner', 'u-aisha');
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([]);
    addBill('dinner', 'me', 90, 'u-aisha');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: 'bank', deleted_at: null });
  });

  it('an edit below what was paid keeps the payment and owes the difference back', () => {
    addBill('dinner', 'me');
    pay('s1', 'dinner', 'aisha', 'me', 30, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env);
    expect(balances()).toEqual({ Aisha: 0, Ben: 30 });
    // Aisha lowers the bill to 60: shares of 20, and she had paid 30.
    addBill('dinner', 'me', 60, 'u-aisha');
    projectGroup(GROUP, env);
    const expenses = albumGroupsRepository.listExpenses(GROUP);
    const payments = albumGroupsRepository.listSettlements(GROUP);
    expect(payments.map((s) => [s.id, s.amount, s.deletedAt])).toEqual([['s1', 30, null]]);
    expect(pairwiseDebts(openShares(expenses, payments))).toEqual([
      { from: 'ben', to: 'me', currency: 'MYR', amount: 20 },
      { from: 'me', to: 'aisha', currency: 'MYR', amount: 10 },
    ]);
    // The user's own side counts her payment up to her new share.
    expect(tx('dinner')).toMatchObject({ amount: 40, account_id: 'cash' });
  });

  it('leaves the user’s own row as another phone of theirs named it', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, env);
    // The same account on a phone in another language.
    expect(projectGroup(GROUP, { ...env, meLabel: '我' })).toBe(false);
    const own = transactionSplitsRepository.listByTransactionId('dinner').find((s) => s.isSelf);
    expect(own?.personName).toBe('Me');
  });

  it('is not the user’s entry when they have no part in it', () => {
    groupRows.upsertExpense({
      id: 'massage',
      groupId: GROUP,
      date: '2026-11-12',
      note: 'Massage',
      amount: 80,
      currency: 'MYR',
      category: 'other',
      paidBy: 'aisha',
      shares: [
        { memberId: 'aisha', amount: 40 },
        { memberId: 'ben', amount: 40 },
      ],
      createdBy: 'u-aisha',
    });
    expect(projectGroup(GROUP, env)).toBe(false);
    expect(liveTransactions()).toEqual([]);
  });

  it('waits until this phone has a member of its own', () => {
    addBill('dinner', 'aisha');
    expect(projectGroup(GROUP, { ...env, userId: 'u-someone-new' })).toBe(false);
    expect(liveTransactions()).toEqual([]);
  });

  it('never writes into an album of another ledger that has the group’s id', () => {
    // A member of a shared ledger knows its albums' ids, and could share a
    // group under one: the group only ever writes into the main ledger.
    app.connection.exec(`UPDATE albums SET ledger_id = 'work' WHERE id = '${GROUP}'`);
    addBill('dinner', 'aisha');
    setActiveLedgerId('work');
    try {
      expect(projectGroup(GROUP, env)).toBe(false);
    } finally {
      setActiveLedgerId(DEFAULT_LEDGER_ID);
    }
    expect(liveTransactions()).toEqual([]);
  });
});

describe('which account a bill is on', () => {
  it('a bill paid by the user that someone else wrote waits on no account until the editor gives it one', () => {
    addBill('dinner', 'me', 90, 'u-aisha');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: null, album_group_id: GROUP });
    // The others still owe the user their shares.
    expect(balances()).toEqual({ Aisha: 30, Ben: 30 });
    // A payback before then lowers the bill, with no transfer yet.
    pay('s1', 'dinner', 'aisha', 'me', 30, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([{ id: 'dinner', type: 'expense', amount: 60 }]);
    expect(projectGroup(GROUP, env)).toBe(false);

    // Given one from the editor: the account it left, and the payback's
    // transfer to the payback account follows.
    projectGroup(GROUP, env, { expenseId: 'dinner', hints: { entry: { accountId: 'cash' } } });
    expect(tx('dinner')).toMatchObject({ amount: 60, account_id: 'cash' });
    expect(tx('dinner:t:s1')).toMatchObject({ from_account_id: 'cash', to_account_id: 'bank' });
    // An edit someone else makes later keeps the account the user gave it.
    addBill('dinner', 'me', 120, 'u-aisha');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: 'cash' });
  });

  it('a bill the user saved from another phone of theirs waits for the account it has there', () => {
    addBill('dinner', 'me', 90, 'u-me');
    projectEntries(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: null });
  });

  it('an entry that went missing takes its account from the transfers its paybacks made', () => {
    addBill('dinner', 'me', 90, 'u-me');
    projectEntries(GROUP, env, { expenseId: 'dinner', hints: { entry: { accountId: 'wallet' } } });
    pay('s1', 'dinner', 'aisha', 'me', 30, '2026-11-13T08:00:00.000Z');
    projectEntries(GROUP, env, { hints: { accounts: new Map([['s1', 'cash']]) } });
    app.connection.exec(
      `DELETE FROM transaction_splits; DELETE FROM transactions WHERE id = 'dinner'`,
    );
    projectEntries(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 60, account_id: 'wallet' });
    expect(tx('dinner:t:s1')).toMatchObject({ from_account_id: 'wallet', to_account_id: 'cash' });
    expect(projectEntries(GROUP, env)).toBe(false);
  });

  it('turned into one the user paid by someone else, it waits for the account too', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, env);
    addBill('dinner', 'me', 90, 'u-aisha');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: null });
  });

  it('a change the user made on another phone waits for that phone’s account, not the default', () => {
    addBill('dinner', 'me', 90, 'u-aisha');
    projectGroup(GROUP, env);
    // Confirmed on the other phone: the group row says the user wrote it
    // last, but the entry's account has not come over yet.
    addBill('dinner', 'me', 90, 'u-me');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ account_id: null });
  });

  it('an account picked in the editor works its account amount out afresh', () => {
    const usd = { ...env, currencyOf: (id: string) => (id === 'usd' ? 'USD' : 'MYR') };
    usd.rateTable = { base: 'MYR', rates: { MYR: 1, USD: 0.25 }, asOfDate: null };
    addBill('dinner', 'me');
    projectGroup(GROUP, usd);
    expect(tx('dinner')).toMatchObject({ account_id: 'cash' });
    projectGroup(GROUP, usd, { expenseId: 'dinner', hints: { entry: { accountId: 'usd' } } });
    expect(
      app.all('SELECT account_id, account_amount FROM transactions WHERE id = ?', 'dinner')[0],
    ).toEqual({ account_id: 'usd', account_amount: 22.5 });
  });

  it('a bill the user adds and pays is on the account the editor picked (rule 4)', () => {
    addBill('dinner', 'me', 90, 'u-me');
    projectGroup(GROUP, env, { expenseId: 'dinner', hints: { entry: { accountId: 'bank' } } });
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: 'bank' });
  });

  it('someone else changing the payer away from the user leaves their share owed, on no account (rule 7)', () => {
    addBill('dinner', 'me', 90, 'u-me');
    projectGroup(GROUP, env, { expenseId: 'dinner', hints: { entry: { accountId: 'bank' } } });
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: 'bank' });
    // Aisha says she paid it after all.
    addBill('dinner', 'aisha', 90, 'u-aisha');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 30, account_id: null });
    expect(balances()).toEqual({ Aisha: -30 });
    // And back to the user: no account until they pick one again.
    addBill('dinner', 'me', 90, 'u-aisha');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: null });
  });

  it('a bill the user adds that someone else paid is their share owed to them, on no account (rule 8)', () => {
    addBill('dinner', 'aisha', 90, 'u-me');
    projectGroup(GROUP, env, { expenseId: 'dinner', hints: { entry: { accountId: 'cash' } } });
    expect(tx('dinner')).toMatchObject({ amount: 30, account_id: null });
    expect(balances()).toEqual({ Aisha: -30 });
  });

  it('a no-account bill counts as spending at once and moves no account (rule 6)', () => {
    addBill('dinner', 'me', 90, 'u-aisha');
    projectGroup(GROUP, env);
    const row = app.all(
      'SELECT type, amount, account_id, reporting_amount, category_id FROM transactions WHERE id = ?',
      'dinner',
    )[0];
    expect(row).toEqual({
      type: 'expense',
      amount: 90,
      account_id: null,
      reporting_amount: 90,
      category_id: 'food',
    });
  });

  it('a payment the user sent lands on no account when someone else recorded it (rule 17)', () => {
    addBill('dinner', 'aisha');
    pay('s1', 'dinner', 'me', 'aisha', 30, '2026-11-13T08:00:00.000Z', 'u-aisha');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 30, account_id: null });
    // The user picks the account it left from: the share remembers it.
    projectGroup(GROUP, env, {
      expenseId: 'dinner',
      hints: { accounts: new Map([['s1', 'bank']]) },
    });
    expect(tx('dinner')).toMatchObject({ amount: 30, account_id: 'bank' });
    expect(balances()).toEqual({ Aisha: 0 });
  });

  it('a payment the user recorded on another phone waits for the account it has there', () => {
    addBill('dinner', 'aisha');
    pay('s1', 'dinner', 'me', 'aisha', 30, '2026-11-13T08:00:00.000Z', 'u-me');
    projectEntries(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 30, account_id: null });
  });

  it('a bill the user only owed on, deleted by someone else, goes', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, env);
    groupRows.softDeleteExpense(GROUP, 'dinner', 'u-aisha');
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([]);
  });
});

describe('simplify group debts', () => {
  it('is off until someone turns it on, for the whole group', () => {
    expect(albumGroupsRepository.simplifiesDebts(GROUP)).toBe(false);
    groupRows.setSimplifyDebts(GROUP, true);
    expect(albumGroupsRepository.simplifiesDebts(GROUP)).toBe(true);
    // One row per group, routed with the group's other rows.
    expect(app.all('SELECT id, ledger_id, simplify_debts FROM album_groups')).toEqual([
      { id: GROUP, ledger_id: GROUP, simplify_debts: 1 },
    ]);
    groupRows.setSimplifyDebts(GROUP, false);
    expect(albumGroupsRepository.simplifiesDebts(GROUP)).toBe(false);
  });

  const add = (id: string, paidBy: string, owes: Record<string, number>) =>
    groupRows.upsertExpense({
      id,
      groupId: GROUP,
      date: '2026-11-12',
      note: id,
      amount: Object.values(owes).reduce((sum, value) => sum + value, 0),
      currency: 'MYR',
      category: 'other',
      paidBy,
      shares: Object.entries(owes).map(([memberId, amount]) => ({ memberId, amount })),
      createdBy: 'u-me',
    });

  it('a debt paid past the user closes both their bills and leaves them even', () => {
    // Aisha owes the user 30; the user owes Ben 30: Aisha pays Ben.
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    projectGroup(GROUP, env);
    expect(balances()).toEqual({ Aisha: 30, Ben: -30 });

    const open = openShares(
      albumGroupsRepository.listExpenses(GROUP),
      albumGroupsRepository.listSettlements(GROUP),
    );
    const simple = simplifyDebts(open);
    expect(simple).toEqual([{ from: 'aisha', to: 'ben', currency: 'MYR', amount: 30 }]);
    // Recorded on Aisha's phone as one act: the user's phone only sees the settlements.
    settleDebt(open, simple[0]).forEach((item, index) =>
      pay(
        `act.${index}`,
        item.expenseId,
        item.from,
        item.to,
        item.amount,
        '2026-11-13T08:00:00.000Z',
      ),
    );
    projectGroup(GROUP, env);
    expect(balances()).toEqual({ Aisha: 0, Ben: 0 });
    // The dinner's share is settled and so is the boat's, but the money only
    // went through the user: 30 in, 30 out, all on the dinner's account. No
    // payback lands in the "paid to" account, and the account comes out even.
    expect(tx('dinner')).toMatchObject({ amount: 30, account_id: 'cash' });
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: 'cash' });
    expect(liveTransactions()).toEqual([
      { id: 'boat', type: 'expense', amount: 30 },
      { id: 'dinner', type: 'expense', amount: 30 },
    ]);
    // Nobody paid the user, so the list shows no payback.
    const list = transactionsRepository.list();
    expect(buildPaybackRows(list, () => 'MYR', env.rateTable)).toEqual([]);
    expect(indexPaybacks(list).size).toBe(0);
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('takes back a payback an older app put in the "paid to" account for money only passed along', () => {
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    // Ming Hui paying chun fei bi along the user's bills, as in Danang: Aisha
    // pays Ben through the user.
    pay('act.0', 'dinner', 'aisha', 'me', 30, '2026-11-13T08:00:00.000Z');
    pay('act.1', 'boat', 'me', 'ben', 30, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env);
    // What an older app left: the dinner's payment landed in the bank, by a transfer.
    transactionsRepository.createWithId('dinner:t:act.0', {
      type: 'transfer',
      amount: 30,
      currency: 'MYR',
      date: '2026-11-13',
      accountId: null,
      fromAccountId: 'cash',
      toAccountId: 'bank',
      categoryId: null,
      note: 'Aisha: dinner',
    });
    app.connection.exec(
      `UPDATE transaction_splits SET payback_account_id = 'bank', paid_transaction_id = 'dinner:t:act.0'
        WHERE settlement_id = 'act.0';
       UPDATE transaction_splits SET payback_account_id = NULL WHERE settlement_id = 'act.1';
       UPDATE transactions SET account_id = NULL WHERE id = 'boat';`,
    );
    expect(projectGroup(GROUP, env)).toBe(true);
    expect(tx('dinner:t:act.0')).toMatchObject({ deleted_at: expect.any(String) });
    expect(
      transactionSplitsRepository
        .listByTransactionId('dinner')
        .filter((split) => split.settlementId === 'act.0')
        .map((split) => [split.paybackAccountId, split.paidTransactionId]),
    ).toEqual([['cash', null]]);
    expect(liveTransactions()).toEqual([
      { id: 'boat', type: 'expense', amount: 30 },
      { id: 'dinner', type: 'expense', amount: 30 },
    ]);
  });

  it('still lands a real payment in the "paid to" account when the act pays the user', () => {
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    // Aisha pays the user 30, and only that: money reached them.
    pay('act.0', 'dinner', 'aisha', 'me', 30, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env);
    expect(tx('dinner:t:act.0')).toMatchObject({
      type: 'transfer',
      amount: 30,
      from_account_id: 'cash',
      to_account_id: 'bank',
    });
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: null });
    expect(indexPaybacks(transactionsRepository.list()).size).toBe(1);
  });
});

describe('an act that both pays the user and has them pay', () => {
  const add = (id: string, paidBy: string, owes: Record<string, number>) =>
    groupRows.upsertExpense({
      id,
      groupId: GROUP,
      date: '2026-11-12',
      note: id,
      amount: Object.values(owes).reduce((sum, value) => sum + value, 0),
      currency: 'MYR',
      category: 'other',
      paidBy,
      shares: Object.entries(owes).map(([memberId, amount]) => ({ memberId, amount })),
      createdBy: 'u-me',
    });
  const at = '2026-11-13T08:00:00.000Z';
  const paybacks = () => indexPaybacks(transactionsRepository.list());
  const splitOf = (billId: string, settlementId: string) =>
    transactionSplitsRepository
      .listByTransactionId(billId)
      .find((split) => split.settlementId === settlementId);

  it('money that reached the user lands in "paid to", and what they paid leaves it too', () => {
    // Aisha owes 30 on the dinner, the user owes her 20 on the boat: she
    // settles up both ways, 10 net to the user.
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'aisha', { aisha: 20, me: 20 });
    pay('act.0', 'dinner', 'aisha', 'me', 30, at);
    pay('act.1', 'boat', 'me', 'aisha', 20, at);
    projectGroup(GROUP, env);
    expect(tx('dinner:t:act.0')).toMatchObject({
      type: 'transfer',
      amount: 30,
      from_account_id: 'cash',
      to_account_id: 'bank',
    });
    // The boat is paid out of the bank, where the 30 landed: bank +10 net.
    expect(tx('boat')).toMatchObject({ amount: 20, account_id: 'bank' });
    expect(paybacks().size).toBe(1);
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('money that only set off what the user paid is no payback, and lands where theirs leaves', () => {
    // The user owes Aisha 30 on the boat, she owes them 20 on the dinner:
    // she records it both ways, 10 net from the user, on an account they
    // have not picked yet.
    add('dinner', 'me', { me: 20, aisha: 20 });
    add('boat', 'aisha', { aisha: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 20, at);
    pay('act.1', 'boat', 'me', 'aisha', 30, at);
    projectGroup(GROUP, env);
    // No transfer into "paid to": the 20 stays on the dinner's own account.
    expect(app.all("SELECT id FROM transactions WHERE type = 'transfer'")).toEqual([]);
    expect(splitOf('dinner', 'act.0')?.paybackAccountId).toBe('cash');
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: null });
    expect(paybacks().size).toBe(0);
    expect(buildPaybackRows(transactionsRepository.list(), () => 'MYR', env.rateTable)).toEqual([]);
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('recorded on this phone, everything goes through the account picked, and stays there', () => {
    add('dinner', 'me', { me: 20, aisha: 20 });
    add('boat', 'aisha', { aisha: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 20, at, 'u-me');
    pay('act.1', 'boat', 'me', 'aisha', 30, at, 'u-me');
    const picked = new Map([
      ['act.0', 'bank'],
      ['act.1', 'bank'],
    ]);
    projectGroup(GROUP, env, { hints: { accounts: picked } });
    // The 20 moves to the bank and the 30 leaves it: bank -10, as paid.
    expect(tx('dinner:t:act.0')).toMatchObject({ amount: 20, to_account_id: 'bank' });
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: 'bank' });
    expect(paybacks().size).toBe(0);
    // A later sync, without the pick, leaves it as it is.
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('a debt between others recorded on this phone keeps the account picked for it', () => {
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 30, at, 'u-me');
    pay('act.1', 'boat', 'me', 'ben', 30, at, 'u-me');
    const picked = new Map([
      ['act.0', 'bank'],
      ['act.1', 'bank'],
    ]);
    projectGroup(GROUP, env, { hints: { accounts: picked } });
    expect(tx('dinner:t:act.0')).toMatchObject({ amount: 30, to_account_id: 'bank' });
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: 'bank' });
    expect(paybacks().size).toBe(0);
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('a debt between others recorded here, with no account to pick, stays where it lands', () => {
    // Aisha pays Ben along the user's bills (Simplify): the user is only the
    // middle, so the sheet offers no account and the act goes on with none.
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 30, at, 'u-me');
    pay('act.1', 'boat', 'me', 'ben', 30, at, 'u-me');
    const none = new Map([
      ['act.0', null],
      ['act.1', null],
    ]);
    projectGroup(GROUP, env, { hints: { accounts: none } });
    // Through the dinner's account, where the 30 came in: nothing moves.
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: 'cash' });
    expect(app.all("SELECT id FROM transactions WHERE type = 'transfer'")).toEqual([]);
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('a part of such a debt on no bill, with no account to pick, waits for one', () => {
    // Aisha owes the user on no bill, the user owes Ben for the boat: the
    // user records Aisha paying Ben, which pays the boat with no account offered.
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('act.0', null, 'aisha', 'me', 30, at, 'u-me');
    pay('act.1', 'boat', 'me', 'ben', 30, at, 'u-me');
    projectGroup(GROUP, env, { hints: { accounts: new Map([['act.1', null]]) } });
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: null });
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('brings one bill in step from the act’s other bills', () => {
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    projectGroup(GROUP, env);
    pay('act.0', 'dinner', 'aisha', 'me', 30, at);
    pay('act.1', 'boat', 'me', 'ben', 30, at);
    // The boat alone, as a sync of one bill does: it still pays from the dinner's account.
    projectGroup(GROUP, env, { expenseId: 'boat' });
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: 'cash' });
    projectGroup(GROUP, env, { expenseId: 'dinner' });
    expect(app.all("SELECT id FROM transactions WHERE type = 'transfer'")).toEqual([]);
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('counts what a payment paid on its share, as the entries show it', () => {
    // 50 on a 30 share: the 20 past it pays nothing on the dinner (it is
    // owed back), so the user got 30 and paid 30.
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 50, at);
    pay('act.1', 'boat', 'me', 'ben', 30, at);
    projectGroup(GROUP, env);
    expect(app.all("SELECT id FROM transactions WHERE type = 'transfer'")).toEqual([]);
    expect(tx('boat')).toMatchObject({ account_id: 'cash' });
    expect(paybacks().size).toBe(0);
  });

  it('a part of the user’s share paid in the act is set off too', () => {
    add('dinner', 'me', { me: 30, aisha: 10 });
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 10, at);
    pay('act.1', 'boat', 'me', 'ben', 10, at);
    projectGroup(GROUP, env);
    expect(app.all("SELECT id FROM transactions WHERE type = 'transfer'")).toEqual([]);
    // The part is an expense of its own, out of the dinner's account.
    expect(tx('boat:x:act.1')).toMatchObject({ type: 'expense', amount: 10, account_id: 'cash' });
    expect(tx('boat')).toMatchObject({ amount: 20, account_id: null });
    expect(paybacks().size).toBe(0);
  });

  it('undone, the act goes from both bills', () => {
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 30, at);
    pay('act.1', 'boat', 'me', 'ben', 30, at);
    projectGroup(GROUP, env);
    groupRows.softDeleteSettlement(GROUP, 'act.0');
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([
      { id: 'boat', type: 'expense', amount: 30 },
      { id: 'dinner', type: 'expense', amount: 60 },
    ]);
    expect(tx('boat')).toMatchObject({ account_id: null });
    expect(balances()).toEqual({ Aisha: 30, Ben: -30 });
  });

  it('an account picked later for one of its payments takes the whole act, and stays', () => {
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 30, at);
    pay('act.1', 'boat', 'me', 'ben', 30, at);
    projectGroup(GROUP, env);
    expect(tx('boat')).toMatchObject({ account_id: 'cash' });
    // The user picks the bank for the boat's payment, as its entry's account
    // picker does: that one bill, with the pick.
    projectGroup(GROUP, env, {
      expenseId: 'boat',
      hints: { accounts: new Map([['act.1', 'bank']]) },
    });
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: 'bank' });
    // The dinner's 30 follows to the bank, so the bank comes out even.
    expect(tx('dinner:t:act.0')).toMatchObject({ amount: 30, to_account_id: 'bank' });
    expect(paybacks().size).toBe(0);
    // A later sync keeps the pick.
    expect(projectGroup(GROUP, env)).toBe(false);
    expect(tx('boat')).toMatchObject({ account_id: 'bank' });
  });

  it('a pick for what the user paid holds when the act paid them more', () => {
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'aisha', { aisha: 20, me: 20 });
    pay('act.0', 'dinner', 'aisha', 'me', 30, at);
    pay('act.1', 'boat', 'me', 'aisha', 20, at);
    projectGroup(GROUP, env);
    expect(tx('boat')).toMatchObject({ account_id: 'bank' });
    projectGroup(GROUP, env, {
      expenseId: 'boat',
      hints: { accounts: new Map([['act.1', 'wallet']]) },
    });
    expect(tx('boat')).toMatchObject({ account_id: 'wallet' });
    expect(tx('dinner:t:act.0')).toMatchObject({ to_account_id: 'wallet' });
    expect(projectGroup(GROUP, env)).toBe(false);
    expect(tx('boat')).toMatchObject({ account_id: 'wallet' });
  });

  it('one payment put on another account since stays there, whatever the rest are on', () => {
    add('dinner', 'me', { me: 50, aisha: 50 });
    add('ticket', 'me', { me: 20, aisha: 20 });
    add('boat', 'aisha', { aisha: 10, me: 10 });
    pay('act.0', 'dinner', 'aisha', 'me', 50, at);
    pay('act.1', 'ticket', 'aisha', 'me', 20, at);
    pay('act.2', 'boat', 'me', 'aisha', 10, at);
    projectGroup(GROUP, env);
    expect(tx('ticket:t:act.1')).toMatchObject({ to_account_id: 'bank' });
    // As the assistant (or another phone) writes it: the share alone.
    app.connection.exec(
      `UPDATE transaction_splits SET payback_account_id = 'wallet' WHERE settlement_id = 'act.1'`,
    );
    projectGroup(GROUP, env);
    expect(tx('ticket:t:act.1')).toMatchObject({ to_account_id: 'wallet', deleted_at: null });
    expect(tx('dinner:t:act.0')).toMatchObject({ to_account_id: 'bank', deleted_at: null });
    expect(tx('boat')).toMatchObject({ account_id: 'bank' });
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('and so does one of an act that left the user even or paying', () => {
    for (const [group, out] of [
      ['even', 70],
      ['paying', 100],
    ] as const) {
      add(`dinner-${group}`, 'me', { me: 50, aisha: 50 });
      add(`ticket-${group}`, 'me', { me: 20, aisha: 20 });
      add(`boat-${group}`, 'aisha', { aisha: out, me: out });
      pay(`${group}.0`, `dinner-${group}`, 'aisha', 'me', 50, at);
      pay(`${group}.1`, `ticket-${group}`, 'aisha', 'me', 20, at);
      pay(`${group}.2`, `boat-${group}`, 'me', 'aisha', out, at);
      const all = [0, 1, 2].map((part) => [`${group}.${part}`, 'bank'] as const);
      projectGroup(GROUP, env, { hints: { accounts: new Map(all) } });
      app.connection.exec(
        `UPDATE transaction_splits SET payback_account_id = 'wallet' WHERE settlement_id = '${group}.1'`,
      );
      projectGroup(GROUP, env);
      expect(tx(`ticket-${group}:t:${group}.1`)).toMatchObject({ to_account_id: 'wallet' });
      expect(tx(`dinner-${group}:t:${group}.0`)).toMatchObject({ to_account_id: 'bank' });
      expect(tx(`boat-${group}`)).toMatchObject({ account_id: 'bank' });
      expect(projectGroup(GROUP, env)).toBe(false);
    }
  });

  it('and one whose bill has to be written again, by the transfer it left', () => {
    add('dinner', 'me', { me: 50, aisha: 50 });
    add('ticket', 'me', { me: 20, aisha: 20 });
    add('boat', 'aisha', { aisha: 10, me: 10 });
    pay('act.0', 'dinner', 'aisha', 'me', 50, at);
    pay('act.1', 'ticket', 'aisha', 'me', 20, at);
    pay('act.2', 'boat', 'me', 'aisha', 10, at);
    projectGroup(GROUP, env);
    app.connection.exec(
      `UPDATE transaction_splits SET payback_account_id = 'cash' WHERE settlement_id = 'act.1'`,
    );
    projectGroup(GROUP, env);
    app.connection.exec(`
      DELETE FROM transaction_splits WHERE transaction_id = 'dinner';
      DELETE FROM transactions WHERE id = 'dinner';`);
    for (let sync = 0; sync < 2; sync += 1) {
      projectGroup(GROUP, env);
      expect(tx('dinner:t:act.0')).toMatchObject({ to_account_id: 'bank', deleted_at: null });
      expect(tx('dinner')).toMatchObject({ account_id: 'cash' });
    }
  });

  it('and one whose bill was raised, so that it no longer pays its whole share', () => {
    add('dinner', 'me', { me: 50, aisha: 50 });
    add('boat', 'aisha', { aisha: 10, me: 10 });
    pay('act.0', 'dinner', 'aisha', 'me', 50, at);
    pay('act.1', 'boat', 'me', 'aisha', 10, at);
    projectGroup(GROUP, env);
    app.connection.exec(
      "UPDATE transactions SET created_at = '2026-01-01T00:00:00.000Z' WHERE id = 'dinner:t:act.0'",
    );
    add('dinner', 'me', { me: 60, aisha: 60 });
    projectGroup(GROUP, env);
    app.connection.exec(
      `UPDATE transaction_splits SET payback_account_id = 'wallet' WHERE settlement_id = 'act.0'`,
    );
    projectGroup(GROUP, env);
    expect(tx('dinner:t:act.0')).toMatchObject({ amount: 50, to_account_id: 'wallet' });
    expect(projectGroup(GROUP, env)).toBe(false);
  });

  it('prefers an account over none when as much came in on each', () => {
    add('dinner', 'me', { me: 15, aisha: 15 });
    // A bill someone else says the user paid waits on no account.
    groupRows.upsertExpense({
      id: 'lunch',
      groupId: GROUP,
      date: '2026-11-12',
      note: 'lunch',
      amount: 30,
      currency: 'MYR',
      category: 'other',
      paidBy: 'me',
      shares: [
        { memberId: 'me', amount: 15 },
        { memberId: 'aisha', amount: 15 },
      ],
      createdBy: 'u-aisha',
    });
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 15, at);
    pay('act.1', 'lunch', 'aisha', 'me', 15, at);
    pay('act.2', 'boat', 'me', 'ben', 30, at);
    projectGroup(GROUP, env);
    expect(tx('lunch')).toMatchObject({ account_id: null });
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: 'cash' });
  });

  it('mends what an older app left with no "paid to" account: what went out on none', () => {
    const noPaidTo = { ...env, defaultPaybackAccountId: null };
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('act.0', 'dinner', 'aisha', 'me', 30, at);
    pay('act.1', 'boat', 'me', 'ben', 30, at);
    projectGroup(GROUP, noPaidTo);
    // As an older app left it: the 30 in on the dinner's account, the 30
    // out on none, so the account reads 30 better off than it is.
    app.connection.exec(
      `UPDATE transaction_splits SET payback_account_id = NULL WHERE settlement_id = 'act.1';
       UPDATE transactions SET account_id = NULL WHERE id = 'boat';`,
    );
    expect(projectGroup(GROUP, noPaidTo)).toBe(true);
    expect(tx('boat')).toMatchObject({ amount: 30, account_id: 'cash' });
    expect(projectGroup(GROUP, noPaidTo)).toBe(false);
  });

  it('a debt paid in parts, as one too big for a write is, sets off part by part', () => {
    // Aisha owes the user 15 on each of two dinners, the user owes Ben 30:
    // Aisha pays Ben through the user, two rows at a time.
    add('dinner1', 'me', { me: 15, aisha: 15 });
    add('dinner2', 'me', { me: 15, aisha: 15 });
    add('boat', 'ben', { ben: 30, me: 30 });
    projectGroup(GROUP, env);
    for (let part = 0; part < 5; part += 1) {
      const open = openShares(
        albumGroupsRepository.listExpenses(GROUP),
        albumGroupsRepository.listSettlements(GROUP),
      );
      const debt = simplifyDebts(open).find((item) => item.from === 'aisha' && item.to === 'ben');
      if (!debt) break;
      const rows = settleDebt(open, debt, { maxRows: 2 });
      if (!rows.length) break;
      rows.forEach((row, index) =>
        pay(`part${part}.${index}`, row.expenseId, row.from, row.to, row.amount, at),
      );
    }
    expect(
      simplifyDebts(
        openShares(
          albumGroupsRepository.listExpenses(GROUP),
          albumGroupsRepository.listSettlements(GROUP),
        ),
      ),
    ).toEqual([]);
    // Each part went through the user and back out: none of it is a payback.
    projectGroup(GROUP, env);
    expect(app.all("SELECT id FROM transactions WHERE type = 'transfer'")).toEqual([]);
    expect(paybacks().size).toBe(0);
    expect(tx('boat')).toMatchObject({ account_id: 'cash' });
    // The first part paid half the user's share: its own expense, out of the same account.
    expect(
      app.all(
        "SELECT amount, account_id FROM transactions WHERE id LIKE 'boat:x:%' AND deleted_at IS NULL",
      ),
    ).toEqual([{ amount: 15, account_id: 'cash' }]);
  });

  it('a payment on its own, not one of an act, is never set off', () => {
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    pay('solo-in', 'dinner', 'aisha', 'me', 30, at);
    pay('solo-out', 'boat', 'me', 'ben', 30, at);
    projectGroup(GROUP, env);
    expect(tx('dinner:t:solo-in')).toMatchObject({ to_account_id: 'bank' });
    expect(tx('boat')).toMatchObject({ account_id: null });
  });
});

describe('payments recorded as one act', () => {
  const add = (id: string, paidBy: string, owes: Record<string, number>) =>
    groupRows.upsertExpense({
      id,
      groupId: GROUP,
      date: '2026-11-12',
      note: id,
      amount: Object.values(owes).reduce((sum, value) => sum + value, 0),
      currency: 'MYR',
      category: 'other',
      paidBy,
      shares: Object.entries(owes).map(([memberId, amount]) => ({ memberId, amount })),
      createdBy: 'u-me',
    });
  const live = () => albumGroupsRepository.listSettlements(GROUP).filter((s) => !s.deletedAt);

  it('undoing one of them undoes them all, so nobody’s total moves', () => {
    add('dinner', 'me', { me: 30, aisha: 30 });
    add('boat', 'ben', { ben: 30, me: 30 });
    const [first, second] = groupRows.createSettlements(
      GROUP,
      [
        { expenseId: 'dinner', fromMember: 'aisha', toMember: 'me', amount: 30, currency: 'MYR' },
        { expenseId: 'boat', fromMember: 'me', toMember: 'ben', amount: 30, currency: 'MYR' },
      ],
      { date: '2026-11-13', createdBy: 'u-aisha' },
    );
    projectGroup(GROUP, env);
    expect(balances()).toEqual({ Aisha: 0, Ben: 0 });
    // Undone from the dinner alone: the boat's goes with it.
    groupRows.softDeleteSettlement(GROUP, first);
    expect(live()).toEqual([]);
    expect(second.split('.')[0]).toBe(first.split('.')[0]);
    projectGroup(GROUP, env);
    expect(balances()).toEqual({ Aisha: 30, Ben: -30 });
    // A payment on its own is undone on its own.
    pay('solo', 'dinner', 'aisha', 'me', 5, '2026-11-13T08:00:00.000Z');
    pay('other', 'boat', 'me', 'ben', 5, '2026-11-13T09:00:00.000Z');
    groupRows.softDeleteSettlement(GROUP, 'solo');
    expect(live().map((s) => s.id)).toEqual(['other']);
  });

  it('closes a group that has come out even, only with Simplify on', () => {
    // A circle: Aisha owes the user, the user owes Ben, Ben owes Aisha.
    add('dinner', 'me', { aisha: 10 });
    add('boat', 'ben', { me: 10 });
    add('taxi', 'aisha', { ben: 10 });
    projectGroup(GROUP, env);
    expect(closeEven()).toBe(false);
    groupRows.setSimplifyDebts(GROUP, true);
    expect(closeEven()).toBe(true);
    projectGroup(GROUP, env);
    expect(balances()).toEqual({ Aisha: 0, Ben: 0 });
    // Nobody paid anybody: nothing lands in "paid to", and the boat is paid
    // out of the dinner's account, which comes out even.
    expect(app.all("SELECT id FROM transactions WHERE type = 'transfer'")).toEqual([]);
    expect(tx('boat')).toMatchObject({ amount: 10, account_id: 'cash' });
    expect(indexPaybacks(transactionsRepository.list()).size).toBe(0);
    expect(live()).toHaveLength(3);
    // Nothing left to close; and a group with a real debt is left alone.
    expect(closeEven()).toBe(false);
    add('hotel', 'me', { me: 50, ben: 50 });
    expect(closeEven()).toBe(false);
  });
});

describe('sharing and its end', () => {
  it('brings back an album deleted here when it is joined again', () => {
    app.connection.exec(`UPDATE albums SET deleted_at = '${NOW}' WHERE id = '${GROUP}'`);
    expect(isAlbumDeleted(GROUP)).toBe(true);
    ensureLocalAlbum({ ledgerId: GROUP, name: 'Bali trip' });
    expect(isAlbumDeleted(GROUP)).toBe(false);
    expect(albumLedgerId(GROUP)).toBe('default');
    expect(app.all('SELECT COUNT(*) AS n FROM albums')[0].n).toBe(1);
  });

  it('puts a joined album in the main ledger, whichever ledger is open', () => {
    setActiveLedgerId('work');
    try {
      ensureLocalAlbum({ ledgerId: 'tokyo', name: 'Tokyo' });
    } finally {
      setActiveLedgerId(DEFAULT_LEDGER_ID);
    }
    expect(albumLedgerId('tokyo')).toBe(DEFAULT_LEDGER_ID);
    // A shared album needs the main ledger to be the user's alone.
    expect(mainLedgerTakesSharedAlbums()).toBe(true);
    saveSharedLedger({
      ledgerId: DEFAULT_LEDGER_ID,
      shareId: 'share-main',
      role: 'owner',
      name: 'Main',
      ownerName: 'Nelson',
      memberCount: 2,
      active: true,
      userId: 'u-me',
      ownerUserId: 'u-me',
      kind: 'ledger',
    });
    expect(mainLedgerTakesSharedAlbums()).toBe(false);
    removeSharedLedger(DEFAULT_LEDGER_ID);
  });

  it('gives the album back as the user’s own when sharing ends', () => {
    addBill('dinner', 'me');
    projectGroup(GROUP, env);
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    expect(app.all('SELECT COUNT(*) AS n FROM album_expenses')[0].n).toBe(0);
    expect(app.all('SELECT COUNT(*) AS n FROM album_members')[0].n).toBe(0);
    expect(tx('dinner').album_group_id).toBeNull();
    // The entries stay, as ordinary split bills.
    expect(balances()).toEqual({ Aisha: 30, Ben: 30 });
  });

  it('keeps the album, archived and read-only, when sharing ends, until the user is back in it', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, env);
    expect(app.all('SELECT album_category FROM transactions WHERE id = ?', 'dinner')).toEqual([
      { album_category: 'food' },
    ]);
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    const album = () => albumsRepository.getById(GROUP)!;
    expect(album()).toMatchObject({ isActive: false, deletedAt: null });
    expect(album().shareEndedAt).toBeTruthy();
    expect(album().archivedAt).toBe(album().shareEndedAt);
    // The entry keeps its album category, so the album's breakdown stays as it was.
    expect(app.all('SELECT album_category FROM transactions WHERE id = ?', 'dinner')).toEqual([
      { album_category: 'food' },
    ]);
    // Read-only: nothing is added, taken out, unarchived or made active.
    expect(albumsRepository.isFrozen(GROUP)).toBe(true);
    transactionsRepository.create({
      id: 'mine',
      type: 'expense',
      amount: 5,
      currency: 'MYR',
      date: '2026-11-12',
      accountId: 'cash',
    } as Parameters<typeof transactionsRepository.create>[0]);
    albumsRepository.addTransactions(GROUP, ['mine']);
    albumsRepository.removeTransactions(GROUP, ['dinner']);
    albumsRepository.setArchived(GROUP, false);
    albumsRepository.setActive(GROUP);
    expect(album()).toMatchObject({ deletedAt: null, isActive: false });
    expect(album().archivedAt).toBeTruthy();
    expect(albumsRepository.getTransactionIds(GROUP)).toEqual(['dinner']);
    // Its bills stay where they are: not put in another album either.
    app.connection.exec(`
      INSERT INTO albums (id, ledger_id, name, sort_order, created_at, updated_at)
        VALUES ('tokyo', 'default', 'Tokyo', 1, '${NOW}', '${NOW}');
    `);
    albumsRepository.addTransactions('tokyo', ['dinner']);
    expect(albumsRepository.getTransactionIds('tokyo')).toEqual([]);

    // Back in it (signed in or joined again): no longer frozen, out of Archived.
    saveAlbumShare();
    ensureLocalAlbum({ ledgerId: GROUP, name: 'Bali trip' });
    expect(album()).toMatchObject({ shareEndedAt: null, archivedAt: null });
    expect(albumsRepository.isFrozen(GROUP)).toBe(false);
  });

  it('deletes an album the user is no longer in: its entries go back under their own categories', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, env);
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    const albumCategory = (id: string) =>
      app.all('SELECT album_category FROM transactions WHERE id = ?', id)[0].album_category;
    expect(albumCategory('dinner')).toBe('food');
    albumsRepository.softDelete(GROUP);
    expect(isAlbumDeleted(GROUP)).toBe(true);
    // The entry stays, under the user's own category, in no album: it can
    // go in another album now. What the user still owed on it went with the
    // group, so nothing is left on the Balances page.
    expect(tx('dinner')).toMatchObject({ deleted_at: null, category_id: 'food', amount: 30 });
    expect(albumCategory('dinner')).toBeNull();
    expect(balances()).toEqual({});
    app.connection.exec(`
      INSERT INTO albums (id, ledger_id, name, sort_order, created_at, updated_at)
        VALUES ('tokyo', 'default', 'Tokyo', 1, '${NOW}', '${NOW}');
    `);
    albumsRepository.addTransactions('tokyo', ['dinner']);
    expect(albumsRepository.getTransactionIds('tokyo')).toEqual(['dinner']);
    albumsRepository.removeTransactions('tokyo', ['dinner']);

    // Joined again: the album comes back with its entry, under the album category.
    saveAlbumShare();
    addBill('dinner', 'aisha');
    ensureLocalAlbum({ ledgerId: GROUP, name: 'Bali trip' });
    projectGroup(GROUP, env);
    expect(albumsRepository.getById(GROUP)).toMatchObject({
      deletedAt: null,
      shareEndedAt: null,
      archivedAt: null,
    });
    expect(albumsRepository.getTransactionIds(GROUP)).toEqual(['dinner']);
    expect(albumCategory('dinner')).toBe('food');
    // And with it what the user owes.
    expect(balances()).toEqual({ Aisha: -30 });
  });

  it('takes a deleted album’s debts off Balances, both ways, and keeps what was paid', () => {
    addBill('dinner', 'me');
    addBill('lunch', 'aisha', 60);
    // Ben paid back 10 of his 30 on dinner; Aisha all of hers.
    pay('s1', 'dinner', 'ben', 'me', 10, '2026-11-13T08:00:00.000Z');
    pay('s2', 'dinner', 'aisha', 'me', 30, '2026-11-13T09:00:00.000Z');
    projectGroup(GROUP, env);
    expect(balances()).toEqual({ Aisha: -20, Ben: 20 });
    const before = liveTransactions();
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    // Left, not deleted: the debts are the user's own, on the Balances page.
    expect(balances()).toEqual({ Aisha: -20, Ben: 20 });

    albumsRepository.softDelete(GROUP);
    // Settled with both: only the payments made are left, as history.
    expect(balances()).toEqual({ Aisha: 0, Ben: 0 });
    // Nothing the user spent or got back changes: the same entries, the same amounts.
    expect(liveTransactions()).toEqual(before);
    const live = (id: string) =>
      transactionSplitsRepository
        .listByTransactionId(id)
        .map(({ isSelf, amount, paidAt, partOfSplitId, albumMemberId }) => ({
          isSelf,
          amount,
          paid: !!paidAt,
          part: !!partOfSplitId,
          albumMemberId,
        }));
    // Dinner: the user's share, Aisha's paid share, and Ben's payment, now
    // the first row of what is left of his share.
    expect(live('dinner')).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ isSelf: true }),
        { isSelf: false, amount: 30, paid: true, part: false, albumMemberId: 'aisha' },
        { isSelf: false, amount: 10, paid: true, part: false, albumMemberId: 'ben' },
      ]),
    );
    expect(live('dinner')).toHaveLength(3);
    // Lunch, which Aisha paid: only the user's own share is left.
    expect(live('lunch')).toEqual([expect.objectContaining({ isSelf: true, amount: 20 })]);
  });

  it('brings a deleted album’s debts back whole when it is joined again after part payments', () => {
    // The user paid dinner, Ben paid 10 of his 30 back; Aisha paid lunch and
    // the user paid her 5 of their 20.
    addBill('dinner', 'me');
    addBill('lunch', 'aisha', 60);
    pay('s1', 'dinner', 'ben', 'me', 10, '2026-11-13T08:00:00.000Z');
    pay('s2', 'lunch', 'me', 'aisha', 5, '2026-11-13T09:00:00.000Z', 'u-me');
    projectGroup(GROUP, env);
    const before = balances();
    const rows = (id: string) =>
      app.all(
        `SELECT id, amount, share_amount, paid_at IS NOT NULL AS paid, part_of_split_id
         FROM transaction_splits WHERE transaction_id = ? AND deleted_at IS NULL ORDER BY id`,
        id,
      );
    const dinner = rows('dinner');
    const lunch = rows('lunch');
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    albumsRepository.softDelete(GROUP);

    saveAlbumShare();
    addBill('dinner', 'me');
    addBill('lunch', 'aisha', 60);
    pay('s1', 'dinner', 'ben', 'me', 10, '2026-11-13T08:00:00.000Z');
    pay('s2', 'lunch', 'me', 'aisha', 5, '2026-11-13T09:00:00.000Z', 'u-me');
    ensureLocalAlbum({ ledgerId: GROUP, name: 'Bali trip' });
    projectGroup(GROUP, env);
    // Ben still owes 20, each payment is a part of its share again, and none
    // is a part of itself.
    expect(balances()).toEqual(before);
    expect(rows('dinner')).toEqual(dinner);
    expect(rows('lunch')).toEqual(lunch);
  });

  it('takes the debts off Balances of an album deleted on another phone of the user’s', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, env);
    app.connection.exec(`
      UPDATE albums SET deleted_at = '${NOW}' WHERE id = '${GROUP}';
      UPDATE album_transactions SET deleted_at = '${NOW}' WHERE album_id = '${GROUP}';
    `);
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    expect(tx('dinner')).toMatchObject({ deleted_at: null, amount: 30 });
    expect(balances()).toEqual({});
  });

  it('keeps the splits of the user’s own album when it is deleted', () => {
    transactionsRepository.createWithId('taxi', {
      type: 'expense',
      amount: 40,
      currency: 'MYR',
      date: '2026-11-12',
      accountId: 'cash',
    } as Parameters<typeof transactionsRepository.create>[0]);
    app.connection.exec(`
      INSERT INTO albums (id, ledger_id, name, sort_order, created_at, updated_at)
        VALUES ('tokyo', 'default', 'Tokyo', 1, '${NOW}', '${NOW}');
      INSERT INTO album_transactions (id, album_id, transaction_id, sort_order, created_at, updated_at)
        VALUES ('tokyo-link', 'tokyo', 'taxi', 0, '${NOW}', '${NOW}');
      INSERT INTO transaction_splits (id, transaction_id, person_name, amount, is_self, sort_order, created_at, updated_at)
        VALUES ('taxi-me', 'taxi', NULL, 20, 1, 0, '${NOW}', '${NOW}'),
               ('taxi-sam', 'taxi', 'Sam', 20, 0, 1, '${NOW}', '${NOW}');
    `);
    albumsRepository.softDelete('tokyo');
    expect(balances()).toEqual({ Sam: 20 });
  });

  it('keeps an entry another album holds when the album it came from is deleted', () => {
    addBill('dinner', 'me');
    projectGroup(GROUP, env);
    transactionsRepository.createWithId('taxi', {
      type: 'expense',
      amount: 5,
      currency: 'MYR',
      date: '2026-11-12',
      accountId: 'cash',
    } as Parameters<typeof transactionsRepository.create>[0]);
    app.connection.exec(`
      UPDATE transactions SET album_category = 'transport' WHERE id = 'taxi';
      INSERT INTO albums (id, ledger_id, name, sort_order, created_at, updated_at)
        VALUES ('tokyo', 'default', 'Tokyo', 1, '${NOW}', '${NOW}');
      INSERT INTO album_transactions (id, album_id, transaction_id, sort_order, created_at, updated_at, deleted_at)
        VALUES ('old-link', '${GROUP}', 'taxi', 0, '${NOW}', '${NOW}', '${NOW}'),
               ('tokyo-link', 'tokyo', 'taxi', 0, '${NOW}', '${NOW}', NULL);
    `);
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    albumsRepository.softDelete(GROUP);
    // Only the entries the deleted album held lose their album category.
    expect(app.all("SELECT album_category FROM transactions WHERE id = 'dinner'")).toEqual([
      { album_category: null },
    ]);
    expect(app.all("SELECT album_category FROM transactions WHERE id = 'taxi'")).toEqual([
      { album_category: 'transport' },
    ]);
  });

  it('lets go of an album deleted on another phone of the user’s, under their own categories', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, env);
    // The other phone's deletion came down before this phone let the group go.
    app.connection.exec(`
      UPDATE albums SET deleted_at = '${NOW}' WHERE id = '${GROUP}';
      UPDATE album_transactions SET deleted_at = '${NOW}' WHERE album_id = '${GROUP}';
    `);
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    // Deleted, it is not frozen as well.
    expect(app.all('SELECT share_ended_at FROM albums WHERE id = ?', GROUP)).toEqual([
      { share_ended_at: null },
    ]);
    expect(tx('dinner')).toMatchObject({ album_group_id: null, deleted_at: null });
    expect(app.all("SELECT album_category FROM transactions WHERE id = 'dinner'")).toEqual([
      { album_category: null },
    ]);
    expect(app.all('SELECT COUNT(*) AS n FROM album_expenses')[0].n).toBe(0);
  });

  it('leaves an album the user archived themselves in Archived when they are back in it', () => {
    albumsRepository.setArchived(GROUP, true);
    const archivedAt = albumsRepository.getById(GROUP)!.archivedAt;
    expect(archivedAt).toBeTruthy();
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    expect(albumsRepository.getById(GROUP)!.archivedAt).toBe(archivedAt);
    saveAlbumShare();
    ensureLocalAlbum({ ledgerId: GROUP, name: 'Bali trip' });
    expect(albumsRepository.getById(GROUP)).toMatchObject({ shareEndedAt: null, archivedAt });
  });

  it('archives and unarchives an album; an archived one is never the active album', () => {
    expect(albumsRepository.getById(GROUP)!.isActive).toBe(true);
    albumsRepository.setArchived(GROUP, true);
    expect(albumsRepository.getById(GROUP)!.isActive).toBe(false);
    albumsRepository.setActive(GROUP);
    expect(albumsRepository.getActiveId()).toBeNull();
    albumsRepository.setArchived(GROUP, false);
    expect(albumsRepository.getById(GROUP)!.archivedAt).toBeNull();
    albumsRepository.setActive(GROUP);
    expect(albumsRepository.getActiveId()).toBe(GROUP);
  });

  it('takes the user’s entries back into the album when an older app deleted it and they join again', () => {
    addBill('dinner', 'me');
    projectGroup(GROUP, env);
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    // An older app of the user's deleted it, with its links, at one time.
    app.connection.exec(`
      UPDATE albums SET deleted_at = '${NOW}' WHERE id = '${GROUP}';
      UPDATE album_transactions SET deleted_at = '${NOW}' WHERE album_id = '${GROUP}';
    `);
    // Joined again: the group's rows come back with the share.
    saveAlbumShare();
    addBill('dinner', 'me');
    ensureLocalAlbum({ ledgerId: GROUP, name: 'Bali trip' });
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ album_group_id: GROUP, deleted_at: null });
    expect(
      app.all(
        'SELECT COUNT(*) AS n FROM album_transactions WHERE album_id = ? AND transaction_id = ? AND deleted_at IS NULL',
        GROUP,
        'dinner',
      )[0].n,
    ).toBe(1);
  });
});

// Anyone in a shared album writes its group's rows straight into the group's
// database, so every row is read as if someone hostile wrote it.
describe('rows another member wrote are not trusted', () => {
  const rawBill = (id: string, fields: { amount?: string; date?: string; shares?: string }) =>
    app.connection.exec(`
      INSERT INTO album_expenses (id, ledger_id, date, note, amount, currency, paid_by, shares_json, created_at, updated_at)
        VALUES ('${id}', '${GROUP}', '${fields.date ?? '2026-11-12'}', 'Dinner', ${fields.amount ?? '90'}, 'MYR', 'aisha',
          '${fields.shares ?? '[{"memberId":"me","amount":30},{"memberId":"aisha","amount":60}]'}', '${NOW}', '${NOW}');
    `);
  const addOwnIncome = () =>
    app.connection.exec(`
      INSERT INTO transactions (id, ledger_id, type, amount, currency, reporting_currency, reporting_amount, fx_rate, date, account_id, category_id, note, created_at, updated_at)
        VALUES ('salary', 'default', 'income', 5000, 'MYR', 'MYR', 5000, 1, '2026-11-01', 'bank', 'pay', 'Salary', '${NOW}', '${NOW}');
    `);

  it('a bill named after one of the user’s own entries leaves that entry alone', () => {
    addOwnIncome();
    rawBill('salary', {});
    expect(projectGroup(GROUP, env)).toBe(false);
    expect(tx('salary')).toMatchObject({ type: 'income', amount: 5000, album_group_id: null });
    expect(transactionSplitsRepository.listByTransactionId('salary')).toEqual([]);
    // Nor does deleting that bill take the entry with it.
    groupRows.softDeleteExpense(GROUP, 'salary', 'u-aisha');
    expect(projectGroup(GROUP, env)).toBe(false);
    expect(tx('salary')).toMatchObject({ amount: 5000, deleted_at: null });
  });

  it('a group joined again takes back the entries it left in the album', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, env);
    // Left: the entry stays, as the user's own, in the album.
    app.connection.exec(`UPDATE transactions SET album_group_id = NULL WHERE id = 'dinner'`);
    expect(projectGroup(GROUP, env)).toBe(true);
    expect(tx('dinner')).toMatchObject({ amount: 30, album_group_id: GROUP });
    expect(liveTransactions().map((row) => row.id)).toEqual(['dinner']);
  });

  it('leaves out rows this app would never have written, and settles', () => {
    addBill('dinner', 'aisha');
    rawBill('text-amount', { amount: `'abc'` });
    rawBill('huge', { amount: '1e308' });
    rawBill('negative', { amount: '-5' });
    rawBill('no-day', { date: '9999-99-99' });
    rawBill('odd%id', {});
    rawBill('huge-share', { shares: '[{"memberId":"me","amount":1e308}]' });
    rawBill('not-json', { shares: 'nope' });
    // A day stamped with a time (a balance adjustment) is read as its day.
    rawBill('stamped', { date: '2026-11-12T08:00:00.000Z' });
    // A share of somebody who is not in the group is dropped; the bill stays.
    rawBill('stranger', {
      shares: '[{"memberId":"me","amount":30},{"memberId":"ghost","amount":60}]',
    });
    app.connection.exec(`
      INSERT INTO album_members (id, ledger_id, name, sort_order, created_at, updated_at)
        VALUES ('blank', '${GROUP}', '   ', 9, '${NOW}', '${NOW}');
      INSERT INTO album_settlements (id, ledger_id, expense_id, from_member, to_member, amount, currency, date, created_at, updated_at)
        VALUES ('text-pay', '${GROUP}', 'dinner', 'me', 'aisha', 'abc', 'MYR', '2026-11-13', '${NOW}', '${NOW}'),
               ('ghost-pay', '${GROUP}', 'dinner', 'me', 'ghost', 5, 'MYR', '2026-11-13', '${NOW}', '${NOW}'),
               ('bad-day', '${GROUP}', 'dinner', 'me', 'aisha', 5, 'MYR', 'yesterday', '${NOW}', '${NOW}');
    `);
    expect(
      albumGroupsRepository
        .listExpenses(GROUP)
        .map((bill) => [bill.id, bill.shares.length])
        .sort(),
    ).toEqual([
      ['dinner', 3],
      ['stamped', 2],
      ['stranger', 1],
    ]);
    expect(
      albumGroupsRepository.listExpenses(GROUP).find((bill) => bill.id === 'stamped')?.date,
    ).toBe('2026-11-12');
    expect(albumGroupsRepository.listSettlements(GROUP)).toEqual([]);
    expect(albumGroupsRepository.listMembers(GROUP).map((member) => member.id)).toEqual([
      'me',
      'aisha',
      'ben',
    ]);
    expect(projectGroup(GROUP, env)).toBe(true);
    expect(tx('dinner')).toMatchObject({ amount: 30 });
    // Nothing keeps it writing: the next pass has nothing to do.
    expect(projectGroup(GROUP, env)).toBe(false);
    expect(openShares(albumGroupsRepository.listExpenses(GROUP), []).length).toBe(4);
  });

  it('undoing a payment reaches no other payment, in this group or another', () => {
    addBill('dinner', 'aisha');
    pay('b1.0', 'dinner', 'me', 'aisha', 5, '2026-11-13T08:00:00.000Z');
    pay('b1.1', 'dinner', 'ben', 'aisha', 5, '2026-11-13T08:00:00.000Z');
    pay('b10.0', 'dinner', 'me', 'aisha', 5, '2026-11-13T08:00:00.000Z');
    // A payment whose id reads as a pattern.
    pay('%.0', 'dinner', 'me', 'aisha', 1, '2026-11-13T08:00:00.000Z');
    app.connection.exec(`
      INSERT INTO album_settlements (id, ledger_id, expense_id, from_member, to_member, amount, currency, date, created_at, updated_at)
        VALUES ('b1.2', 'tokyo', 'ramen', 'x', 'y', 5, 'JPY', '2026-11-13', '${NOW}', '${NOW}');
    `);
    const live = () =>
      app
        .all('SELECT id FROM album_settlements WHERE deleted_at IS NULL ORDER BY id')
        .map((row) => row.id);
    groupRows.softDeleteSettlement(GROUP, '%.0');
    expect(live()).toEqual(['b1.0', 'b1.1', 'b1.2', 'b10.0']);
    // The batch, in this group only, and not the batch whose name starts the same.
    groupRows.softDeleteSettlement(GROUP, 'b1.1');
    expect(live()).toEqual(['b1.2', 'b10.0']);
    // Another group's row is out of reach by its id.
    groupRows.softDeleteSettlement(GROUP, 'b1.2');
    groupRows.softDeleteExpense(GROUP, 'ramen', 'u-aisha');
    expect(live()).toEqual(['b1.2', 'b10.0']);
  });

  it('letting a group go never deletes a ledger that shares its id', () => {
    app.connection.exec(`
      INSERT INTO ledgers (id, name, sort_order, created_at, updated_at)
        VALUES ('${GROUP}', 'Work', 1, '${NOW}', '${NOW}');
      INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at)
        VALUES ('work-1', '${GROUP}', 'expense', 12, 'MYR', '2026-11-10', '${NOW}', '${NOW}');
    `);
    addBill('dinner', 'aisha');
    removeSharedLedger(GROUP);
    releaseAlbumGroup(GROUP);
    expect(app.all('SELECT COUNT(*) AS n FROM album_expenses')[0].n).toBe(0);
    expect(app.all('SELECT id FROM ledgers WHERE id = ?', GROUP)).toEqual([{ id: GROUP }]);
    expect(tx('work-1')).toMatchObject({ amount: 12, deleted_at: null });
  });
});

describe('the album cover', () => {
  const cover = () =>
    app.all('SELECT cover_photo_uri AS c FROM albums WHERE id = ?', GROUP)[0].c as string | null;
  const setLocal = (path: string | null) =>
    app.db.runSync('UPDATE albums SET cover_photo_uri = ? WHERE id = ?', [path, GROUP]);

  it('is the group’s: every phone takes the cover someone set', () => {
    setLocal('album-covers/mine.jpg');
    groupRows.setGroupCover(GROUP, 'album-covers/theirs.jpg');
    expect(syncAlbumCover(GROUP)).toBe(true);
    expect(cover()).toBe('album-covers/theirs.jpg');
    // Applied once: nothing changes the second time.
    expect(syncAlbumCover(GROUP)).toBe(false);
  });

  it('waits for the photo to come down before showing it', () => {
    setLocal('album-covers/mine.jpg');
    groupRows.setGroupCover(GROUP, 'album-covers/theirs.jpg');
    mockCoverFileHere.mockReturnValue(false);
    try {
      expect(syncAlbumCover(GROUP)).toBe(false);
      expect(cover()).toBe('album-covers/mine.jpg');
    } finally {
      mockCoverFileHere.mockReturnValue(true);
    }
    expect(syncAlbumCover(GROUP)).toBe(true);
    expect(cover()).toBe('album-covers/theirs.jpg');
  });

  it('removed by someone, it goes on every phone', () => {
    setLocal('album-covers/mine.jpg');
    groupRows.setGroupCover(GROUP, null);
    expect(syncAlbumCover(GROUP)).toBe(true);
    expect(cover()).toBeNull();
  });

  it('an album nobody set a group cover in keeps its own', () => {
    setLocal('album-covers/mine.jpg');
    expect(albumGroupsRepository.groupCover(GROUP)).toBeUndefined();
    expect(syncAlbumCover(GROUP)).toBe(false);
    expect(app.all('SELECT cover_photo_uri FROM albums WHERE id = ?', GROUP)[0]).toEqual({
      cover_photo_uri: 'album-covers/mine.jpg',
    });
  });

  it('keeps the group’s other settings', () => {
    groupRows.setSimplifyDebts(GROUP, true);
    groupRows.setGroupCover(GROUP, 'album-covers/a.png');
    groupRows.setSimplifyDebts(GROUP, false);
    expect(albumGroupsRepository.groupCover(GROUP)).toBe('album-covers/a.png');
    expect(albumGroupsRepository.simplifiesDebts(GROUP)).toBe(false);
  });

  it('reads anything but a cover path the app makes as unset', () => {
    for (const bad of ['../settings.db', '/etc/passwd', 'receipts/x.jpg', 'album-covers/a/b.jpg']) {
      app.db.runSync(
        `INSERT INTO album_groups (id, ledger_id, simplify_debts, cover_photo_uri, created_at, updated_at)
           VALUES (?, ?, 0, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET cover_photo_uri = excluded.cover_photo_uri`,
        [GROUP, GROUP, bad, NOW, NOW],
      );
      expect(albumGroupsRepository.groupCover(GROUP)).toBeUndefined();
      expect(syncAlbumCover(GROUP)).toBe(false);
    }
    groupRows.setGroupCover(GROUP, '../escape.jpg');
    expect(albumGroupsRepository.groupCover(GROUP)).toBeUndefined();
  });
});

describe('an album’s own categories', () => {
  const setCategory = (key: string, data: { name?: string | null; deleted?: boolean }) =>
    app.db.runSync(
      `INSERT OR REPLACE INTO album_categories
         (id, ledger_id, key, name, icon, sort_order, created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, NULL, 0, ?, ?, ?)`,
      [
        categoryRowId(GROUP, key),
        GROUP,
        key,
        data.name ?? null,
        NOW,
        NOW,
        data.deleted ? NOW : null,
      ],
    );
  const look = (id: string) =>
    app.all(
      'SELECT album_category, album_category_name, album_category_icon FROM transactions WHERE id = ?',
      id,
    )[0];
  const envNow = (): GroupEnv => ({
    ...env,
    categories: albumGroupsRepository.listCategories(GROUP),
  });

  it('name the user’s entry as the album names it, and a removed one’s bills read as Other', () => {
    addBill('dinner', 'aisha');
    projectGroup(GROUP, envNow());
    expect(look('dinner')).toMatchObject({
      album_category: 'food',
      album_category_name: null,
      album_category_icon: null,
    });
    // Renamed on another phone: the entry follows on the next pass.
    setCategory('food', { name: 'Meals' });
    expect(projectGroup(GROUP, envNow())).toBe(true);
    expect(look('dinner')).toMatchObject({ album_category: 'food', album_category_name: 'Meals' });
    // A row under another album's id is never this album's.
    app.db.runSync(
      `INSERT INTO album_categories (id, ledger_id, key, name, sort_order, created_at, updated_at)
       VALUES ('stray', ?, 'transport', 'Stray', 0, ?, ?)`,
      [GROUP, NOW, NOW],
    );
    expect(
      albumGroupsRepository.listCategories(GROUP).find((c) => c.key === 'transport')?.name,
    ).toBeNull();
    // Removed: its bills read as Other, the bill row untouched.
    setCategory('food', { deleted: true });
    expect(albumGroupsRepository.listExpenses(GROUP)[0].category).toBe('other');
    projectGroup(GROUP, envNow());
    expect(look('dinner')).toMatchObject({ album_category: 'other', album_category_name: null });
    expect(app.all('SELECT category_key FROM album_expenses WHERE id = ?', 'dinner')).toEqual([
      { category_key: 'food' },
    ]);
  });
});

// The album page's selection bin and Edit transactions both take entries out
// of an album. A group's bill taken out that way is deleted for everyone, and
// the user's entry goes with it: kept as the user's own, it held the others'
// unpaid shares, which the group no longer showed anywhere (QA 2026-12-13,
// a RM52 bill split four ways still owed in the user's own Settle up).
describe('taking a group’s bill out of its album', () => {
  /** What the album page does: the plan, then the group's write, then the projection. */
  function takeOut(ids: string[], shared = true) {
    const entries = transactionsRepository.list();
    const removal = planAlbumRemoval(GROUP, ids, entries, shared);
    const writes = [...removal.groupBills.map(deletedBillRow)];
    if (removal.groupPayments.length) {
      const settlements = albumGroupsRepository.listSettlements(GROUP);
      const paymentByTxId = new Map<string, string>();
      for (const entry of entries) {
        if (entry.albumGroupId !== GROUP) continue;
        for (const split of entry.splits ?? []) {
          if (split.paidTransactionId && split.settlementId) {
            paymentByTxId.set(split.paidTransactionId, split.settlementId);
          }
        }
      }
      for (const paymentTxId of removal.groupPayments) {
        const settlementId = paymentByTxId.get(paymentTxId);
        if (settlementId) writes.push(...undonePaymentRows(settlementId, settlements));
      }
    }
    if (writes.length) {
      writeGroup(GROUP, writes);
      projectGroup(GROUP, env);
    }
    if (removal.own.length) albumsRepository.removeTransactions(GROUP, removal.own);
    return removal;
  }
  const liveSplits = (id: string) =>
    app.all(
      'SELECT id FROM transaction_splits WHERE transaction_id = ? AND deleted_at IS NULL',
      id,
    );
  const groupDebts = () =>
    pairwiseDebts(
      openShares(
        albumGroupsRepository.listExpenses(GROUP),
        albumGroupsRepository.listSettlements(GROUP),
      ),
    );

  it('a bill the user paid, its shares unpaid, goes from their books as from the group', () => {
    addBill('test', 'me', 52);
    projectGroup(GROUP, env);
    expect(balances()).toEqual({ Aisha: 17.33, Ben: 17.33 });

    expect(takeOut(['test'])).toEqual({ groupBills: ['test'], groupPayments: [], own: [] });
    expect(tx('test')).toMatchObject({ album_group_id: GROUP });
    expect(tx('test').deleted_at).not.toBeNull();
    expect(liveSplits('test')).toEqual([]);
    expect(liveTransactions()).toEqual([]);
    // Nobody owes anything, in the user's Settle up or in the group.
    expect(balances()).toEqual({});
    expect(groupDebts()).toEqual([]);
    expect(
      app.all(
        "SELECT kind FROM album_activity WHERE kind = 'bill_deleted' AND ledger_id = ?",
        GROUP,
      ),
    ).toHaveLength(1);
  });

  it('a bill someone else paid goes too, with what the user owed on it', () => {
    addBill('taxi', 'aisha', 30);
    projectGroup(GROUP, env);
    expect(balances()).toEqual({ Aisha: -10 });
    takeOut(['taxi']);
    expect(liveTransactions()).toEqual([]);
    expect(balances()).toEqual({});
    expect(groupDebts()).toEqual([]);
  });

  it('a bill with payments goes with the entries they made; the payments stay in the group', () => {
    addBill('dinner', 'me');
    pay('s1', 'dinner', 'aisha', 'me', 10, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([
      { id: 'dinner', type: 'expense', amount: 80 },
      { id: 'dinner:t:s1', type: 'transfer', amount: 10 },
    ]);
    const removal = planAlbumRemoval(GROUP, ['dinner'], transactionsRepository.list(), true);
    expect(
      albumRemovalPrompts(removal, albumGroupsRepository.listSettlements(GROUP), true),
    ).toEqual(['delete_shared_paid']);
    takeOut(['dinner']);
    expect(liveTransactions()).toEqual([]);
    expect(albumGroupsRepository.listSettlements(GROUP).filter((s) => !s.deletedAt)).toHaveLength(
      1,
    );
  });

  it('restored in the group, the bill comes back to the user as it was', () => {
    addBill('dinner', 'me');
    projectGroup(GROUP, env, { expenseId: 'dinner', hints: { entry: { accountId: 'bank' } } });
    takeOut(['dinner']);
    expect(liveTransactions()).toEqual([]);
    // Restored (the group's website or another phone writes the bill again).
    addBill('dinner', 'me', 90, 'u-aisha');
    projectGroup(GROUP, env);
    expect(tx('dinner')).toMatchObject({ amount: 90, account_id: 'bank', deleted_at: null });
    expect(balances()).toEqual({ Aisha: 30, Ben: 30 });
  });

  it('the user’s own entries in the album only leave it, beside a bill that goes', () => {
    addBill('dinner', 'me');
    projectGroup(GROUP, env);
    const own = transactionsRepository.create({
      type: 'expense',
      amount: 12,
      currency: 'MYR',
      date: '2026-11-12',
      accountId: 'cash',
      categoryId: 'food',
      note: 'Snacks',
    });
    albumsRepository.addTransactions(GROUP, [own]);

    expect(takeOut(['dinner', own])).toEqual({
      groupBills: ['dinner'],
      groupPayments: [],
      own: [own],
    });
    expect(liveTransactions()).toEqual([{ id: own, type: 'expense', amount: 12 }]);
    expect(albumsRepository.getAllTransactionIdsByAlbum().get(GROUP) ?? []).not.toContain(own);
  });

  it('a part-payment entry taken out alone undoes that payment instead of leaving and coming back', () => {
    addBill('dinner', 'aisha', 90);
    pay('s1', 'dinner', 'me', 'aisha', 10, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([
      { id: 'dinner', type: 'expense', amount: 20 },
      { id: 'dinner:x:s1', type: 'expense', amount: 10 },
    ]);
    expect(balances()).toEqual({ Aisha: -20 });

    const before = planAlbumRemoval(GROUP, ['dinner:x:s1'], transactionsRepository.list(), true);
    expect(albumRemovalPrompts(before, albumGroupsRepository.listSettlements(GROUP), true)).toEqual(
      ['delete_payment'],
    );
    expect(takeOut(['dinner:x:s1'])).toEqual({
      groupBills: [],
      groupPayments: ['dinner:x:s1'],
      own: [],
    });
    expect(liveTransactions()).toEqual([{ id: 'dinner', type: 'expense', amount: 30 }]);
    expect(balances()).toEqual({ Aisha: -30 });
    expect(albumGroupsRepository.listSettlements(GROUP).filter((s) => !s.deletedAt)).toHaveLength(
      0,
    );
    // Re-projecting keeps it gone (no drift / reappearance).
    projectGroup(GROUP, env);
    expect(liveTransactions()).toEqual([{ id: 'dinner', type: 'expense', amount: 30 }]);
  });

  it('taking out a bill together with its part-payment deletes the bill and keeps the payment in the group', () => {
    addBill('dinner', 'aisha', 90);
    pay('s1', 'dinner', 'me', 'aisha', 10, '2026-11-13T08:00:00.000Z');
    projectGroup(GROUP, env);

    const before = planAlbumRemoval(
      GROUP,
      ['dinner', 'dinner:x:s1'],
      transactionsRepository.list(),
      true,
    );
    expect(albumRemovalPrompts(before, albumGroupsRepository.listSettlements(GROUP), true)).toEqual(
      ['delete_shared_paid'],
    );
    expect(takeOut(['dinner', 'dinner:x:s1'])).toEqual({
      groupBills: ['dinner'],
      groupPayments: [],
      own: [],
    });
    expect(liveTransactions()).toEqual([]);
    // Settlement s1 stays in the group (matching delete_shared_paid: what was paid is owed back).
    expect(albumGroupsRepository.listSettlements(GROUP).filter((s) => !s.deletedAt)).toHaveLength(
      1,
    );
    expect(groupDebts()).toEqual([{ from: 'aisha', to: 'me', amount: 10, currency: 'MYR' }]);
  });

  it('once sharing has ended, a bill it left behind is the user’s own and only leaves the album', () => {
    addBill('dinner', 'me');
    projectGroup(GROUP, env);
    expect(takeOut(['dinner'], false)).toEqual({
      groupBills: [],
      groupPayments: [],
      own: ['dinner'],
    });
    expect(tx('dinner').deleted_at).toBeNull();
    expect(albumGroupsRepository.listExpenses(GROUP)[0].deletedAt).toBeFalsy();
  });
});
