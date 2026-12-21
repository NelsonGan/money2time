import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { computeCreditCycleSummary } from '~/utils/statementPeriods';

import {
  type BillDueReminder,
  type BillDueReminderSchedule,
  billDueRemindersFor,
} from '../lib/billDueReminders';

/**
 * Every credit card's upcoming bill reminders in the open ledger under
 * `schedule`, worked out from the cards' balances and statements as of now.
 * Empty while the data loads or with no schedule. `refreshKey` asks for them
 * again when only the day may have changed.
 */
export function useBillDueReminders(
  schedule: BillDueReminderSchedule | null,
  refreshKey = 0,
): BillDueReminder[] {
  const { isLoading, accounts, getTransactionsByAccount } = useApp();
  const { transactions, accountBalances } = useTransactions();
  const daysBefore = schedule?.daysBefore;
  const hour = schedule?.hour;
  const minute = schedule?.minute;

  return useMemo(() => {
    if (isLoading || !daysBefore || hour == null || minute == null) return [];
    const now = new Date();
    const balanceById = new Map(accountBalances.map((row) => [row.accountId, row.balance]));
    const next: BillDueReminder[] = [];
    for (const account of accounts) {
      if (account.type !== 'credit') continue;
      const balance = balanceById.get(account.id) ?? account.startingBalance;
      const summary = computeCreditCycleSummary(
        account,
        getTransactionsByAccount(account.id),
        balance,
        now,
      );
      next.push(...billDueRemindersFor(account, summary, now, { daysBefore, hour, minute }));
    }
    return next;
    // getTransactionsByAccount is identity-stable; `transactions` signals the data changed,
    // and `refreshKey` that today may have.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    accountBalances,
    accounts,
    daysBefore,
    getTransactionsByAccount,
    hour,
    isLoading,
    minute,
    refreshKey,
    transactions,
  ]);
}
