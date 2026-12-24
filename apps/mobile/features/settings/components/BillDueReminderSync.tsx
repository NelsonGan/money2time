import { useEffect } from 'react';

import { useApp } from '~/context/AppContext';
import { reportError } from '~/services/errorReporting';

import { syncBillDueReminders } from '../billDueReminders';
import { useBillDueCards } from '../hooks/useBillDueCards';

/**
 * Schedules each credit card's bill reminders from its balance and statement,
 * mounted once next to the other syncs. A component of its own because it
 * reads the transactions: a hook in the app's root would re-render everything
 * under it on every save. An unchanged set does not reschedule.
 */
export function BillDueReminderSync() {
  const { isLoading, notificationPrefs, settings } = useApp();
  const billDue = notificationPrefs.billDue;
  const cards = useBillDueCards();

  const locale = settings?.locale;
  const ledgerId = settings?.activeLedgerId;
  useEffect(() => {
    if (isLoading || !ledgerId) return;
    syncBillDueReminders(ledgerId, cards, billDue).catch((error: unknown) =>
      reportError(error, { scope: 'notifications' }),
    );
    // The locale is read inside, through I18n, for the reminders' text.
  }, [billDue, cards, isLoading, ledgerId, locale]);

  return null;
}
