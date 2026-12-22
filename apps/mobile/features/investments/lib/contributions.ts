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

/** As far as one look goes to catch up: nine years of weekly ones. */
const MOST_AT_ONCE = 500;

/** One that follows money added on `date`, which is the first of them. */
export function contributionAfter(
  date: string,
  every: { pattern: RepeatingPattern; interval: number },
  money: Pick<InvestmentContribution, 'amount' | 'moneyAccountId'>,
): InvestmentContribution | null {
  const anchorDay = runDayOf(date)?.day ?? null;
  const nextDate = nextRunAfter(date, every.pattern, every.interval, anchorDay);
  return nextDate === null ? null : { ...money, ...every, anchorDay, nextDate };
}

/** The days it fell due up to `today`, and the next one after them. */
export function dueContributions(
  { pattern, interval, anchorDay, nextDate }: InvestmentContribution,
  today: string,
): { days: string[]; nextDate: string } {
  const days: string[] = [];
  let next = nextDate;
  while (next <= today && days.length < MOST_AT_ONCE) {
    const after = nextRunAfter(next, pattern, interval, anchorDay);
    if (after === null) break;
    days.push(next);
    next = after;
  }
  return { days, nextDate: next };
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
