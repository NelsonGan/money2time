import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { hasLivePrice } from '~/features/investments/lib/autoPrice';
import { type Earning, earningOf } from '~/features/investments/lib/interestLines';
import {
  currentPosition,
  groupEntriesByHolding,
  type HoldingPosition,
  type InvestmentTotals,
  investmentTotals,
} from '~/features/investments/lib/investmentMath';
import {
  dividendsPaidIn,
  gainOver,
  moneyPutIn,
  type MoneySource,
  movedUnits,
  type PortfolioTransaction,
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
  /** The holding again when it earns interest by itself, so its worth is not typed either. */
  earning: Earning | null;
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
  /** The money put in, for adding accounts up: a single investment's too. */
  putIn: number;
  /** What its cash and money put in are worked out from, for any day. */
  source: MoneySource;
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
    // Each account gets only its own, and the ledger is gone through once.
    const byAccount = new Map<string, PortfolioTransaction[]>();
    const incomeById = new Map<string, PortfolioTransaction>();
    for (const transaction of transactions) {
      const { id, accountId, fromAccountId, toAccountId } = transaction;
      if (incomes.has(id)) incomeById.set(id, transaction);
      for (const touched of new Set([accountId, fromAccountId, toAccountId])) {
        if (touched === null || !ids.has(touched)) continue;
        const own = byAccount.get(touched);
        if (own) own.push(transaction);
        else byAccount.set(touched, [transaction]);
      }
    }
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
            earning: earningOf(holding, entries),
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
      const priceDates = holdings.flatMap(({ live, earning, position }) =>
        !live && !earning && position.quantity > 0 && position.priceDate
          ? [position.priceDate]
          : [],
      );
      const solo = soloHoldingOf(account.id, investmentHoldings) !== null;
      const source: MoneySource = {
        account,
        solo,
        transactions: byAccount.get(account.id) ?? [],
        incomes: incomeById,
        holdings: investmentHoldings,
        entriesByHolding,
        moves,
        currencyOf: (id) => currencies.get(id),
        convert: toCurrency,
      };
      const totals = investmentTotals(account, investmentHoldings, entriesByHolding, toCurrency);
      // What its balance was added up from: right after a transaction is saved the
      // list has it and the balance does not, which would pass for a loss.
      const transferred = !balance
        ? account.startingBalance
        : solo
          ? // Everything but what was spent and its own dividends, as `moneyOn` counts it.
            (balance.cash ?? 0) -
            totals.cashDelta +
            balance.expense -
            dividendsPaidIn(source).reduce(
              (sum, { accountAmount, amount }) => sum + (accountAmount ?? amount),
              0,
            )
          : account.startingBalance + balance.transfersIn - balance.transfersOut;
      const putIn = moneyPutIn(source, transferred);
      views.set(account.id, {
        account,
        holdings,
        solo,
        // With no balance yet there is no gain to tell.
        totals: solo ? totals : { ...totals, ...gainOver(putIn, balance?.balance ?? putIn) },
        putIn,
        source,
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
