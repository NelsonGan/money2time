import { I18n } from '~/lib/i18n';
import {
  type BillDueReminderRequest,
  cancelBillDueReminders,
  getPermissionStatus,
  scheduleBillDueReminders,
} from '~/services/notifications';
import type { BillDueDaysBefore, NotificationPreferences } from '~/types';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency, formatWeekdayMonthDay } from '~/utils/formatters';

import {
  type BillDueCard,
  type BillDueReminder,
  billDueRemindersForCards,
} from './lib/billDueReminders';

/**
 * Keeps each credit card's reminders for its next bill (one per chosen day
 * before it is due) in step with the cards. `BillDueReminderSync` calls it for
 * the open ledger whenever a card, a balance or the setting changes, so a paid
 * bill drops its reminders and a new statement gets them. Each ledger's
 * reminders are kept apart, so opening another ledger leaves them scheduled.
 *
 * The setting is the phone's, so it applies to every ledger: each ledger's
 * cards are remembered as they were last seen, and every sync works out every
 * remembered ledger's reminders from them. A ledger is scheduled again only
 * when its set differs from what it last scheduled, leaving out reminders
 * that have fired since: so a new choice of days, time or language, the
 * setting back on, the shared cap moving, or a ledger skipped earlier (no
 * permission yet, a failure) all reach it, and a reminder firing does not. A
 * ledger not opened since the app started is caught up when it is opened.
 */

/** Each ledger's cards as last seen, to work its reminders out again. */
const ledgerCards = new Map<string, readonly BillDueCard[]>();
/** What was last scheduled for each ledger, so an unchanged set does not reschedule. */
const scheduled = new Map<string, readonly BillDueReminderRequest[]>();
/** Every ledger's reminders were cancelled for the setting being off. */
let cancelledAll = false;

/**
 * Forget what was scheduled, for a caller that cancelled every notification
 * (a full data reset), so the next sync schedules the reminders again.
 */
export function forgetScheduledBillDueReminders(): void {
  ledgerCards.clear();
  scheduled.clear();
  cancelledAll = false;
}

/**
 * At most this many reminders, the soonest of every ledger's, are scheduled
 * at once: iOS keeps only 64 scheduled notifications per app, shared with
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
  cards: readonly BillDueCard[],
  prefs: NotificationPreferences['billDue'],
): Promise<void> {
  return queue(() => runBillDueReminderSync(ledgerId, cards, prefs));
}

/** Cancels one deleted ledger's reminders, leaving every other ledger's. */
export function cancelLedgerBillDueReminders(ledgerId: string): Promise<void> {
  return queue(async () => {
    ledgerCards.delete(ledgerId);
    scheduled.delete(ledgerId);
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
  cards: readonly BillDueCard[],
  prefs: NotificationPreferences['billDue'],
): Promise<void> {
  ledgerCards.set(ledgerId, cards);
  if (!prefs.enabled) {
    // The open ledger's sync is the only one running, so the other ledgers'
    // reminders are cancelled here too, or they would still fire.
    if (cancelledAll) return;
    await cancelBillDueReminders();
    scheduled.clear();
    cancelledAll = true;
    return;
  }

  const now = new Date();
  const byLedger = new Map<string, BillDueReminder[]>(
    [...ledgerCards.keys()].map((id) => [id, []]),
  );
  [...ledgerCards]
    .flatMap(([id, list]) =>
      billDueRemindersForCards(list, now, prefs).map((reminder) => ({ id, reminder })),
    )
    .sort((a, b) => a.reminder.remindAt.getTime() - b.reminder.remindAt.getTime())
    .slice(0, MAX_BILL_DUE_REMINDERS)
    .forEach(({ id, reminder }) => byLedger.get(id)?.push(reminder));

  const changed: { id: string; requests: BillDueReminderRequest[] }[] = [];
  for (const [id, reminders] of byLedger) {
    const requests = reminders.map(billDueReminderRequest);
    const last = scheduled.get(id);
    const stillAhead = last?.filter((request) => request.date.getTime() > now.getTime());
    if (!stillAhead || requestKey(requests) !== requestKey(stillAhead)) {
      changed.push({ id, requests });
    }
  }

  // Cancelling needs no permission; scheduling does. A ledger skipped for it
  // keeps its last set, so it differs again on the next sync.
  const granted =
    !changed.some(({ requests }) => requests.length > 0) ||
    (await getPermissionStatus()) === 'granted';
  const wasCancelled = cancelledAll;
  // Cleared before scheduling: once any reminder is back, turning the setting
  // off must cancel again.
  if (granted) cancelledAll = false;
  for (const { id, requests } of changed) {
    if (requests.length > 0 && !granted) continue;
    // Turning the setting off already cancelled it.
    if (requests.length > 0 || !wasCancelled) await scheduleBillDueReminders(id, requests);
    scheduled.set(id, requests);
  }
}
