import { useMemo } from 'react';

import {
  type InvestmentAccountView,
  useInvestmentAccounts,
} from '~/features/investments/hooks/useInvestmentAccounts';
import type { Account } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';

/** Where a holding of this account can move: other portfolios in use, or an account of its own. */
export function useMoveTargets(view: InvestmentAccountView | null): {
  portfolios: Account[];
  canBeSingle: boolean;
} {
  const accounts = useInvestmentAccounts();
  return useMemo(
    () => ({
      portfolios: [...accounts.values()]
        .filter(
          ({ account, solo }) =>
            !solo && account.id !== view?.account.id && !isAccountArchived(account),
        )
        .map(({ account }) => account),
      canBeSingle: view !== null && !view.solo,
    }),
    [accounts, view],
  );
}
