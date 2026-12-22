import { useCallback } from 'react';

import { useApp } from '~/context/AppContext';
import {
  countAccountsTowardFreeLimit,
  countInvestmentAccounts,
} from '~/features/transactions/lib/accountEntryGate';
import { useProGate } from '~/hooks/useProGate';
import type { AccountType } from '~/types';

/**
 * Whether one more account of a type fits the free plan; opens the paywall and
 * returns false when it does not. Investment accounts have a limit of their own.
 */
export function useNewAccountGate(): (type?: AccountType) => boolean {
  const { accounts } = useApp();
  const { checkLimit } = useProGate();
  return useCallback(
    (type) =>
      type === 'investment'
        ? checkLimit('investment_accounts', countInvestmentAccounts(accounts))
        : checkLimit('accounts', countAccountsTowardFreeLimit(accounts)),
    [accounts, checkLimit],
  );
}
