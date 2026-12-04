import { useEffect, useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { reportError } from '~/services/errorReporting';
import { computeCreditCycleSummary } from '~/utils/statementPeriods';

import { syncBillDueReminders } from '../billDueReminders';
import { type BillDueReminder, billDueReminderFor } from '../lib/billDueReminders';

/**
 * Schedules each credit card's bill reminder from its balance and statement,
 * mounted once next to the other syncs. A component of its own because it
 * reads the transactions: a hook in the app's root would re-render everything
 * under it on every save.
 */
export function BillDueReminderSync() {
  const { isLoading, accounts, notificationPrefs, settings, getTransactionsByAccount } = useApp();
  const { transactions, accountBalances } = useTransactions();
  const enabled = notificationPrefs.billDue.enabled;

  const reminders = useMemo(() => {
    if (isLoading || !enabled) return [];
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
      const reminder = billDueReminderFor(account, summary, now);
      if (reminder) next.push(reminder);
    }
    return next;
    // getTransactionsByAccount is identity-stable; `transactions` signals the data changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountBalances, accounts, enabled, getTransactionsByAccount, isLoading, transactions]);

  const locale = settings?.locale;
  useEffect(() => {
    if (isLoading) return;
    syncBillDueReminders(reminders, enabled).catch((error: unknown) =>
      reportError(error, { scope: 'notifications' }),
    );
    // The locale is read inside, through I18n, for the reminders' text.
  }, [enabled, isLoading, locale, reminders]);

  return null;
}
