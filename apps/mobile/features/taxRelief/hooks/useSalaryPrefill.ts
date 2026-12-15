import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';

import { salaryPrefill } from '../lib/entries';

/**
 * The year's salary entries added up in the profile's currency (see
 * `salaryPrefill`), leaving out the entries the profile's claims are tagged
 * to (`claimedIds`).
 */
export function useSalaryPrefill(
  year: number,
  currency: string,
  claimedIds: ReadonlySet<string>,
): { salary: number; count: number } {
  const { getAccountById } = useApp();
  const { transactions } = useTransactions();
  return useMemo(
    () =>
      salaryPrefill(
        transactions,
        year,
        currency,
        (accountId) => getAccountById(accountId)?.currency,
        claimedIds,
      ),
    [claimedIds, currency, getAccountById, transactions, year],
  );
}
