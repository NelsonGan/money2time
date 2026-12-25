import { GENERATED_ID } from '~/features/cloudSync/lib/rowCodec';
import { dueContributions } from '~/features/investments/lib/contributions';
import type {
  InvestmentHolding,
  RecurringTransactionRule,
  TransactionWithRelations,
} from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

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
): RecurringTransactionRule[] {
  return holdings.flatMap((holding): RecurringTransactionRule[] => {
    const { contribution } = holding;
    if (!contribution) return [];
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
        // What is due by today was added already.
        nextRunDate: dueContributions(contribution, today).nextDate,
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

/** The transfers that paid for them. One that is not tracked has none. */
export function contributionRuns(
  transactions: readonly TransactionWithRelations[],
  holdings: readonly InvestmentHolding[],
): RecurringRun[] {
  const ruleIds = new Map(
    holdings.flatMap(({ id, contribution }) =>
      contribution ? [[contribution.id, contributionRuleId(id)] as const] : [],
    ),
  );
  if (ruleIds.size === 0) return [];
  return transactions.flatMap((transaction) => {
    if (transaction.type !== 'transfer' || !transaction.id.startsWith(GENERATED_ID)) return [];
    const contributionId = transaction.id.slice(GENERATED_ID.length).split(':')[0]!;
    const ruleId = ruleIds.get(contributionId);
    return ruleId
      ? [{ ruleId, dayKey: dayKeyFromIsoLocal(transaction.date), transaction, spend: 0 }]
      : [];
  });
}
