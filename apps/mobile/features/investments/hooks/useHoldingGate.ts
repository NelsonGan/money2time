import { useCallback } from 'react';

import {
  type InvestmentAccountView,
  useInvestmentAccounts,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { isSameInvestment } from '~/features/investments/lib/soloInvestments';
import { useProGate } from '~/hooks/useProGate';
import type { InvestmentHolding } from '~/types';

/** What a portfolio still owns, as its Holdings list shows it: what was sold uses no slot. */
export function countHeld(view: Pick<InvestmentAccountView, 'holdings'>): number {
  return view.holdings.filter(({ position }) => position.quantity > 0).length;
}

/**
 * Whether a portfolio can own one more investment on the free plan; opens the
 * paywall and returns false when it cannot. More of something it already owns
 * (`joining`) always fits, and so does anything in a single investment.
 */
export function useHoldingGate(): (accountId: string, joining?: InvestmentHolding) => boolean {
  const accounts = useInvestmentAccounts();
  const { checkLimit } = useProGate();
  return useCallback(
    (accountId, joining) => {
      const view = accounts.get(accountId);
      if (!view || view.solo) return true;
      const owned =
        joining &&
        view.holdings.some(
          ({ holding, position }) => position.quantity > 0 && isSameInvestment(holding, joining),
        );
      return owned || checkLimit('portfolio_holdings', countHeld(view));
    },
    [accounts, checkLimit],
  );
}
