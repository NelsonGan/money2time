import type { InvestmentAccountView } from '~/features/investments/hooks/useInvestmentAccounts';
import { normalizeMoneyAmount } from '~/utils/formatters';

import { allocationOf, type AllocationSlice, type ConvertAmount } from './investmentMath';

/** What some investment accounts come to together, in one currency. */
export interface InvestmentOverview {
  currency: string;
  /** Cash and holdings. */
  balance: number;
  gain: number;
  gainRatio: number | null;
  income: number;
  realisedGain: number;
  slices: AllocationSlice[];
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
  const gain = sum(({ totals }) => totals.gain);
  const invested = sum(({ totals }) => totals.invested);
  return {
    currency,
    balance: sum(({ balance }) => balance),
    gain,
    gainRatio: invested > 0 ? gain / invested : null,
    income: sum(({ totals }) => totals.income),
    realisedGain: sum(({ totals }) => totals.realisedGain),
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
      holdings.some(({ live, position }) => !live && position.quantity > 0),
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
