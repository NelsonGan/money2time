import { I18n } from '~/lib/i18n';
import {
  type BillDueReminderRequest,
  cancelBillDueReminders,
  getPermissionStatus,
  scheduleBillDueReminders,
} from '~/services/notifications';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency, formatWeekdayMonthDay } from '~/utils/formatters';

import type { BillDueReminder } from './lib/billDueReminders';

/**
 * Keeps one reminder per credit card, the day before its next bill is due, in
 * step with the cards. `BillDueReminderSync` calls it for the open ledger
 * whenever a card, a balance or the setting changes, so a paid bill drops its
 * reminder and a new statement gets one. Each ledger's reminders are kept
 * apart, so opening another ledger leaves them scheduled. The setting is the
 * phone's, so turning it off cancels every ledger's reminders.
 */

/** What was last scheduled for each ledger, so an unchanged set does not reschedule. */
const scheduledKeys = new Map<string, string>();
/** Every ledger's reminders were cancelled for the setting being off. */
let cancelledAll = false;

/**
 * Forget what was scheduled, for a caller that cancelled every notification
 * (a full data reset), so the next sync schedules the reminders again.
 */
export function forgetScheduledBillDueReminders(): void {
  scheduledKeys.clear();
  cancelledAll = false;
}

function billDueReminderRequest(reminder: BillDueReminder): BillDueReminderRequest {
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

/**
 * The sync in flight. Each sync waits for the one before it: two that overlap
 * (a write updates the rows, then the balances, a render apart) could
 * otherwise finish out of order and leave the older set scheduled, such as a
 * reminder for a bill just paid, with nothing left to correct it.
 */
let pendingSync: Promise<void> = Promise.resolve();

export function syncBillDueReminders(
  ledgerId: string,
  reminders: readonly BillDueReminder[],
  enabled: boolean,
): Promise<void> {
  const run = pendingSync.then(() => runBillDueReminderSync(ledgerId, reminders, enabled));
  pendingSync = run.catch(() => undefined);
  return run;
}

async function runBillDueReminderSync(
  ledgerId: string,
  reminders: readonly BillDueReminder[],
  enabled: boolean,
): Promise<void> {
  if (!enabled) {
    // The open ledger's sync is the only one running, so the other ledgers'
    // reminders are cancelled here too, or they would still fire.
    if (cancelledAll) return;
    await cancelBillDueReminders();
    scheduledKeys.clear();
    cancelledAll = true;
    return;
  }
  cancelledAll = false;
  const requests = reminders.map(billDueReminderRequest);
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
  if (key === scheduledKeys.get(ledgerId)) return;
  await scheduleBillDueReminders(ledgerId, requests);
  scheduledKeys.set(ledgerId, key);
}
