import type { Account } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { normalizeMoneyAmount } from '~/utils/formatters';
import {
  type CreditSummary,
  earlierStatement,
  getCreditCycleDates,
} from '~/utils/statementPeriods';

/** Hour of the day (local time) a card's bill reminder fires, the day before it is due. */
export const BILL_DUE_REMINDER_HOUR = 9;

type BillDueAccount = Pick<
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

/** When to remind about one card's next bill, and what that bill asks for. */
export interface BillDueReminder {
  accountId: string;
  accountName: string;
  /** In the card's own currency. */
  amount: number;
  currency: string;
  dueDate: Date;
  remindAt: Date;
}

/**
 * The reminder for a credit card's next bill: the day before it is due, at
 * `BILL_DUE_REMINDER_HOUR`. The due date is the one the card's chips show
 * (`getCreditCycleDates`): an issued statement still unpaid, or else the next
 * one, which will bill what has been spent since.
 *
 * Null when there is nothing to remind about: not a live credit card, no due
 * date set, nothing owed on that bill, or the reminder time has passed. The
 * caller schedules again whenever the card's balance changes, so paying the
 * bill moves the reminder on to the next one.
 */
export function billDueReminderFor(
  account: BillDueAccount,
  summary: CreditSummary,
  now: Date,
): BillDueReminder | null {
  if (account.type !== 'credit' || isAccountArchived(account)) return null;
  const payable = normalizeMoneyAmount(summary.payable);
  const earlierPayable = normalizeMoneyAmount(summary.earlierPayable);
  const dueDaysAfterStatement = account.creditDueDaysAfterStatement ?? null;
  const reminder = (amount: number, dueDate: Date): BillDueReminder | null => {
    if (amount <= 0) return null;
    const remindAt = new Date(
      dueDate.getFullYear(),
      dueDate.getMonth(),
      dueDate.getDate() - 1,
      BILL_DUE_REMINDER_HOUR,
    );
    if (remindAt.getTime() <= now.getTime()) return null;
    return {
      accountId: account.id,
      accountName: account.name,
      amount,
      currency: account.currency,
      dueDate,
      remindAt,
    };
  };

  // An earlier statement still owed comes first under a days-after rule, for
  // what is left on it, while its due date falls after the latest statement
  // (`earlierStatement`, as the card's chips show it). Once its reminder time
  // has passed (the bill is late), the latest statement's bill, which the late
  // amount is part of, is the one still ahead to remind about.
  if (
    payable > 0 &&
    earlierPayable > 0 &&
    dueDaysAfterStatement != null &&
    account.creditStatementDay != null
  ) {
    const earlier = earlierStatement(account.creditStatementDay, dueDaysAfterStatement, now);
    const earlierReminder = earlier ? reminder(earlierPayable, earlier.dueDate) : null;
    if (earlierReminder) return earlierReminder;
  }

  const { dueDate } = getCreditCycleDates(
    account.creditStatementDay,
    account.creditDueDay,
    now,
    payable > 0,
    dueDaysAfterStatement,
  );
  if (!dueDate) return null;
  return reminder(payable > 0 ? payable : normalizeMoneyAmount(summary.outstanding), dueDate);
}
