import {
  assetHistoryExcludedAccountIds,
  assetHistoryTotalForMonth,
  buildAssetHistoryLedger,
  countAssetHistoryOverrides,
  includeAllAssetHistoryAccounts,
  parseAssetHistoryAccountOverrides,
  pruneAssetHistoryOverrides,
  showOnlyAssetHistoryAccount,
  toggleAssetHistoryAccount,
} from '~/features/insights/assetHistory';
import { accrueReducingBalance } from '~/features/loans/lib/loanMath';
import type {
  Account,
  AccountType,
  InvestmentEntry,
  InvestmentHolding,
  Transaction,
} from '~/types';

function account(id: string, overrides: Partial<Account> = {}): Account {
  return {
    id,
    name: id,
    type: 'debit' as AccountType,
    accountGroup: null,
    currency: 'MYR',
    startingBalance: 0,
    includeInTotals: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  } as Account;
}

let txSeq = 0;
function tx(overrides: Partial<Transaction>): Transaction {
  txSeq += 1;
  return {
    id: `t${txSeq}`,
    type: 'expense',
    amount: 0,
    currency: 'MYR',
    reportingCurrency: null,
    reportingAmount: null,
    fxRate: null,
    toAmount: null,
    accountAmount: null,
    date: '2026-01-15T12:00:00.000Z',
    accountId: null,
    fromAccountId: null,
    toAccountId: null,
    categoryId: null,
    note: null,
    ...overrides,
  } as Transaction;
}

const monthKeyOf = (transaction: Pick<Transaction, 'date'>) => transaction.date.slice(0, 7);
const identity = (amount: number) => amount;

function totalFor(
  accounts: Account[],
  transactions: Transaction[],
  monthKey: string,
  options: {
    monthEndDayKey?: string;
    todayDayKey?: string;
    toReportingCurrency?: (amount: number, currency: string) => number;
    investmentHoldings?: InvestmentHolding[];
    investmentEntries?: InvestmentEntry[];
  } = {},
) {
  const { investmentHoldings = [], investmentEntries = [] } = options;
  const ledger = buildAssetHistoryLedger({
    accounts,
    transactions,
    investmentHoldings,
    investmentEntries,
    monthKeyOf,
  });
  return assetHistoryTotalForMonth(ledger, {
    monthKey,
    monthEndDayKey: options.monthEndDayKey ?? `${monthKey}-28`,
    todayDayKey: options.todayDayKey ?? '2026-12-31',
    reportingCurrency: 'MYR',
    convert: options.toReportingCurrency ?? identity,
  });
}

describe('asset history account visibility', () => {
  const counted = account('counted');
  const epf = account('epf', { includeInTotals: false });
  const accounts = [counted, epf];

  it('follows "Include in totals" when the user has made no choice', () => {
    expect(assetHistoryExcludedAccountIds(accounts, {})).toEqual(['epf']);
  });

  it('stores only departures from the default, and forgets a choice toggled back', () => {
    const shown = toggleAssetHistoryAccount({}, epf);
    expect(shown).toEqual({ epf: true });
    expect(assetHistoryExcludedAccountIds(accounts, shown)).toEqual([]);
    expect(toggleAssetHistoryAccount(shown, epf)).toEqual({});

    const hidden = toggleAssetHistoryAccount({}, counted);
    expect(hidden).toEqual({ counted: false });
    expect(assetHistoryExcludedAccountIds(accounts, hidden)).toEqual(['counted', 'epf']);
  });

  it('"show only" keeps one account and hides the rest, storing only departures', () => {
    const onlyEpf = showOnlyAssetHistoryAccount(accounts, 'epf');
    expect(onlyEpf).toEqual({ epf: true, counted: false });
    expect(assetHistoryExcludedAccountIds(accounts, onlyEpf)).toEqual(['counted']);
    expect(showOnlyAssetHistoryAccount(accounts, 'counted')).toEqual({});
  });

  it('"exclude none" shows the accounts left out of the totals too', () => {
    const overrides = includeAllAssetHistoryAccounts(accounts);
    expect(assetHistoryExcludedAccountIds(accounts, overrides)).toEqual([]);
  });

  it('prunes deleted accounts and choices that now match the default', () => {
    const overrides = { counted: false, epf: false, gone: true };
    expect(pruneAssetHistoryOverrides(overrides, accounts)).toEqual({ counted: false });
    const clean = { counted: false };
    expect(pruneAssetHistoryOverrides(clean, accounts)).toBe(clean);
  });

  it('keeps an investment hidden by hand while all of them are left out', () => {
    const own = [account('epf', { type: 'investment' })];
    const leftOut = [{ ...own[0]!, includeInTotals: false }];
    const hidden = { epf: false };
    expect(pruneAssetHistoryOverrides(hidden, leftOut, own)).toBe(hidden);
    expect(countAssetHistoryOverrides(hidden, leftOut)).toBe(0);
    // Counted again, the choice still holds.
    expect(assetHistoryExcludedAccountIds(own, hidden)).toEqual(['epf']);
    expect(countAssetHistoryOverrides(hidden, own)).toBe(1);
    // One shown by hand while they are left out stays shown.
    const shown = { epf: true };
    expect(pruneAssetHistoryOverrides(shown, leftOut, own)).toBe(shown);
  });

  it('reads the new shape and ignores the retired hidden list', () => {
    expect(
      parseAssetHistoryAccountOverrides({
        assetHistoryAccountOverrides: { a: true, b: false, c: 'yes' },
      }),
    ).toEqual({ a: true, b: false });
    // The retired list was a copy of "Include in totals" at first use; reading
    // it would pin that copy, so every account follows its setting instead.
    const retired = { excludedAssetHistoryAccountIds: ['a'] };
    expect(parseAssetHistoryAccountOverrides(retired)).toBeNull();
    expect(parseAssetHistoryAccountOverrides({})).toBeNull();
  });
});

describe('asset history balances', () => {
  it('matches the Accounts tab arithmetic for assets and credit cards', () => {
    const bank = account('bank', { startingBalance: 1000 });
    const card = account('card', { type: 'credit', startingBalance: 200 });
    const transactions = [
      tx({ type: 'income', amount: 500, accountId: 'bank' }),
      tx({ type: 'expense', amount: 120, accountId: 'bank' }),
      tx({ type: 'expense', amount: 80, accountId: 'card' }),
      tx({ type: 'transfer', amount: 150, fromAccountId: 'bank', toAccountId: 'card' }),
      tx({ type: 'balance_adjustment', amount: 10, accountId: 'bank' }),
      tx({ type: 'balance_adjustment', amount: -30, accountId: 'card' }),
    ];
    // bank: 1000 + 500 - 120 - 150 + 10 = 1240; card owes 200 + 80 - 150 - 30 = 100.
    expect(totalFor([bank, card], transactions, '2026-01')).toBe(1140);
  });

  it('counts a month only up to its own end', () => {
    const bank = account('bank', { startingBalance: 100 });
    const transactions = [
      tx({ type: 'income', amount: 50, accountId: 'bank', date: '2026-01-10T00:00:00.000Z' }),
      tx({ type: 'income', amount: 70, accountId: 'bank', date: '2026-03-10T00:00:00.000Z' }),
    ];
    expect(totalFor([bank], transactions, '2025-12')).toBe(100);
    expect(totalFor([bank], transactions, '2026-02')).toBe(150);
    expect(totalFor([bank], transactions, '2026-03')).toBe(220);
  });

  it('uses the amount in the account currency on cross-currency rows', () => {
    const usd = account('usd', { currency: 'USD' });
    const myr = account('myr', { startingBalance: 1000 });
    const transactions = [
      // A MYR 470 expense paid from the USD account debits USD 100.
      tx({ type: 'expense', amount: 470, accountAmount: 100, accountId: 'usd' }),
      // MYR 470 out of the MYR account lands as USD 100.
      tx({
        type: 'transfer',
        amount: 470,
        toAmount: 100,
        fromAccountId: 'myr',
        toAccountId: 'usd',
      }),
    ];
    expect(totalFor([usd, myr], transactions, '2026-01')).toBe(530);
  });

  it('converts each balance into the reporting currency', () => {
    const usd = account('usd', { currency: 'USD', startingBalance: 10 });
    const myr = account('myr', { startingBalance: 5 });
    const toMyr = (amount: number, currency: string) =>
      currency === 'USD' ? amount * 4.7 : amount;
    expect(totalFor([usd, myr], [], '2026-01', { toReportingCurrency: toMyr })).toBe(52);
  });

  it('walks a loan with interest the way the balance query does', () => {
    const loan = account('loan', {
      type: 'loan',
      startingBalance: 10000,
      loanInterestRate: 6,
      loanLedgerAnchorDate: '2026-01-05',
    });
    const repayments = ['2026-02-05', '2026-03-05', '2026-04-05'].map((date) =>
      tx({ type: 'transfer', amount: 500, toAccountId: 'loan', date: `${date}T09:00:00.000Z` }),
    );
    const expected = (untilDayKey: string, dates: string[]) =>
      -accrueReducingBalance({
        openingBalance: 10000,
        anchorDate: '2026-01-05',
        annualRatePercent: 6,
        movements: dates.map((date) => ({ date: `${date}T09:00:00.000Z`, delta: -500 })),
        todayIso: untilDayKey,
      }).balance;

    // March closes after two rests and two repayments.
    expect(
      totalFor([loan], repayments, '2026-03', {
        monthEndDayKey: '2026-03-31',
        todayDayKey: '2026-09-30',
      }),
    ).toBe(expected('2026-03-31', ['2026-02-05', '2026-03-05']));
    // A month still to come charges no interest beyond today.
    expect(
      totalFor([loan], repayments, '2026-12', {
        monthEndDayKey: '2026-12-31',
        todayDayKey: '2026-04-20',
      }),
    ).toBe(expected('2026-04-20', ['2026-02-05', '2026-03-05', '2026-04-05']));
    // And it really is more debt than the repayments alone would leave.
    expect(
      totalFor([loan], repayments, '2026-04', {
        monthEndDayKey: '2026-04-30',
        todayDayKey: '2026-09-30',
      }),
    ).toBeLessThan(-8500);
  });
});

describe('asset history of an investment account', () => {
  const broker = account('broker', { type: 'investment' as AccountType });
  const bank = account('bank', { startingBalance: 1000 });
  const investmentHoldings = [
    { id: 'gold', accountId: 'broker', currency: 'MYR' } as InvestmentHolding,
  ];
  const entry = (overrides: Partial<InvestmentEntry>) =>
    ({
      holdingId: 'gold',
      quantity: 0,
      fee: 0,
      cashAmount: null,
      createdAt: overrides.date,
      ...overrides,
    }) as InvestmentEntry;
  const investmentEntries = [
    entry({ type: 'buy', date: '2026-02-10', quantity: 1, price: 400, cashAmount: -400 }),
    entry({ type: 'price', date: '2026-03-05', price: 450 }),
  ];
  const paid = tx({
    type: 'transfer',
    amount: 400,
    fromAccountId: 'bank',
    toAccountId: 'broker',
    date: '2026-02-10',
  });

  it('shows what it was worth each month, and buying moves money without making any', () => {
    const at = (month: string) =>
      totalFor([bank, broker], [paid], month, { investmentHoldings, investmentEntries });
    expect(at('2026-01')).toBe(1000);
    expect(at('2026-02')).toBe(1000);
    expect(at('2026-03')).toBe(1050);
  });
});
