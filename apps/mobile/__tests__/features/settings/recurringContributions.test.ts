import {
  contributionRuleId,
  contributionRules,
  contributionRuns,
  holdingOfContributionRule,
} from '~/features/settings/lib/recurringContributions';
import type { InvestmentHolding, TransactionWithRelations } from '~/types';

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
  const rules = contributionRules([epf, gold], '2026-12-25');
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

it('finds the transfers that paid for it, and no other', () => {
  const paid = (id: string) =>
    ({ id, type: 'transfer', date: '2026-11-30' }) as TransactionWithRelations;
  const runs = contributionRuns(
    [paid('ic:c1:2026-11-30:transfer'), paid('ic:other:2026-11-30:transfer'), paid('t1')],
    [epf, gold],
  );
  expect(runs).toHaveLength(1);
  expect(runs[0]).toMatchObject({ ruleId: contributionRuleId('epf'), dayKey: '2026-11-30' });
});
