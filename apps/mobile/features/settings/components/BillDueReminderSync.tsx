import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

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

  // Counts returns to the foreground. Nothing in the data changes when a day
  // passes (a statement closes, a reminder fires) or when notifications are
  // allowed in the system settings or another reminder's prompt, so each
  // return works the reminders out again from today; an unchanged set does
  // not reschedule.
  const [foregroundCount, setForegroundCount] = useState(0);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setForegroundCount((count) => count + 1);
    });
    return () => subscription.remove();
  }, []);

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
    // getTransactionsByAccount is identity-stable; `transactions` signals the data changed,
    // and `foregroundCount` that today may have.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    accountBalances,
    accounts,
    enabled,
    foregroundCount,
    getTransactionsByAccount,
    isLoading,
    transactions,
  ]);

  const locale = settings?.locale;
  const ledgerId = settings?.activeLedgerId;
  useEffect(() => {
    if (isLoading || !ledgerId) return;
    syncBillDueReminders(ledgerId, reminders, enabled).catch((error: unknown) =>
      reportError(error, { scope: 'notifications' }),
    );
    // The locale is read inside, through I18n, for the reminders' text.
  }, [enabled, isLoading, ledgerId, locale, reminders]);

  return null;
}
