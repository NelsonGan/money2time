import type { InvestmentAccountView } from '~/features/investments/hooks/useInvestmentAccounts';
import { normalizeMoneyAmount } from '~/utils/formatters';

import { allocationOf, type AllocationSlice, type ConvertAmount } from './investmentMath';
import { gainOver } from './moneyPutIn';

/** What some investment accounts come to together, in one currency. */
export interface InvestmentOverview {
  currency: string;
  /** Cash and holdings. */
  balance: number;
  /** The money put in, and what is there over it. */
  invested: number;
  gain: number;
  gainRatio: number | null;
  slices: AllocationSlice[];
  /** Whether anything was ever owned, sold since or not. */
  hasHistory: boolean;
  /** Whether there are prices to type, and the most out of date of them. */
  hasPrices: boolean;
  oldestPriceDate: string | null;
  /** The assets whose prices come by themselves. */
  liveAssetIds: string[];
}

/**
 * Adds up investment accounts, each in its own currency, in `currency`. The
 * prices to update are of `priced`, when those are not the same accounts.
 */
export function overviewOf(
  views: readonly InvestmentAccountView[],
  currency: string,
  convert: ConvertAmount,
  priced: readonly InvestmentAccountView[] = views,
): InvestmentOverview {
  const sum = (figure: (view: InvestmentAccountView) => number) =>
    normalizeMoneyAmount(
      views.reduce(
        (total, view) => total + convert(figure(view), view.account.currency, currency),
        0,
      ),
    );
  const balance = sum((view) => view.balance);
  return {
    currency,
    balance,
    // Taken from the two as shown, so the three always add up.
    ...gainOver(
      sum(({ putIn }) => putIn),
      balance,
    ),
    hasHistory: views.some(({ holdings }) => holdings.length > 0),
    slices: allocationOf(
      views.flatMap(({ account, holdings }) =>
        holdings.map(({ holding, value }) => ({
          kind: holding.kind,
          value: convert(value, account.currency, currency),
        })),
      ),
      sum(({ cash }) => cash),
    ),
    hasPrices: priced.some(({ holdings }) =>
      holdings.some(({ live, earning, position }) => !live && !earning && position.quantity > 0),
    ),
    liveAssetIds: priced.flatMap(({ holdings }) =>
      holdings.flatMap(({ holding, live, position }) =>
        live && position.quantity > 0 && holding.assetId ? [holding.assetId] : [],
      ),
    ),
    oldestPriceDate:
      priced
        .flatMap(({ oldestPriceDate }) => (oldestPriceDate ? [oldestPriceDate] : []))
        .sort()[0] ?? null,
  };
}
