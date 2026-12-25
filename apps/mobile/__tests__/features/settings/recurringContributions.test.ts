import {
  contributionRuleId,
  contributionRules,
  contributionRuns,
  holdingOfContributionRule,
  untrackedContribution,
  untrackedTargets,
} from '~/features/settings/lib/recurringContributions';
import { newRecurringDetails } from '~/features/settings/lib/recurringRuleDraft';
import type {
  Account,
  InvestmentEntry,
  InvestmentHolding,
  TransactionWithRelations,
} from '~/types';
import { buildRateTable } from '~/utils/currency';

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

it('offers no account only for what can be given money that way, and once', () => {
  const account = (id: string) => ({ id, type: 'investment', currency: 'MYR' }) as Account;
  const holding = (id: string, more: Partial<InvestmentHolding>) =>
    ({
      id,
      accountId: id,
      solo: true,
      unit: 'value',
      currency: 'MYR',
      ...more,
    }) as InvestmentHolding;
  const targets = untrackedTargets(
    [account('kdi'), account('epf'), account('gold'), account('broker'), account('bank')],
    [
      holding('kdi', {}),
      holding('epf', { contribution: epf.contribution }),
      holding('gold', { unit: 'gram' }),
      holding('broker', { solo: false }),
    ],
    buildRateTable('MYR', []),
  );
  expect([...targets.keys()]).toEqual(['kdi']);
});

it('makes what a rule from no account gives', () => {
  expect(
    untrackedContribution(
      { amount: 100, currency: 'MYR' },
      { ...newRecurringDetails('2027-01-31'), interval: 2 },
      epf,
      buildRateTable('MYR', []),
    ),
  ).toMatchObject({
    amount: 100,
    moneyAccountId: null,
    pattern: 'monthly',
    interval: 2,
    anchorDay: 31,
    startDate: '2027-01-31',
  });
});

it('gives nothing when it rounds to nothing', () => {
  expect(
    untrackedContribution(
      { amount: 0.001, currency: 'MYR' },
      newRecurringDetails('2027-01-31'),
      epf,
      buildRateTable('MYR', []),
    ),
  ).toBeNull();
});
