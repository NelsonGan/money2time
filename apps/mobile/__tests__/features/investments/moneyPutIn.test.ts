import {
  type InvestmentAccountView,
  useInvestmentAccounts,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { withMarketPrices } from '~/features/investments/lib/autoPrice';
import { firstOwned, madeOver, worthOnDays } from '~/features/investments/lib/investmentInsights';
import { groupEntriesByHolding, investmentTotals } from '~/features/investments/lib/investmentMath';
import { overviewOf } from '~/features/investments/lib/investmentOverview';
import type {
  Account,
  InvestmentEntry,
  InvestmentHolding,
  MarketPrice,
  Transaction,
} from '~/types';
import { balanceDelta, balanceMovements } from '~/utils/accountBalances';
import { convert } from '~/utils/currency';
import { normalizeMoneyAmount } from '~/utils/formatters';

import fixture from '../../../../cloudflare/workers/cloud-sync/test/moneyPutIn.json';

// Nothing renders here: the hook is read as the plain function it wraps.
jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useMemo: <T>(make: () => T) => make(),
}));
const mockApp = { current: {} as Record<string, unknown> };
jest.mock('~/context/AppContext', () => ({
  useApp: () => mockApp.current,
  useTransactions: () => mockApp.current,
}));

type Row = Record<string, unknown>;
interface Tables {
  accounts: Row[];
  transactions: Row[];
  investment_holdings: Row[];
  investment_entries: Row[];
  market_prices: Row[];
}
const NULLS = {
  accountId: null,
  fromAccountId: null,
  toAccountId: null,
  toAmount: null,
  accountAmount: null,
  transactionId: null,
  moveId: null,
  moveIncome: null,
  reportingAmount: null,
  reportingCurrency: null,
};
/** Live rows in the app's shape, as its repositories list them. */
const read = <T>(rows: Row[]) =>
  rows
    .filter((row) => !row.deleted_at)
    .map(
      (row) =>
        ({
          ...NULLS,
          ...Object.fromEntries(
            Object.entries(row).map(([key, value]) => [
              key.replace(/_(\w)/g, (_, letter: string) => letter.toUpperCase()),
              value,
            ]),
          ),
        }) as T,
    );

function useLedger(tables: Tables, ringgitPerDollar = 4) {
  const accounts = read<Account>(tables.accounts);
  const transactions = read<Transaction>(tables.transactions);
  const holdings = read<InvestmentHolding>(tables.investment_holdings).map((holding) => ({
    ...holding,
    solo: Boolean(holding.solo),
  }));
  const rateTable = {
    base: 'MYR',
    rates: { MYR: 1, USD: 1 / ringgitPerDollar },
    asOfDate: null,
  };
  const entries = withMarketPrices(
    holdings,
    read<InvestmentEntry>(tables.investment_entries),
    read<MarketPrice>(tables.market_prices),
    rateTable,
  );
  const toCurrency = (amount: number, from: string, to: string) =>
    convert(amount, from, to, rateTable).value;
  // As AppContext adds a balance up.
  const accountBalances = accounts.map((account) => {
    const { value, cashDelta } = investmentTotals(
      account,
      holdings,
      groupEntriesByHolding(entries),
      toCurrency,
    );
    let cash = account.startingBalance + cashDelta;
    const moved = { transfersIn: 0, transfersOut: 0, expense: 0 };
    for (const { accountId, bucket, amount } of transactions.flatMap(balanceMovements)) {
      if (accountId !== account.id) continue;
      cash += balanceDelta(account.type, bucket, amount);
      if (bucket in moved) moved[bucket as keyof typeof moved] += amount;
    }
    return { accountId: account.id, cash, balance: normalizeMoneyAmount(cash + value), ...moved };
  });
  mockApp.current = {
    accounts,
    transactions,
    accountBalances,
    investmentHoldings: holdings,
    investmentEntries: entries,
    rateTable,
  };
  const views = useInvestmentAccounts();
  return { views, toCurrency };
}
const tables = fixture.tables as Tables;
const figures = ({ balance, totals: { invested, gain } }: InvestmentAccountView) => ({
  balance,
  invested,
  gain,
});

describe('money put in', () => {
  it.each(fixture.expected)(
    'is what came from outside, with a dollar at $ringgitPerDollar',
    ({ ringgitPerDollar, accounts }) => {
      const { views } = useLedger(tables, ringgitPerDollar);
      expect(Object.fromEntries([...views].map(([id, view]) => [id, figures(view)]))).toEqual(
        accounts,
      );
    },
  );

  it('has a ratio only when some is still in', () => {
    const { views } = useLedger(tables);
    expect(views.get('reinvested')!.totals.gainRatio).toBeCloseTo(25400 / 50000, 10);
    expect(views.get('leftAhead')!.totals.gainRatio).toBeNull();
  });

  it('leaves each holding as it was', () => {
    const { views } = useLedger(tables);
    const microsoft = views
      .get('reinvested')!
      .holdings.find(({ holding }) => holding.id === 'microsoft')!;
    expect(microsoft.position).toMatchObject({ invested: 16500, value: 17600, gain: 1100 });
  });

  it('is drawn day by day beside the worth, cash in both', () => {
    const { views, toCurrency } = useLedger(tables, 5);
    const own = [views.get('reinvested')!];
    const days = ['2026-01-01', '2026-01-02', '2026-03-02', '2026-03-03', '2026-05-01'];
    expect(worthOnDays(own, days, 'MYR', toCurrency)).toEqual([
      { day: days[0], worth: 0, invested: 0, byKind: { stock: 0, cash: 0 } },
      { day: days[1], worth: 20000, invested: 20000, byKind: { stock: 0, cash: 20000 } },
      { day: days[2], worth: 50000, invested: 50000, byKind: { stock: 0, cash: 50000 } },
      { day: days[3], worth: 58000, invested: 50000, byKind: { stock: 50000, cash: 8000 } },
      { day: days[4], worth: 93000, invested: 50000, byKind: { stock: 88000, cash: 5000 } },
    ]);
  });

  it('makes what the card says over all there is', () => {
    const { views, toCurrency } = useLedger(tables);
    for (const id of ['reinvested', 'abroad', 'leftAhead', 'reachedBehind']) {
      const own = [views.get(id)!];
      const period = { from: firstOwned(own)!, to: '2026-12-22' };
      expect(madeOver(own, period, 'MYR', toCurrency)).toBe(own[0]!.totals.gain);
    }
    expect(firstOwned([views.get('reinvested')!])).toBe('2026-01-02');
  });

  it('adds portfolios up after converting each', () => {
    const { views, toCurrency } = useLedger(tables);
    const both = [views.get('reinvested')!, views.get('leftBehind')!];
    // 25,400 less 200, on 50,000 and 680.
    const total = overviewOf(both, 'MYR', toCurrency);
    expect(total.gain).toBe(25200);
    expect(total.gainRatio).toBeCloseTo(25200 / 50680, 10);
    expect(overviewOf(both, 'USD', toCurrency).gain).toBe(6300);
  });

  it('counts a gain once when units leave a portfolio for an account of their own', () => {
    const { views, toCurrency } = useLedger({
      ...tables,
      investment_holdings: tables.investment_holdings.map((row) =>
        row.id === 'tesla2' ? { ...row, solo: 1 } : row,
      ),
    });
    const [left, single] = [views.get('leftAhead')!, views.get('reachedAhead')!];
    // On its own page it keeps what its units first cost.
    expect(single.totals).toMatchObject({ invested: 1000, gain: 600 });
    // 1,000 put in is worth 1,600.
    expect(overviewOf([left, single], 'MYR', toCurrency)).toMatchObject({
      balance: 1600,
      gain: 600,
      gainRatio: 0.6,
    });
    const [last] = worthOnDays([left, single], ['2026-12-22'], 'MYR', toCurrency);
    expect(last).toMatchObject({ worth: 1600, invested: 1000 });
    const period = { from: '2026-01-01', to: '2026-12-22' };
    expect(madeOver([left, single], period, 'MYR', toCurrency)).toBe(600);
  });

  const fordAlone = {
    ...tables,
    investment_holdings: tables.investment_holdings.map((row) =>
      row.id === 'ford' ? { ...row, solo: 1 } : row,
    ),
  };

  it('counts units from what they were worth though the account they left is gone', () => {
    const { views, toCurrency } = useLedger(fordAlone);
    const single = views.get('orphan')!;
    expect(single.totals).toMatchObject({ invested: 60, gain: 40 });
    expect(overviewOf([single], 'MYR', toCurrency)).toMatchObject({ invested: 100, gain: 0 });
  });

  it('draws what a single investment pays out as a gain, as the figure above says', () => {
    const paid = {
      ...tables.investment_entries.find((row) => row.type === 'dividend')!,
      id: 'coupon',
      holding_id: 'bars',
      date: '2026-06-01',
      price: 10,
      transaction_id: null,
    };
    const { views, toCurrency } = useLedger({
      ...tables,
      investment_entries: [...tables.investment_entries, paid],
    });
    const own = [views.get('single')!];
    const [before, after] = worthOnDays(own, ['2026-05-31', '2026-06-01'], 'MYR', toCurrency);
    expect([before!.worth, before!.invested]).toEqual([600, 500]);
    expect([after!.worth, after!.invested]).toEqual([600, 490]);
    const june = { from: '2026-06-01', to: '2026-06-30' };
    expect(madeOver(own, june, 'MYR', toCurrency)).toBe(10);
  });

  it('counts what an employer pays into a single investment as money put in', () => {
    const own = { account_id: 'epf', currency: 'MYR' };
    const income = (id: string, date: string, amount: number) => ({
      ...own,
      id,
      type: 'income',
      date,
      amount,
    });
    const line = (id: string, type: string, date: string, quantity: number, more: Row) => ({
      id,
      holding_id: 'epf-savings',
      type,
      date,
      quantity,
      price: 1,
      fee: 0,
      cash_amount: null,
      created_at: `${date}T00:00:00Z`,
      ...more,
    });
    const { views, toCurrency } = useLedger({
      ...tables,
      accounts: [
        ...tables.accounts,
        { id: 'epf', type: 'investment', name: 'EPF', currency: 'MYR', starting_balance: 0 },
      ],
      transactions: [
        ...tables.transactions,
        income('jan', '2026-01-01', 3000),
        income('feb', '2026-02-01', 3000),
        // A dividend recorded as income too, and taken out again as it was kept in.
        income('declared', '2026-03-01', 200),
        { ...income('kept', '2026-03-01', -200), type: 'balance_adjustment' },
        // One paid into the account's cash is a gain, not money put in, from the
        // day it arrived though its line says another.
        income('paid', '2026-03-28', 50),
        // A fee is a loss, not money taken out.
        { ...income('fee', '2026-05-01', 10), type: 'expense' },
      ],
      investment_holdings: [
        ...tables.investment_holdings,
        { ...own, id: 'epf-savings', name: 'EPF', kind: 'retirement', unit: 'value', solo: 1 },
      ],
      investment_entries: [
        ...tables.investment_entries,
        line('b1', 'buy', '2026-01-01', 3000, { cash_amount: -3000 }),
        line('b2', 'buy', '2026-02-01', 3000, { cash_amount: -3000 }),
        line('d1', 'dividend', '2026-03-01', 200, { price: 200 }),
        line('d2', 'dividend', '2026-04-01', 0, { price: 50, transaction_id: 'paid' }),
      ],
    });
    const epf = views.get('epf')!;
    expect(epf.totals).toMatchObject({ invested: 6000, gain: 250 });
    expect(overviewOf([epf], 'MYR', toCurrency)).toMatchObject({
      balance: 6240,
      invested: 6000,
      gain: 240,
    });
    const days = [
      '2026-01-01',
      '2026-02-01',
      '2026-03-01',
      '2026-03-28',
      '2026-04-01',
      '2026-05-01',
    ];
    expect(
      worthOnDays([epf], days, 'MYR', toCurrency).map(({ worth, invested }) => [worth, invested]),
    ).toEqual([
      [3000, 3000],
      [6000, 6000],
      [6200, 6000],
      [6250, 6000],
      [6250, 6000],
      [6240, 6000],
    ]);
    const all = { from: '2026-01-01', to: '2026-12-22' };
    expect(madeOver([epf], all, 'MYR', toCurrency)).toBe(240);
  });

  it('tells no loss while a new transfer waits for its balance', () => {
    const { views } = useLedger(tables);
    const { transactions, accountBalances } = mockApp.current as {
      transactions: Transaction[];
      accountBalances: { accountId: string }[];
    };
    const added = { ...transactions.find(({ id }) => id === 't1')!, id: 'new', amount: 10000 };
    mockApp.current = { ...mockApp.current, transactions: [...transactions, added] };
    expect(useInvestmentAccounts().get('reinvested')!.totals).toEqual(
      views.get('reinvested')!.totals,
    );
    mockApp.current = {
      ...mockApp.current,
      accountBalances: accountBalances.filter(({ accountId }) => accountId !== 'reinvested'),
    };
    expect(useInvestmentAccounts().get('reinvested')!.totals.gain).toBe(0);
  });

  it('subtracts in the currency shown, so the three figures add up', () => {
    const view = { ...useLedger(tables).views.get('single')!, putIn: 100.01, balance: 100.02 };
    const quarter = (amount: number) => normalizeMoneyAmount(amount / 4);
    expect(overviewOf([view], 'USD', quarter)).toMatchObject({
      balance: 25.01,
      invested: 25,
      gain: 0.01,
    });
  });
});
