import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';

import { roundMoney, transactionValueIn } from '../lib/claimMath';
import { inTaxYear, isSalaryEntry } from '../lib/entries';

/**
 * The year's salary entries added up in the profile's currency: what Income &
 * tax paid prefills salary with until the user saves, and what the
 * overview's salary row points to until then.
 */
export function useSalaryPrefill(
  year: number,
  currency: string,
): { salary: number; count: number } {
  const { getAccountById } = useApp();
  const { transactions } = useTransactions();
  return useMemo(() => {
    let salary = 0;
    let count = 0;
    for (const entry of transactions) {
      if (!inTaxYear(entry, year) || !isSalaryEntry(entry)) continue;
      const accountCurrency = entry.accountId ? getAccountById(entry.accountId)?.currency : null;
      const value = transactionValueIn(entry, currency, accountCurrency);
      if (value == null) continue;
      salary += value;
      count += 1;
    }
    return { salary: roundMoney(salary), count };
  }, [currency, getAccountById, transactions, year]);
}
