import type {
  Account,
  InvestmentContribution,
  InvestmentHolding,
  RateTable,
  RecurringTransactionRule,
} from '~/types';
import { convert, resolveRate } from '~/utils/currency';
import { nextRunAfter, type RepeatingPattern, runDayOf } from '~/utils/recurringRules';

import { convertToday, type InvestmentTradeDraft, planTradeMoney } from './tradeMoney';

/** One that follows money added on `date`, which is the first of them. */
export function contributionAfter(
  date: string,
  every: { pattern: RepeatingPattern; interval: number },
  money: Pick<InvestmentContribution, 'id' | 'amount' | 'moneyAccountId'>,
): InvestmentContribution | null {
  const anchorDay = runDayOf(date)?.day ?? null;
  const startDate = nextRunAfter(date, every.pattern, every.interval, anchorDay);
  return startDate === null ? null : { ...money, ...every, anchorDay, startDate };
}

/** Every day it has fallen due up to `today`, added already or not, and the next one. */
export function dueContributions(
  { pattern, interval, anchorDay, startDate }: InvestmentContribution,
  today: string,
): { days: string[]; nextDate: string } {
  const anchor = anchorDay ?? runDayOf(startDate)?.day ?? null;
  const days: string[] = [];
  let next = startDate;
  while (next <= today) {
    const after = nextRunAfter(next, pattern, interval, anchor);
    if (after === null) break;
    days.push(next);
    next = after;
  }
  return { days, nextDate: next };
}

/**
 * The same one from the first day still to be added (`added` are those that
 * ever were), or its next day when all are: to go on with another rhythm, or in
 * a copy of the ledger, without repeating or missing any.
 */
export function contributionFrom(
  contribution: InvestmentContribution,
  added: ReadonlySet<string>,
  today: string,
): InvestmentContribution {
  const { days, nextDate } = dueContributions(contribution, today);
  return {
    ...contribution,
    anchorDay: contribution.anchorDay ?? runDayOf(contribution.startDate)?.day ?? null,
    startDate: days.find((day) => !added.has(day)) ?? nextDate,
  };
}

/** What counts toward the free limit on recurring entries: the rules, and these. */
export function countRepeating(
  rules: readonly RecurringTransactionRule[],
  holdings: readonly Pick<InvestmentHolding, 'contribution'>[],
): number {
  return rules.length + holdings.filter(({ contribution }) => contribution).length;
}

type Money = Pick<Account, 'id' | 'currency'>;

/** The purchase one contribution makes; null while a currency in it has no rate. */
export function contributionTrade(
  holding: Pick<InvestmentHolding, 'currency'>,
  account: Money,
  moneyAccount: Money | null,
  amount: number,
  date: string,
  rateTable: RateTable,
) {
  const { currency } = holding;
  if (moneyAccount) {
    for (const { currency: other } of [account, moneyAccount]) {
      if (resolveRate(currency, other, rateTable) === null) return null;
    }
  }
  const draft: InvestmentTradeDraft = {
    type: 'buy',
    date,
    // Tracked by its worth, it is counted in money at a price of 1.
    quantity: amount,
    price: 1,
    fee: 0,
    currency,
    moneyAccountId: moneyAccount?.id ?? null,
  };
  const into = convertToday(
    currency,
    account,
    moneyAccount,
    (value, from, to) => convert(value, from, to, rateTable).value,
  );
  return { ...draft, ...planTradeMoney(draft, account, moneyAccount, into) };
}
