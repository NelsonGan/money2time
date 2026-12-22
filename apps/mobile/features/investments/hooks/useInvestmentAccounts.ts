import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { hasLivePrice } from '~/features/investments/lib/autoPrice';
import {
  currentPosition,
  groupEntriesByHolding,
  type HoldingPosition,
  type InvestmentTotals,
  investmentTotals,
} from '~/features/investments/lib/investmentMath';
import {
  besidePortfolios,
  entriesBesidePortfolios,
  gainOver,
  movedUnits,
  moneyPutIn,
  type PortfolioSource,
} from '~/features/investments/lib/moneyPutIn';
import { soloHoldingOf } from '~/features/investments/lib/soloInvestments';
import type { Account, InvestmentEntry, InvestmentHolding } from '~/types';
import { convert } from '~/utils/currency';
import { normalizeMoneyAmount } from '~/utils/formatters';

export interface HoldingView {
  holding: InvestmentHolding;
  entries: InvestmentEntry[];
  /** Its price is the market's now, so there is none to type. */
  live: boolean;
  /** In the holding's own currency. */
  position: HoldingPosition;
  /** `position.value` and `position.gain` in the account's currency. */
  value: number;
  gain: number;
}

export interface InvestmentAccountView {
  account: Account;
  /** Most valuable first. */
  holdings: HoldingView[];
  /** The account is one investment on its own, not a broker holding several. */
  solo: boolean;
  /**
   * What it owns added up. For a portfolio, `invested` is the money put in and
   * the gain is its whole balance over that; a single investment keeps its cost.
   */
  totals: InvestmentTotals;
  /** What a portfolio's cash and money put in are worked out from, for any day; null for a single investment. */
  portfolio: PortfolioSource | null;
  /** How a single investment brought from a portfolio counts when added to others; null when as it is. */
  beside: { entries: readonly InvestmentEntry[]; invested: number; gain: number } | null;
  cash: number;
  /** Cash and holdings together. */
  balance: number;
  /** The day of the most out-of-date price typed for what is still held. */
  oldestPriceDate: string | null;
}

/** Every investment account of the open ledger with what it owns, by account id. */
export function useInvestmentAccounts(): ReadonlyMap<string, InvestmentAccountView> {
  const { accounts, investmentHoldings, investmentEntries, rateTable } = useApp();
  const { accountBalances, transactions } = useTransactions();

  return useMemo(() => {
    const views = new Map<string, InvestmentAccountView>();
    const toCurrency = (amount: number, from: string, to: string) =>
      convert(amount, from, to, rateTable).value;
    if (!accounts.some(({ type }) => type === 'investment')) return views;
    const entriesByHolding = groupEntriesByHolding(investmentEntries);
    const moves = movedUnits(investmentHoldings, entriesByHolding);
    const currencies = new Map(accounts.map(({ id, currency }) => [id, currency]));
    const ids = new Set(accounts.flatMap(({ id, type }) => (type === 'investment' ? [id] : [])));
    const incomes = new Set(investmentEntries.map(({ transactionId }) => transactionId));
    const has = (id: string | null) => id !== null && ids.has(id);
    const touching = transactions.filter(
      ({ id, accountId, fromAccountId, toAccountId }) =>
        has(accountId) || has(fromAccountId) || has(toAccountId) || incomes.has(id),
    );
    for (const account of accounts) {
      if (account.type !== 'investment') continue;
      const holdings = investmentHoldings
        .filter((holding) => holding.accountId === account.id)
        .map((holding): HoldingView => {
          const entries = entriesByHolding.get(holding.id) ?? [];
          const position = currentPosition(holding, entries);
          const value = toCurrency(position.value, holding.currency, account.currency);
          const invested = toCurrency(position.invested, holding.currency, account.currency);
          return {
            holding,
            entries,
            live: hasLivePrice(entries),
            position,
            value,
            // As `investmentTotals` does, so a page and its card agree to the cent.
            gain: normalizeMoneyAmount(
              value -
                invested +
                toCurrency(position.incomeHeld, holding.currency, account.currency),
            ),
          };
        })
        .sort((a, b) => b.value - a.value);
      const balance = accountBalances.find((item) => item.accountId === account.id);
      const priceDates = holdings.flatMap(({ live, position }) =>
        !live && position.quantity > 0 && position.priceDate ? [position.priceDate] : [],
      );
      const single = soloHoldingOf(account.id, investmentHoldings);
      const portfolio: PortfolioSource | null = single
        ? null
        : {
            account,
            transactions: touching,
            holdings: investmentHoldings,
            entriesByHolding,
            moves,
            currencyOf: (id) => currencies.get(id),
            convert: toCurrency,
          };
      const own = (single && entriesByHolding.get(single.id)) ?? [];
      const counted = entriesBesidePortfolios(own, investmentHoldings, moves);
      const totals = investmentTotals(account, investmentHoldings, entriesByHolding, toCurrency);
      views.set(account.id, {
        account,
        holdings,
        solo: single !== null,
        totals: portfolio
          ? { ...totals, ...gainOver(moneyPutIn(portfolio), balance?.balance ?? 0) }
          : totals,
        portfolio,
        beside:
          single && counted !== own
            ? {
                entries: counted,
                ...besidePortfolios(single, counted, account.currency, toCurrency),
              }
            : null,
        cash: balance?.cash ?? 0,
        balance: balance?.balance ?? 0,
        oldestPriceDate: priceDates.length > 0 ? priceDates.sort()[0]! : null,
      });
    }
    return views;
  }, [accountBalances, accounts, investmentEntries, investmentHoldings, rateTable, transactions]);
}

/** One holding and the account it is in; null once it is gone. */
export function useHolding(
  holdingId: string,
): { view: InvestmentAccountView; item: HoldingView } | null {
  const accounts = useInvestmentAccounts();
  return useMemo(() => {
    for (const view of accounts.values()) {
      const item = view.holdings.find(({ holding }) => holding.id === holdingId);
      if (item) return { view, item };
    }
    return null;
  }, [accounts, holdingId]);
}
