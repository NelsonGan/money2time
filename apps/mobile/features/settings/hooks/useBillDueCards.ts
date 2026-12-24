import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { useApp, useTransactions } from '~/context/AppContext';
import { computeCreditCycleSummary } from '~/utils/statementPeriods';

import type { BillDueCard } from '../lib/billDueReminders';

/**
 * The open ledger's credit cards and where their bills stand, which their
 * reminders are worked out from (`billDueRemindersForCards`). Worked out
 * again on each return to the foreground too: nothing in the data changes
 * when a day passes (a statement closes, a reminder fires) or when
 * notifications are allowed in the system settings, so each return looks
 * again from today. Empty while the data loads.
 */
export function useBillDueCards(): BillDueCard[] {
  const { isLoading, accounts, getTransactionsByAccount } = useApp();
  const { transactions, accountBalances } = useTransactions();

  const [foregroundCount, setForegroundCount] = useState(0);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setForegroundCount((count) => count + 1);
    });
    return () => subscription.remove();
  }, []);

  return useMemo(() => {
    if (isLoading) return [];
    const now = new Date();
    const balanceById = new Map(accountBalances.map((row) => [row.accountId, row.balance]));
    return accounts
      .filter((account) => account.type === 'credit')
      .map((account) => ({
        account,
        asOf: now,
        summary: computeCreditCycleSummary(
          account,
          getTransactionsByAccount(account.id),
          balanceById.get(account.id) ?? account.startingBalance,
          now,
        ),
      }));
    // getTransactionsByAccount is identity-stable; `transactions` signals the data changed,
    // and `foregroundCount` that today may have.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    accountBalances,
    accounts,
    foregroundCount,
    getTransactionsByAccount,
    isLoading,
    transactions,
  ]);
}
