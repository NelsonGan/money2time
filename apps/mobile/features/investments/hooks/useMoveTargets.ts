import { useMemo } from 'react';

import { useApp } from '~/context/AppContext';
import {
  type InvestmentAccountView,
  useInvestmentAccounts,
} from '~/features/investments/hooks/useInvestmentAccounts';
import type { Account, InvestmentHolding } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { resolveRate } from '~/utils/currency';

/**
 * Where a holding of this account can move: other portfolios in use, or an
 * account of its own. One with no rate to count it at is left out.
 */
export function useMoveTargets(
  view: InvestmentAccountView | null,
  holding: Pick<InvestmentHolding, 'currency'> | null,
): {
  portfolios: Account[];
  canBeSingle: boolean;
} {
  const { rateTable, settings } = useApp();
  const accounts = useInvestmentAccounts();
  return useMemo(() => {
    const counts = (currency: string) =>
      holding !== null && resolveRate(holding.currency, currency, rateTable) !== null;
    return {
      portfolios: [...accounts.values()]
        .filter(
          ({ account, solo }) =>
            !solo &&
            account.id !== view?.account.id &&
            !isAccountArchived(account) &&
            counts(account.currency),
        )
        .map(({ account }) => account),
      canBeSingle: view !== null && !view.solo && counts(settings.currencyCode),
    };
  }, [accounts, holding, rateTable, settings.currencyCode, view]);
}
