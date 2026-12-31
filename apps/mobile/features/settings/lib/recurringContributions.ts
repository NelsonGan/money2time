import { GENERATED_ID } from '~/features/cloudSync/lib/rowCodec';
import { contributionFrom } from '~/features/investments/lib/contributions';
import { priceInCurrency } from '~/features/investments/lib/priceCurrency';
import { soloHoldingOf } from '~/features/investments/lib/soloInvestments';
import type { CreateTransactionInput } from '~/lib/repositories/transactionsRepository';
import type {
  Account,
  InvestmentContribution,
  InvestmentEntry,
  InvestmentHolding,
  RateTable,
  RecurringTransactionRule,
  TransactionWithRelations,
} from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { resolveRate } from '~/utils/currency';
import { dayKeyFromIsoLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { newId } from '~/utils/id';
import { runDayOf, storedRecurrenceOf } from '~/utils/recurringRules';

import type { RecurringRun } from './recurringMonth';
import type { RecurringDetails } from './recurringRuleDraft';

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
        recurrenceWeekdays: null,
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

/**
 * The investments that can be given money from no account: on their own,
 * tracked by their worth, and not given any by themselves yet. By account id.
 */
export function untrackedTargets(
  accounts: readonly Account[],
  holdings: readonly InvestmentHolding[],
  rateTable: RateTable,
): ReadonlyMap<string, InvestmentHolding> {
  const targets = new Map<string, InvestmentHolding>();
  for (const account of accounts) {
    const holding = soloHoldingOf(account.id, holdings);
    if (!holding || holding.unit !== 'value' || holding.contribution) continue;
    if (isAccountArchived(account)) continue;
    if (resolveRate(account.currency, holding.currency, rateTable) === null) continue;
    targets.set(account.id, holding);
  }
  return targets;
}

/** What a new rule from no account gives `holding` by itself; null without a rate, or with nothing to give. */
export function untrackedContribution(
  { amount, currency }: Pick<CreateTransactionInput, 'amount' | 'currency'>,
  { frequency, interval, nextRunDate }: RecurringDetails,
  holding: InvestmentHolding,
  rateTable: RateTable,
): InvestmentContribution | null {
  const converted = priceInCurrency(amount, currency, holding.currency, rateTable);
  const given = converted === null ? 0 : normalizeMoneyAmount(converted);
  if (given <= 0) return null;
  const startDate = dayKeyFromIsoLocal(nextRunDate);
  return {
    id: newId(),
    amount: given,
    moneyAccountId: null,
    ...storedRecurrenceOf(frequency, interval),
    anchorDay: runDayOf(startDate)?.day ?? null,
    startDate,
  };
}
