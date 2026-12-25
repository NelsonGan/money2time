import { GENERATED_ID } from '~/features/cloudSync/lib/rowCodec';
import { contributionFrom } from '~/features/investments/lib/contributions';
import type {
  InvestmentEntry,
  InvestmentHolding,
  RecurringTransactionRule,
  TransactionWithRelations,
} from '~/types';

import type { RecurringRun } from './recurringMonth';

/**
 * Money an investment is given by itself is kept on the investment, but it is
 * listed and changed on the Recurring page with everything else that repeats.
 */

const PREFIX = 'contribution:';

/** What the Recurring page knows an investment's own contribution by. */
export const contributionRuleId = (holdingId: string) => `${PREFIX}${holdingId}`;

/** The investment such an id is about; null for an ordinary rule's. */
export function holdingOfContributionRule(ruleId: string): string | null {
  return ruleId.startsWith(PREFIX) ? ruleId.slice(PREFIX.length) : null;
}

/** Each contribution as the rule it would be, for the page to list. */
export function contributionRules(
  holdings: readonly InvestmentHolding[],
  today: string,
  /** The days one was ever added on, by its id (`contributionDaysAdded`). */
  daysAdded: (contributionId: string) => ReadonlySet<string>,
): RecurringTransactionRule[] {
  return holdings.flatMap((holding): RecurringTransactionRule[] => {
    if (!holding.contribution) return [];
    // From the first day still to be added.
    const contribution = contributionFrom(
      holding.contribution,
      daysAdded(holding.contribution.id),
      today,
    );
    return [
      {
        id: contributionRuleId(holding.id),
        name: holding.name,
        type: 'transfer',
        amount: contribution.amount,
        currency: holding.currency,
        toAmount: null,
        accountId: null,
        fromAccountId: contribution.moneyAccountId,
        toAccountId: holding.accountId,
        categoryId: null,
        note: null,
        logoId: null,
        recurrencePattern: contribution.pattern,
        recurrenceInterval: contribution.interval,
        nextRunDate: contribution.startDate,
        anchorDay: contribution.anchorDay,
        endDate: null,
        isActive: true,
        countsAsExpense: false,
        instalmentCount: null,
        instalmentTotal: null,
        instalmentStartDate: null,
        memberId: null,
        feeAmount: null,
        feeCurrency: null,
        feeSide: null,
        feeCategoryId: null,
        createdAt: holding.createdAt,
        updatedAt: holding.updatedAt,
        deletedAt: null,
      },
    ];
  });
}

/**
 * Every time one was added, those of one stopped since too. Paid from another
 * account it is that transfer; otherwise no transaction was made, and what the
 * investment got stands in for one.
 */
export function contributionRuns(
  entries: readonly InvestmentEntry[],
  holdings: readonly InvestmentHolding[],
  transactionById: ReadonlyMap<string, TransactionWithRelations>,
): RecurringRun[] {
  const holdingById = new Map(holdings.map((holding) => [holding.id, holding]));
  return entries.flatMap((entry) => {
    const holding = holdingById.get(entry.holdingId);
    if (entry.type !== 'buy' || !entry.id.startsWith(GENERATED_ID) || !holding) return [];
    const paid = entry.transactionId ? transactionById.get(entry.transactionId) : undefined;
    const transaction =
      paid ??
      ({
        id: entry.id,
        type: 'transfer',
        amount: entry.quantity,
        currency: holding.currency,
        date: entry.date,
        note: holding.name,
        categoryId: null,
      } as TransactionWithRelations);
    return [{ ruleId: contributionRuleId(holding.id), dayKey: entry.date, transaction, spend: 0 }];
  });
}
