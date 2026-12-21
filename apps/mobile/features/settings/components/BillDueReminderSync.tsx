import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useApp } from '~/context/AppContext';
import { reportError } from '~/services/errorReporting';

import { syncBillDueReminders } from '../billDueReminders';
import { useBillDueReminders } from '../hooks/useBillDueReminders';

/**
 * Schedules each credit card's bill reminders from its balance and statement,
 * mounted once next to the other syncs. A component of its own because it
 * reads the transactions: a hook in the app's root would re-render everything
 * under it on every save.
 */
export function BillDueReminderSync() {
  const { isLoading, notificationPrefs, settings } = useApp();
  const billDue = notificationPrefs.billDue;
  const enabled = billDue.enabled;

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

  const reminders = useBillDueReminders(enabled ? billDue : null, foregroundCount);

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
