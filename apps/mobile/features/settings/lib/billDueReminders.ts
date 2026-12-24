import type { Account, BillDueDaysBefore, BillDueSchedule, NotificationPreferences } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { normalizeMoneyAmount } from '~/utils/formatters';
import {
  clampStatementDate,
  type CreditSummary,
  earlierStatement,
  getCreditCycleDates,
} from '~/utils/statementPeriods';

/** Which days before a bill, and at what time of day (local), to remind about it. */
export type BillDueReminderSchedule = BillDueSchedule;

/** The default schedule and the cards set apart from it. */
export type BillDueSchedules = Pick<
  NotificationPreferences['billDue'],
  'daysBefore' | 'hour' | 'minute' | 'cards'
>;

/** The schedule one card follows: its own, the default, or null when it is off. */
export function billDueScheduleFor(
  schedules: BillDueSchedules,
  accountId: string,
): BillDueReminderSchedule | null {
  const card = schedules.cards[accountId];
  if (!card) return schedules;
  if (!card.enabled) return null;
  return card.custom ?? schedules;
}

export type BillDueAccount = Pick<
  Account,
  | 'id'
  | 'name'
  | 'type'
  | 'currency'
  | 'creditStatementDay'
  | 'creditDueDay'
  | 'creditDueDaysAfterStatement'
  | 'archivedAt'
>;

/** A credit card and where its bills stood at `asOf`, all a card's reminders are worked out from. */
export interface BillDueCard {
  account: BillDueAccount;
  summary: CreditSummary;
  /** When `summary` was worked out: which bill it owes depends on the date. */
  asOf: Date;
}

/** One reminder about a card's next bill, and what that bill asks for. */
export interface BillDueReminder {
  accountId: string;
  accountName: string;
  /** In the card's own currency. */
  amount: number;
  currency: string;
  dueDate: Date;
  daysBefore: BillDueDaysBefore;
  remindAt: Date;
}

/**
 * The reminders for a credit card's next bill: one for each of the schedule's
 * days before it is due, at its time of day, soonest first. The due date is
 * the one the card's chips show (`getCreditCycleDates`): an issued statement
 * still unpaid, or else the next one, which will bill what has been spent
 * since.
 *
 * Empty when there is nothing to remind about: not a live credit card, no due
 * date set, nothing owed on that bill, or every reminder time has passed. The
 * caller schedules again whenever the card's balance changes, so paying the
 * bill moves the reminders on to the next one.
 *
 * `asOf` is when `summary` was worked out, if earlier than `now`: the bill is
 * found as of then (a statement closing since would otherwise read the amount
 * still unbilled then as the next bill's), and only the reminders still ahead
 * of `now` are kept.
 */
export function billDueRemindersFor(
  account: BillDueAccount,
  summary: CreditSummary,
  now: Date,
  schedule: BillDueReminderSchedule,
  asOf: Date = now,
): BillDueReminder[] {
  if (account.type !== 'credit' || isAccountArchived(account)) return [];
  const payable = normalizeMoneyAmount(summary.payable);
  const earlierPayable = normalizeMoneyAmount(summary.earlierPayable);
  const dueDaysAfterStatement = account.creditDueDaysAfterStatement ?? null;
  const reminders = (amount: number, dueDate: Date): BillDueReminder[] => {
    if (amount <= 0) return [];
    return schedule.daysBefore.flatMap((daysBefore) => {
      const remindAt = new Date(
        dueDate.getFullYear(),
        dueDate.getMonth(),
        dueDate.getDate() - daysBefore,
        schedule.hour,
        schedule.minute,
      );
      if (remindAt.getTime() <= now.getTime()) return [];
      return [
        {
          accountId: account.id,
          accountName: account.name,
          amount,
          currency: account.currency,
          dueDate,
          daysBefore,
          remindAt,
        },
      ];
    });
  };

  // An earlier statement still owed comes first under a days-after rule, for
  // what is left on it, while its due date falls after the latest statement
  // (`earlierStatement`, as the card's chips show it). Once its last reminder
  // has passed (the bill is late), the latest statement's bill, which the late
  // amount is part of, is the one still ahead to remind about.
  if (
    payable > 0 &&
    earlierPayable > 0 &&
    dueDaysAfterStatement != null &&
    account.creditStatementDay != null
  ) {
    const earlier = earlierStatement(account.creditStatementDay, dueDaysAfterStatement, asOf);
    const earlierReminders = earlier ? reminders(earlierPayable, earlier.dueDate) : [];
    if (earlierReminders.length > 0) return earlierReminders;
  }

  const amount = payable > 0 ? payable : normalizeMoneyAmount(summary.outstanding);
  // A fixed due day with no statement day to count from: the next one after
  // now is next month's from the due date's first moment, so a reminder on the
  // due date itself would never come. This month's bill comes first while one
  // of its reminders is still ahead.
  if (account.creditStatementDay == null && account.creditDueDay != null) {
    const thisMonths = reminders(
      amount,
      clampStatementDate(asOf.getFullYear(), asOf.getMonth(), account.creditDueDay),
    );
    if (thisMonths.length > 0) return thisMonths;
  }

  const { dueDate } = getCreditCycleDates(
    account.creditStatementDay,
    account.creditDueDay,
    asOf,
    payable > 0,
    dueDaysAfterStatement,
  );
  if (!dueDate) return [];
  return reminders(amount, dueDate);
}

/** Every card's reminders still ahead of `now`, each on its own schedule, soonest first. */
export function billDueRemindersForCards(
  cards: readonly BillDueCard[],
  now: Date,
  schedules: BillDueSchedules,
): BillDueReminder[] {
  return cards
    .flatMap(({ account, summary, asOf }) => {
      const schedule = billDueScheduleFor(schedules, account.id);
      return schedule ? billDueRemindersFor(account, summary, now, schedule, asOf) : [];
    })
    .sort((a, b) => a.remindAt.getTime() - b.remindAt.getTime());
}
