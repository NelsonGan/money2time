import { suggestSubscriptionLogo } from '~/constants/subscriptionLogos';
import { ownTransferRuleReporting, transferRuleReporting } from '~/features/loans/lib/loanMath';
import {
  NO_RECURRING_RULE_FEE,
  recurringRuleFeeDraft,
  recurringRuleFeeFieldsOnSave,
  type TransferFeeDraft,
} from '~/features/transactions/lib/transferFee';
import type { CreateRecurringRuleInput } from '~/lib/repositories/recurringRulesRepository';
import type { CreateTransactionInput } from '~/lib/repositories/transactionsRepository';
import type { Account, RecurringTransactionRule } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';
import {
  firstRunOnWeekdays,
  normalizeWeekdays,
  type RecurrenceFrequency,
  recurrenceFrequencyOf,
  storedRecurrenceOf,
  weekdayOf,
} from '~/utils/recurringRules';

/** What each run writes, as the transaction editor hands it over. Its date is not used. */
export interface RecurringTemplate {
  transaction: CreateTransactionInput;
  transferFee: TransferFeeDraft | null;
}

/** When a rule runs, and how it looks on the Recurring page. */
export interface RecurringDetails {
  /** Null until the user names it: it then goes by its transaction (`ruleNameOf`). */
  name: string | null;
  /** Undefined until the user picks one (or none): it then follows the name (`ruleLogoOf`). */
  logoId: string | null | undefined;
  frequency: RecurrenceFrequency;
  interval: number;
  /** The days a weekly rule runs on, when more than one; null for the next run's own weekday. */
  weekdays: number[] | null;
  /** The next run's day, `YYYY-MM-DD`. */
  nextRunDate: string;
  /** The last day it can run on, or null for no end. */
  endDate: string | null;
  isActive: boolean;
}

export type AccountOf = (id: string | null | undefined) => Account | undefined;
type ConvertAmount = (amount: number, from: string, to: string) => number;

export function newRecurringDetails(nextRunDate: string): RecurringDetails {
  return {
    name: null,
    logoId: undefined,
    frequency: 'monthly',
    interval: 1,
    weekdays: null,
    nextRunDate,
    endDate: null,
    isActive: true,
  };
}

export function recurringDetailsOf(rule: RecurringTransactionRule): RecurringDetails {
  return {
    name: rule.name,
    // A rule never given a logo still gets one suggested from its name.
    logoId: rule.logoId ?? undefined,
    ...recurrenceFrequencyOf(rule.recurrencePattern, rule.recurrenceInterval),
    weekdays: rule.recurrenceWeekdays,
    nextRunDate: dayKeyFromIsoLocal(rule.nextRunDate),
    endDate: rule.endDate ? dayKeyFromIsoLocal(rule.endDate) : null,
    isActive: rule.isActive,
  };
}

type Schedule = Pick<RecurringDetails, 'frequency' | 'interval' | 'weekdays' | 'nextRunDate'>;

const EVERY_WEEKDAY: readonly number[] = [0, 1, 2, 3, 4, 5, 6];

/**
 * The weekdays the page shows as picked, or null when it shows none: only a
 * weekly rule has them, and an every-day one, whose days off are turned off.
 */
export function shownWeekdays(details: Schedule): readonly number[] | null {
  if (details.frequency === 'daily') return details.interval === 1 ? EVERY_WEEKDAY : null;
  if (details.frequency !== 'weekly') return null;
  const own = weekdayOf(details.nextRunDate);
  return details.weekdays ?? (own === null ? null : [own]);
}

/**
 * What a tap on a weekday changes. A day off turns an every-day rule into a
 * weekly one on the rest, and the last day back on turns it back. The next run
 * moves on to a picked day; the only day left cannot be turned off.
 */
export function toggleWeekday(details: Schedule, day: number): Partial<Schedule> {
  const shown = shownWeekdays(details);
  if (!shown) return {};
  const next = shown.includes(day) ? shown.filter((item) => item !== day) : [...shown, day];
  if (next.length === 0) return {};
  if (next.length === EVERY_WEEKDAY.length && details.interval === 1) {
    return { frequency: 'daily', weekdays: null };
  }
  return {
    frequency: 'weekly',
    weekdays: normalizeWeekdays(next),
    nextRunDate: firstRunOnWeekdays(details.nextRunDate, next),
  };
}

/** The next run picked on a calendar: on one of the rule's weekdays, when it has several. */
export function pickNextRun(details: Schedule, dayKey: string): Partial<Schedule> {
  return {
    nextRunDate:
      details.frequency === 'weekly' ? firstRunOnWeekdays(dayKey, details.weekdays) : dayKey,
  };
}

/** The rule's fee as the fee sheet edits it: in the paying account's currency. */
function openedFeeOf(
  rule: RecurringTransactionRule,
  accountOf: AccountOf,
  convertAmount: ConvertAmount,
): TransferFeeDraft | null {
  return recurringRuleFeeDraft(rule, (amount, feeCurrency, accountId) => {
    const currency = accountOf(accountId)?.currency;
    return currency && currency !== feeCurrency
      ? convertAmount(amount, feeCurrency, currency)
      : amount;
  });
}

export function recurringTemplateOf(
  rule: RecurringTransactionRule,
  accountOf: AccountOf,
  convertAmount: ConvertAmount,
): RecurringTemplate {
  return {
    transaction: {
      type: rule.type,
      amount: rule.amount,
      currency: rule.currency,
      date: rule.nextRunDate,
      accountId: rule.accountId,
      fromAccountId: rule.fromAccountId,
      toAccountId: rule.toAccountId,
      note: rule.note,
      // A transfer opens with its own reporting choice, none when its flag and
      // category are a loan's.
      ...(rule.type === 'transfer'
        ? ownTransferRuleReporting(rule, accountOf(rule.toAccountId))
        : { categoryId: rule.categoryId }),
    },
    transferFee: openedFeeOf(rule, accountOf, convertAmount),
  };
}

/** The name a rule goes by: its own, else its transaction's note, else `fallback`. */
export function ruleNameOf(
  name: string | null,
  transaction: Pick<CreateTransactionInput, 'note'>,
  fallback: string,
): string {
  return name?.trim() || transaction.note?.trim() || fallback;
}

/** The logo picked for a rule, else the one its name suggests. */
export function ruleLogoOf(logoId: string | null | undefined, name: string): string | null {
  return logoId === undefined ? (suggestSubscriptionLogo(name)?.id ?? null) : logoId;
}

type RunDates = Pick<RecurringDetails, 'nextRunDate' | 'endDate' | 'isActive'>;

/**
 * Whether the end date leaves the rule no run. A rule that ran its course is
 * not wrong: only an end moved before the next run, or the other way round,
 * or turning the rule back on without moving either, is.
 */
export function endsBeforeNextRun(details: RunDates, opened: RunDates | null): boolean {
  if (!details.endDate || details.endDate >= details.nextRunDate) return false;
  if (details.isActive && opened && !opened.isActive) return true;
  return details.endDate !== opened?.endDate || details.nextRunDate !== opened.nextRunDate;
}

/** What saving writes, for a new rule or over `rule`. */
export function recurringRuleInputOf({
  template: { transaction, transferFee },
  details,
  fallbackName,
  rule,
  openedFee,
  accountOf,
}: {
  template: RecurringTemplate;
  details: RecurringDetails;
  fallbackName: string;
  rule: RecurringTransactionRule | null;
  /** The fee as `recurringTemplateOf` opened it: worked out again, a newer rate reads as an edit. */
  openedFee: TransferFeeDraft | null;
  accountOf: AccountOf;
}): CreateRecurringRuleInput {
  const name = ruleNameOf(details.name, transaction, fallbackName);
  const { pattern, interval } = storedRecurrenceOf(details.frequency, details.interval);
  const shared = {
    name,
    logoId: ruleLogoOf(details.logoId, name),
    amount: transaction.amount,
    // The currency code, not its symbol: the runner converts by it.
    currency: transaction.currency,
    note: transaction.note ?? null,
    recurrencePattern: pattern,
    recurrenceInterval: interval,
    recurrenceWeekdays: pattern === 'weekly' ? details.weekdays : null,
    nextRunDate: details.nextRunDate,
    endDate: details.endDate,
    isActive: details.isActive,
  };
  if (transaction.type !== 'transfer') {
    return {
      ...shared,
      type: transaction.type === 'income' ? 'income' : 'expense',
      accountId: transaction.accountId ?? null,
      categoryId: transaction.categoryId ?? null,
      fromAccountId: null,
      toAccountId: null,
      // No longer a transfer, so there is nothing to stamp.
      countsAsExpense: false,
      countsAsIncome: false,
      ...NO_RECURRING_RULE_FEE,
    };
  }
  const transfer = {
    fromAccountId: transaction.fromAccountId ?? null,
    toAccountId: transaction.toAccountId ?? null,
  };
  // A rule paying into a loan inherits the loan's reporting setting. Every
  // other transfer rule follows the choice in the editor.
  const reporting = transferRuleReporting(accountOf(transfer.toAccountId), transaction);
  return {
    ...shared,
    type: 'transfer',
    ...transfer,
    accountId: null,
    categoryId: reporting.categoryId,
    countsAsExpense: reporting.countsAsExpense,
    countsAsIncome: reporting.countsAsIncome ?? false,
    // Written beside every run, in the paying account's currency; a fee left
    // as it opened keeps what the rule stores.
    ...recurringRuleFeeFieldsOnSave({
      draft: transferFee,
      opened: openedFee,
      rule,
      transfer,
      currencyOf: (accountId) => accountOf(accountId)?.currency,
    }),
  };
}
