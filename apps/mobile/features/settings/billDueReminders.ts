import { I18n } from '~/lib/i18n';
import {
  type BillDueReminderRequest,
  cancelBillDueReminders,
  getPermissionStatus,
  scheduleBillDueReminders,
} from '~/services/notifications';
import type { BillDueDaysBefore } from '~/types';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency, formatWeekdayMonthDay } from '~/utils/formatters';

import type { BillDueReminder } from './lib/billDueReminders';

/**
 * Keeps each credit card's reminders for its next bill (one per chosen day
 * before it is due) in step with the cards. `BillDueReminderSync` calls it for the open ledger
 * whenever a card, a balance or the setting changes, so a paid bill drops its
 * reminder and a new statement gets one. Each ledger's reminders are kept
 * apart, so opening another ledger leaves them scheduled. The setting is the
 * phone's, so turning it off cancels every ledger's reminders, and turning it
 * back on restores the other ledgers' last ones until each is opened again.
 */

/** What was last scheduled for each ledger, so an unchanged set does not reschedule. */
const scheduledKeys = new Map<string, string>();
/** What was last scheduled for each ledger, to restore after the setting is back on. */
const scheduledRequests = new Map<string, readonly BillDueReminderRequest[]>();
/** Every ledger's reminders were cancelled for the setting being off. */
let cancelledAll = false;

/**
 * Forget what was scheduled, for a caller that cancelled every notification
 * (a full data reset), so the next sync schedules the reminders again.
 */
export function forgetScheduledBillDueReminders(): void {
  scheduledKeys.clear();
  scheduledRequests.clear();
  cancelledAll = false;
}

/**
 * At most this many of a ledger's reminders are scheduled at once, the
 * soonest: iOS keeps only 64 scheduled notifications per app, shared with
 * every other reminder. The rest are scheduled by a later sync (each return
 * to the app runs one) as these fire.
 */
export const MAX_BILL_DUE_REMINDERS = 24;

const TITLE_KEYS: Record<BillDueDaysBefore, string> = {
  0: 'notifications.content.bill_due_title_today',
  1: 'notifications.content.bill_due_title',
  3: 'notifications.content.bill_due_title_3_days',
  7: 'notifications.content.bill_due_title_week',
};

function billDueReminderRequest(reminder: BillDueReminder): BillDueReminderRequest {
  return {
    accountId: reminder.accountId,
    daysBefore: reminder.daysBefore,
    date: reminder.remindAt,
    title: I18n.t(TITLE_KEYS[reminder.daysBefore], { name: reminder.accountName }),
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
  return queue(() => runBillDueReminderSync(ledgerId, reminders, enabled));
}

/** Cancels one deleted ledger's reminders, leaving every other ledger's. */
export function cancelLedgerBillDueReminders(ledgerId: string): Promise<void> {
  return queue(async () => {
    scheduledKeys.delete(ledgerId);
    scheduledRequests.delete(ledgerId);
    await scheduleBillDueReminders(ledgerId, []);
  });
}

function queue(task: () => Promise<void>): Promise<void> {
  const run = pendingSync.then(task);
  pendingSync = run.catch(() => undefined);
  return run;
}

function requestKey(requests: readonly BillDueReminderRequest[]): string {
  return JSON.stringify(
    requests.map((request) => [
      request.accountId,
      request.daysBefore,
      request.date.getTime(),
      request.title,
      request.body,
    ]),
  );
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
  const requests = [...reminders]
    .sort((a, b) => a.remindAt.getTime() - b.remindAt.getTime())
    .slice(0, MAX_BILL_DUE_REMINDERS)
    .map(billDueReminderRequest);
  const restore = cancelledAll
    ? [...scheduledRequests].filter(([id, list]) => id !== ledgerId && list.length > 0)
    : [];
  // Cancelling needs no permission; scheduling does, and is retried on the
  // next sync once it is granted.
  if ((requests.length > 0 || restore.length > 0) && (await getPermissionStatus()) !== 'granted') {
    return;
  }
  if (cancelledAll) {
    // Back on: the other ledgers get their last reminders back (those still
    // ahead) until each is opened and syncs its own cards again.
    const now = Date.now();
    for (const [id, list] of restore) {
      const ahead = list.filter((request) => request.date.getTime() > now);
      await scheduleBillDueReminders(id, ahead);
      scheduledKeys.set(id, requestKey(ahead));
    }
    cancelledAll = false;
  }
  const key = requestKey(requests);
  if (key === scheduledKeys.get(ledgerId)) return;
  await scheduleBillDueReminders(ledgerId, requests);
  scheduledKeys.set(ledgerId, key);
  scheduledRequests.set(ledgerId, requests);
}
