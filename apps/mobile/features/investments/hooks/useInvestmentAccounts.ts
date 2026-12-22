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
  totals: InvestmentTotals;
  cash: number;
  /** Cash and holdings together. */
  balance: number;
  /** The day of the most out-of-date price typed for what is still held. */
  oldestPriceDate: string | null;
}

/** Every investment account of the open ledger with what it owns, by account id. */
export function useInvestmentAccounts(): ReadonlyMap<string, InvestmentAccountView> {
  const { accounts, investmentHoldings, investmentEntries, rateTable } = useApp();
  const { accountBalances } = useTransactions();

  return useMemo(() => {
    const views = new Map<string, InvestmentAccountView>();
    const toCurrency = (amount: number, from: string, to: string) =>
      convert(amount, from, to, rateTable).value;
    const entriesByHolding = groupEntriesByHolding(investmentEntries);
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
      views.set(account.id, {
        account,
        holdings,
        solo: soloHoldingOf(account.id, investmentHoldings) !== null,
        totals: investmentTotals(account, investmentHoldings, entriesByHolding, toCurrency),
        cash: balance?.cash ?? 0,
        balance: balance?.balance ?? 0,
        oldestPriceDate: priceDates.length > 0 ? priceDates.sort()[0]! : null,
      });
    }
    return views;
  }, [accountBalances, accounts, investmentEntries, investmentHoldings, rateTable]);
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
