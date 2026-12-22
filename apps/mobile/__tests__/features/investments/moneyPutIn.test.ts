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
    const moved = { transfersIn: 0, transfersOut: 0 };
    for (const { accountId, bucket, amount } of transactions.flatMap(balanceMovements)) {
      if (accountId !== account.id) continue;
      cash += balanceDelta(account.type, bucket, amount);
      if (bucket === 'transfersIn' || bucket === 'transfersOut') moved[bucket] += amount;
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
