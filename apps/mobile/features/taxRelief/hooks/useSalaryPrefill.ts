import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';

import { salaryPrefill } from '../lib/entries';
import type { TaxPeriod } from '../lib/period';

/**
 * The year's salary entries added up in the profile's currency (see
 * `salaryPrefill`), less what the profile claims of them as business or
 * rental income (`claimedAsIncome`).
 */
export function useSalaryPrefill(
  period: TaxPeriod,
  currency: string,
  claimedAsIncome: ReadonlyMap<string, number>,
): { salary: number; count: number } {
  const { getAccountById } = useApp();
  const { transactions } = useTransactions();
  return useMemo(
    () =>
      salaryPrefill(
        transactions,
        period,
        currency,
        (accountId) => getAccountById(accountId)?.currency,
        claimedAsIncome,
      ),
    [claimedAsIncome, currency, getAccountById, period, transactions],
  );
}
