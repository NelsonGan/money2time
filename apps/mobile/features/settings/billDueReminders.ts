import { I18n } from '~/lib/i18n';
import {
  type BillDueReminderRequest,
  getPermissionStatus,
  scheduleBillDueReminders,
} from '~/services/notifications';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency, formatWeekdayMonthDay } from '~/utils/formatters';

import type { BillDueReminder } from './lib/billDueReminders';

/**
 * Keeps one reminder per credit card, the day before its next bill is due, in
 * step with the cards. `BillDueReminderSync` calls it whenever a card, a
 * balance or the setting changes, so a paid bill drops its reminder and a new
 * statement gets one.
 */

/** What was last scheduled, so an unchanged set does not reschedule. */
let scheduledKey: string | null = null;

/**
 * Forget what was scheduled, for a caller that cancelled every notification
 * (a full data reset), so the next sync schedules the reminders again.
 */
export function forgetScheduledBillDueReminders(): void {
  scheduledKey = null;
}

export function billDueReminderRequest(reminder: BillDueReminder): BillDueReminderRequest {
  return {
    accountId: reminder.accountId,
    date: reminder.remindAt,
    title: I18n.t('notifications.content.bill_due_title', { name: reminder.accountName }),
    body: I18n.t('notifications.content.bill_due_body', {
      amount: formatCurrency(reminder.amount, currencySymbolForCode(reminder.currency)),
      date: formatWeekdayMonthDay(reminder.dueDate),
    }),
  };
}

export async function syncBillDueReminders(
  reminders: readonly BillDueReminder[],
  enabled: boolean,
): Promise<void> {
  const requests = enabled ? reminders.map(billDueReminderRequest) : [];
  // Cancelling needs no permission; scheduling does, and is retried on the
  // next sync once it is granted.
  if (requests.length > 0 && (await getPermissionStatus()) !== 'granted') return;
  const key = JSON.stringify(
    requests.map((request) => [
      request.accountId,
      request.date.getTime(),
      request.title,
      request.body,
    ]),
  );
  if (key === scheduledKey) return;
  await scheduleBillDueReminders(requests);
  scheduledKey = key;
}
