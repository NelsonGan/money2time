import {
  contributionRuleId,
  contributionRules,
  contributionRuns,
  holdingOfContributionRule,
} from '~/features/settings/lib/recurringContributions';
import type { InvestmentEntry, InvestmentHolding, TransactionWithRelations } from '~/types';

const epf = {
  id: 'epf',
  accountId: 'savings',
  name: 'EPF',
  currency: 'MYR',
  contribution: {
    id: 'c1',
    amount: 500,
    moneyAccountId: 'bank',
    pattern: 'monthly',
    interval: 1,
    anchorDay: 31,
    startDate: '2026-10-31',
  },
} as InvestmentHolding;
const gold = { id: 'gold', accountId: 'gold', name: 'Gold' } as InvestmentHolding;

it('lists the money an investment is given by itself, on its next day', () => {
  const rules = contributionRules(
    [epf, gold],
    '2026-12-25',
    () => new Set(['2026-10-31', '2026-11-30']),
  );
  expect(rules).toHaveLength(1);
  expect(rules[0]).toMatchObject({
    name: 'EPF',
    type: 'transfer',
    amount: 500,
    fromAccountId: 'bank',
    toAccountId: 'savings',
    nextRunDate: '2026-12-31',
  });
  expect(holdingOfContributionRule(rules[0]!.id)).toBe('epf');
  expect(holdingOfContributionRule('an-ordinary-rule')).toBeNull();
});

it('finds each time it was added, paid by an account or not, and once stopped too', () => {
  const entry = (id: string, transactionId: string | null) =>
    ({
      id,
      holdingId: 'epf',
      type: 'buy',
      date: '2026-11-30',
      quantity: 500,
      transactionId,
    }) as InvestmentEntry;
  const paid = { id: 't1', type: 'transfer', amount: 120 } as TransactionWithRelations;
  const runs = contributionRuns(
    [entry('ic:c1:2026-11-30', 't1'), entry('ic:c1:2026-10-31', null), entry('typed', null)],
    [{ ...epf, contribution: null }, gold],
    new Map([['t1', paid]]),
  );
  expect(runs).toHaveLength(2);
  expect(runs[0]).toMatchObject({ ruleId: contributionRuleId('epf'), transaction: paid });
  expect(runs[1]!.transaction).toMatchObject({ amount: 500, currency: 'MYR', note: 'EPF' });
});
