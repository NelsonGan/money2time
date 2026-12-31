import type { RecurringTransactionRule } from '~/types';
import {
  addDaysToDayKey,
  firstRunOnWeekdays,
  isRecurringRunTransaction,
  nextRunAfter,
  normalizeWeekdays,
  parseWeekdays,
  projectRecurringOccurrences,
  recurrenceFrequencyOf,
  recurringAmountPerMonth,
  recurringExpenseDueBetween,
  recurringMonthlyExpenseTotal,
  recurringRunRuleId,
  recurringRunSpend,
  storedRecurrenceOf,
  storedWeekdaysOf,
} from '~/utils/recurringRules';

const AVERAGE_DAYS_PER_MONTH = 365.2425 / 12;

function makeRule(overrides: Partial<RecurringTransactionRule>): RecurringTransactionRule {
  return {
    id: overrides.id ?? 'r1',
    name: 'Rent',
    type: 'expense',
    amount: 100,
    currency: 'USD',
    toAmount: null,
    accountId: overrides.accountId ?? null,
    fromAccountId: overrides.fromAccountId ?? null,
    toAccountId: overrides.toAccountId ?? null,
    categoryId: null,
    note: null,
    logoId: null,
    recurrencePattern: 'monthly',
    recurrenceInterval: 1,
    recurrenceWeekdays: null,
    nextRunDate: '2026-06-01T00:00:00.000Z',
    anchorDay: null,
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
    createdAt: '2026-05-13T00:00:00.000Z',
    updatedAt: '2026-05-13T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

describe('recurringAmountPerMonth', () => {
  it('returns the amount unchanged for monthly with interval 1', () => {
    expect(recurringAmountPerMonth(100, 'monthly', 1)).toBe(100);
  });

  it('halves the per-month amount for monthly with interval 2', () => {
    expect(recurringAmountPerMonth(100, 'monthly', 2)).toBe(50);
  });

  it('multiplies daily amounts by the average days per month', () => {
    expect(recurringAmountPerMonth(1, 'daily', 1)).toBeCloseTo(AVERAGE_DAYS_PER_MONTH, 5);
  });

  it('weekly amounts approximate ~4.35 weeks per month', () => {
    expect(recurringAmountPerMonth(100, 'weekly', 1)).toBeCloseTo(
      (100 * AVERAGE_DAYS_PER_MONTH) / 7,
      5,
    );
  });

  it('yearly amounts divide by 12', () => {
    expect(recurringAmountPerMonth(1200, 'yearly', 1)).toBeCloseTo(100, 5);
  });

  it('treats zero/negative intervals as 1', () => {
    expect(recurringAmountPerMonth(100, 'monthly', 0)).toBe(100);
    expect(recurringAmountPerMonth(100, 'monthly', -5)).toBe(100);
  });
});

describe('recurringMonthlyExpenseTotal', () => {
  // 1 MYR = 0.3153 SGD, everything else already reporting-currency.
  const toSgd = (amount: number, currency: string) =>
    currency === 'MYR' ? amount * 0.3153 : amount;

  // The transfer itself is not spending, but the fee each run writes is.
  it("counts a transfer rule's fee, converted from the paying account's currency", () => {
    const topUp = makeRule({
      id: 'topup',
      type: 'transfer',
      amount: 200,
      currency: 'MYR',
      accountId: null,
      fromAccountId: 'card',
      toAccountId: 'wallet',
      feeAmount: 2,
      feeCurrency: 'MYR',
      feeSide: 'from',
      recurrencePattern: 'weekly',
    });
    expect(recurringRunSpend(topUp, toSgd)).toBeCloseTo(2 * 0.3153, 5);
    expect(recurringMonthlyExpenseTotal([topUp], toSgd)).toBeCloseTo(
      ((2 * 0.3153) / 7) * AVERAGE_DAYS_PER_MONTH,
      5,
    );
    expect(recurringRunSpend({ ...topUp, feeAmount: null }, toSgd)).toBe(0);
    expect(recurringMonthlyExpenseTotal([{ ...topUp, isActive: false }], toSgd)).toBe(0);
  });

  it('counts the fee beside a loan repayment counted as spending', () => {
    const repayment = makeRule({
      type: 'transfer',
      amount: 100,
      currency: 'SGD',
      countsAsExpense: true,
      feeAmount: 1,
      feeCurrency: 'SGD',
    });
    expect(recurringRunSpend(repayment, toSgd)).toBe(101);
  });

  it('counts a fee on every run due in a window', () => {
    const topUp = makeRule({
      type: 'transfer',
      amount: 50,
      currency: 'SGD',
      feeAmount: 0.5,
      feeCurrency: 'SGD',
      recurrencePattern: 'weekly',
      nextRunDate: new Date(2026, 5, 1).toISOString(),
    });
    // June 1, 8, 15, 22 and 29.
    expect(recurringExpenseDueBetween([topUp], '2026-06-01', '2026-06-30', toSgd)).toBeCloseTo(
      2.5,
      5,
    );
  });

  it('converts foreign-currency rules instead of counting them at face value', () => {
    const rules = [makeRule({ id: 'car', amount: 966.9, currency: 'MYR' })];
    expect(recurringMonthlyExpenseTotal(rules, toSgd)).toBeCloseTo(304.86, 2);
  });

  it('sums mixed currencies in the reporting currency', () => {
    const rules = [
      makeRule({ id: 'car', amount: 966.9, currency: 'MYR' }),
      makeRule({ id: 'rent', amount: 1000, currency: 'SGD' }),
    ];
    expect(recurringMonthlyExpenseTotal(rules, toSgd)).toBeCloseTo(1304.86, 2);
  });

  it('normalises cadence after converting', () => {
    const rules = [
      makeRule({ id: 'insurance', amount: 1200, currency: 'MYR', recurrencePattern: 'yearly' }),
    ];
    expect(recurringMonthlyExpenseTotal(rules, toSgd)).toBeCloseTo((1200 * 0.3153) / 12, 5);
  });

  it('ignores paused rules and non-expense types', () => {
    const rules = [
      makeRule({ id: 'paused', amount: 500, currency: 'MYR', isActive: false }),
      makeRule({ id: 'salary', amount: 5000, currency: 'MYR', type: 'income' }),
      makeRule({ id: 'move', amount: 200, currency: 'MYR', type: 'transfer' }),
      makeRule({ id: 'rent', amount: 1000, currency: 'SGD' }),
    ];
    expect(recurringMonthlyExpenseTotal(rules, toSgd)).toBe(1000);
  });

  // A loan's auto-repayment rule is a transfer, so the borrower's monthly
  // commitment was missing the biggest line on it while every other spending
  // readout counted the repayments it generates.
  it('counts a loan repayment rule the borrower asked to be counted as spending', () => {
    const rules = [
      makeRule({ id: 'rent', amount: 1000, currency: 'SGD' }),
      makeRule({
        id: 'car',
        name: 'Car loan repayment',
        type: 'transfer',
        amount: 2232,
        currency: 'SGD',
        fromAccountId: 'bank',
        toAccountId: 'loan',
        countsAsExpense: true,
      }),
    ];
    expect(recurringMonthlyExpenseTotal(rules, toSgd)).toBe(3232);
  });

  it('leaves an uncounted loan repayment out, as an ordinary transfer', () => {
    const rules = [
      makeRule({
        id: 'car',
        type: 'transfer',
        amount: 2232,
        currency: 'SGD',
        fromAccountId: 'bank',
        toAccountId: 'loan',
        countsAsExpense: false,
      }),
    ];
    expect(recurringMonthlyExpenseTotal(rules, toSgd)).toBe(0);
  });

  it('converts and normalises a counted repayment like any other rule', () => {
    const rules = [
      makeRule({
        id: 'car',
        type: 'transfer',
        amount: 966.9,
        currency: 'MYR',
        recurrencePattern: 'yearly',
        countsAsExpense: true,
      }),
    ];
    expect(recurringMonthlyExpenseTotal(rules, toSgd)).toBeCloseTo((966.9 * 0.3153) / 12, 5);
  });

  it('still skips a counted repayment once its rule is paused', () => {
    const rules = [
      makeRule({
        id: 'car',
        type: 'transfer',
        amount: 2232,
        currency: 'SGD',
        countsAsExpense: true,
        isActive: false,
      }),
    ];
    expect(recurringMonthlyExpenseTotal(rules, toSgd)).toBe(0);
  });

  it('is zero when there are no rules', () => {
    expect(recurringMonthlyExpenseTotal([], toSgd)).toBe(0);
  });
});

/** A run date as the runner writes it: the bare day (see recurringRunDates.test.ts). */
const localMidnight = (dayKey: string) => dayKey;

describe('nextRunAfter', () => {
  it('advances by whole days, weeks, months and years', () => {
    expect(nextRunAfter('2026-01-10T00:00:00.000Z', 'daily', 3)).toBe(localMidnight('2026-01-13'));
    expect(nextRunAfter('2026-01-10T00:00:00.000Z', 'weekly', 2)).toBe(localMidnight('2026-01-24'));
    expect(nextRunAfter('2026-01-10T00:00:00.000Z', 'monthly', 1)).toBe(
      localMidnight('2026-02-10'),
    );
    expect(nextRunAfter('2026-01-10T00:00:00.000Z', 'yearly', 1)).toBe(localMidnight('2027-01-10'));
  });

  it('clamps a month-end run date into a shorter month instead of overflowing', () => {
    expect(nextRunAfter('2026-01-31T00:00:00.000Z', 'monthly', 1)).toBe(
      localMidnight('2026-02-28'),
    );
  });

  it('returns null for a pattern that does not repeat or an unparseable date', () => {
    expect(nextRunAfter('2026-01-10T00:00:00.000Z', 'none', 1)).toBeNull();
    expect(nextRunAfter('not-a-date', 'monthly', 1)).toBeNull();
  });
});

describe('addDaysToDayKey', () => {
  it('crosses month and year boundaries', () => {
    expect(addDaysToDayKey('2026-01-30', 3)).toBe('2026-02-02');
    expect(addDaysToDayKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysToDayKey('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('projectRecurringOccurrences', () => {
  // Local-noon run dates so the projected day keys do not depend on the
  // machine's timezone offset.
  const at = (dayKey: string) => new Date(`${dayKey}T12:00:00`).toISOString();

  it('emits one occurrence per period inside the window', () => {
    const rule = makeRule({ recurrencePattern: 'weekly', nextRunDate: at('2026-06-01') });
    const occurrences = projectRecurringOccurrences([rule], {
      fromDayKey: '2026-06-01',
      days: 21,
    });
    expect(occurrences.map((o) => o.dayKey)).toEqual(['2026-06-01', '2026-06-08', '2026-06-15']);
  });

  it('excludes the day after the window closes', () => {
    const rule = makeRule({ recurrencePattern: 'daily', nextRunDate: at('2026-06-01') });
    const occurrences = projectRecurringOccurrences([rule], { fromDayKey: '2026-06-01', days: 3 });
    expect(occurrences.map((o) => o.dayKey)).toEqual(['2026-06-01', '2026-06-02', '2026-06-03']);
  });

  it('skips paused rules', () => {
    const rule = makeRule({ isActive: false, nextRunDate: at('2026-06-01') });
    expect(projectRecurringOccurrences([rule], { fromDayKey: '2026-06-01', days: 30 })).toEqual([]);
  });

  it('stops at the rule end date', () => {
    const rule = makeRule({
      recurrencePattern: 'weekly',
      nextRunDate: at('2026-06-01'),
      endDate: at('2026-06-10'),
    });
    const occurrences = projectRecurringOccurrences([rule], {
      fromDayKey: '2026-06-01',
      days: 30,
    });
    expect(occurrences.map((o) => o.dayKey)).toEqual(['2026-06-01', '2026-06-08']);
  });

  it('includes the final installment when a loan end date is a bare day key', () => {
    const rule = makeRule({
      type: 'transfer',
      nextRunDate: at('2026-07-30'),
      endDate: '2026-09-30',
    });
    const occurrences = projectRecurringOccurrences([rule], {
      fromDayKey: '2026-07-30',
      days: 100,
    });
    expect(occurrences.map((o) => o.dayKey)).toEqual(['2026-07-30', '2026-08-30', '2026-09-30']);
  });

  it('includes an advanced ISO occurrence late on a bare final day', () => {
    const rule = makeRule({
      nextRunDate: new Date('2026-09-30T23:59:59').toISOString(),
      endDate: '2026-09-30',
    });
    const occurrences = projectRecurringOccurrences([rule], {
      fromDayKey: '2026-09-30',
      days: 40,
    });
    expect(occurrences.map((o) => o.dayKey)).toEqual(['2026-09-30']);
  });

  it('preserves an explicit timestamp cutoff within the final day', () => {
    const rule = makeRule({
      nextRunDate: new Date('2026-09-30T13:00:00').toISOString(),
      endDate: new Date('2026-09-30T12:00:00').toISOString(),
    });
    expect(projectRecurringOccurrences([rule], { fromDayKey: '2026-09-30', days: 1 })).toEqual([]);
  });

  it('buckets an overdue run under the first day of the window and flags it', () => {
    const rule = makeRule({ recurrencePattern: 'monthly', nextRunDate: at('2026-05-28') });
    const occurrences = projectRecurringOccurrences([rule], {
      fromDayKey: '2026-06-01',
      days: 40,
    });
    expect(occurrences.map((o) => [o.dayKey, o.overdue])).toEqual([
      ['2026-06-01', true],
      ['2026-06-28', false],
    ]);
  });

  it('collapses a whole missed run into one overdue occurrence', () => {
    // Thirty days of a daily rule the app has not seen. The runner will write
    // those dated in the past, so only one is "still to come" in this window.
    const rule = makeRule({ recurrencePattern: 'daily', nextRunDate: at('2026-05-02') });
    const occurrences = projectRecurringOccurrences([rule], {
      fromDayKey: '2026-06-01',
      days: 3,
    });
    expect(occurrences.map((o) => [o.dayKey, o.overdue])).toEqual([
      ['2026-06-01', true],
      ['2026-06-01', false],
      ['2026-06-02', false],
      ['2026-06-03', false],
    ]);
  });

  it('orders occurrences from several rules by day', () => {
    const rules = [
      makeRule({ id: 'later', nextRunDate: at('2026-06-20') }),
      makeRule({ id: 'sooner', nextRunDate: at('2026-06-03') }),
    ];
    const occurrences = projectRecurringOccurrences(rules, {
      fromDayKey: '2026-06-01',
      days: 30,
    });
    expect(occurrences.map((o) => o.rule.id)).toEqual(['sooner', 'later']);
  });
});

describe('recurringExpenseDueBetween', () => {
  const identity = (amount: number) => amount;
  const at = (dayKey: string) => new Date(`${dayKey}T12:00:00`).toISOString();
  const rule = (overrides: Partial<RecurringTransactionRule>) =>
    makeRule({ nextRunDate: at('2026-06-01'), ...overrides });

  // The reported case: three tuition rules that all start in later years.
  const tuition = [
    rule({
      id: 'a',
      amount: 3840,
      recurrenceInterval: 24,
      nextRunDate: at('2027-01-01'),
      endDate: at('2028-12-01'),
    }),
    rule({
      id: 'b',
      amount: 7000,
      recurrenceInterval: 35,
      nextRunDate: at('2029-01-01'),
      endDate: at('2031-11-01'),
    }),
    rule({
      id: 'c',
      amount: 160,
      nextRunDate: at('2031-12-01'),
      endDate: at('2031-12-01'),
    }),
  ];

  it('counts nothing for rules that only start after the window', () => {
    expect(recurringExpenseDueBetween(tuition, '2026-09-30', '2026-09-30', identity)).toBe(0);
    expect(recurringExpenseDueBetween(tuition, '2026-09-30', '2026-12-31', identity)).toBe(0);
  });

  it('counts a long-interval rule only in the year it actually charges', () => {
    expect(recurringExpenseDueBetween(tuition, '2027-01-01', '2027-12-31', identity)).toBe(3840);
    // 2027 is the next run of the 24-month rule; its following run (2029) is past its end.
    expect(recurringExpenseDueBetween(tuition, '2026-09-30', '2028-12-31', identity)).toBe(3840);
  });

  it('sums every remaining occurrence of a frequent rule', () => {
    const weekly = rule({
      amount: 10,
      recurrencePattern: 'weekly',
      nextRunDate: at('2026-06-03'),
    });
    // Jun 3, 10, 17, 24.
    expect(recurringExpenseDueBetween([weekly], '2026-06-01', '2026-06-30', identity)).toBe(40);
  });

  it('stops at the end date and skips paused and income rules', () => {
    const rules = [
      rule({ id: 'ends', endDate: at('2026-08-01') }),
      rule({ id: 'paused', isActive: false }),
      rule({ id: 'income', type: 'income' }),
    ];
    // Ends: Jun, Jul, Aug only.
    expect(recurringExpenseDueBetween(rules, '2026-06-01', '2026-12-31', identity)).toBe(300);
  });

  it('converts each charge to the reporting currency', () => {
    const ringgit = rule({ currency: 'MYR' });
    const toSgd = (amount: number, currency: string) => (currency === 'MYR' ? amount / 2 : amount);
    expect(recurringExpenseDueBetween([ringgit], '2026-06-01', '2026-07-31', toSgd)).toBe(100);
  });

  it('returns 0 for an inverted window', () => {
    expect(recurringExpenseDueBetween([rule({})], '2026-07-01', '2026-06-01', identity)).toBe(0);
  });
});

describe('quarterly and semi-annual frequencies', () => {
  it('store as monthly rules every 3 and 6 months, scaled by the interval', () => {
    expect(storedRecurrenceOf('quarterly', 1)).toEqual({ pattern: 'monthly', interval: 3 });
    expect(storedRecurrenceOf('semiannually', 1)).toEqual({ pattern: 'monthly', interval: 6 });
    expect(storedRecurrenceOf('quarterly', 2)).toEqual({ pattern: 'monthly', interval: 6 });
    expect(storedRecurrenceOf('semiannually', 3)).toEqual({ pattern: 'monthly', interval: 18 });
  });

  it('leave the other frequencies as they are', () => {
    expect(storedRecurrenceOf('daily', 2)).toEqual({ pattern: 'daily', interval: 2 });
    expect(storedRecurrenceOf('weekly', 1)).toEqual({ pattern: 'weekly', interval: 1 });
    expect(storedRecurrenceOf('monthly', 4)).toEqual({ pattern: 'monthly', interval: 4 });
    expect(storedRecurrenceOf('yearly', 1)).toEqual({ pattern: 'yearly', interval: 1 });
  });

  it('guard the interval the same way the runner does', () => {
    expect(storedRecurrenceOf('quarterly', 0)).toEqual({ pattern: 'monthly', interval: 3 });
    expect(storedRecurrenceOf('monthly', Number.NaN)).toEqual({ pattern: 'monthly', interval: 1 });
    expect(storedRecurrenceOf('semiannually', 1.7)).toEqual({ pattern: 'monthly', interval: 6 });
  });

  it('read every 3 and every 6 months back as quarterly and semi-annually', () => {
    expect(recurrenceFrequencyOf('monthly', 3)).toEqual({ frequency: 'quarterly', interval: 1 });
    expect(recurrenceFrequencyOf('monthly', 6)).toEqual({ frequency: 'semiannually', interval: 1 });
  });

  it('read any other rule back unchanged', () => {
    expect(recurrenceFrequencyOf('monthly', 1)).toEqual({ frequency: 'monthly', interval: 1 });
    expect(recurrenceFrequencyOf('monthly', 9)).toEqual({ frequency: 'monthly', interval: 9 });
    expect(recurrenceFrequencyOf('monthly', 12)).toEqual({ frequency: 'monthly', interval: 12 });
    expect(recurrenceFrequencyOf('weekly', 3)).toEqual({ frequency: 'weekly', interval: 3 });
    expect(recurrenceFrequencyOf('yearly', 6)).toEqual({ frequency: 'yearly', interval: 6 });
  });

  it('cost a quarter and a sixth of the amount per month', () => {
    const quarterly = storedRecurrenceOf('quarterly', 1);
    const semiannual = storedRecurrenceOf('semiannually', 1);
    expect(recurringAmountPerMonth(300, quarterly.pattern, quarterly.interval)).toBeCloseTo(100, 5);
    expect(recurringAmountPerMonth(600, semiannual.pattern, semiannual.interval)).toBeCloseTo(
      100,
      5,
    );
  });

  it('advance the run date by 3 and 6 months, clamping month ends', () => {
    expect(nextRunAfter('2026-01-10T00:00:00.000Z', 'monthly', 3)).toBe(
      localMidnight('2026-04-10'),
    );
    expect(nextRunAfter('2026-08-31T00:00:00.000Z', 'monthly', 6)).toBe(
      localMidnight('2027-02-28'),
    );
  });
});

describe('isRecurringRunTransaction', () => {
  it('reads a rule run from its id', () => {
    expect(isRecurringRunTransaction({ id: 'rr:rule-1:2026-11-01' })).toBe(true);
    expect(isRecurringRunTransaction({ id: 'rr:rule-1:2026-11-01', instalmentRuleId: null })).toBe(
      true,
    );
  });

  it('leaves typed-in entries and instalment payments plain', () => {
    expect(isRecurringRunTransaction({ id: '5f0c2c1e-8f1a-4c55-9d1e-1b2f0a7c9e11' })).toBe(false);
    // A plan's payments carry the plan's own pill instead.
    expect(
      isRecurringRunTransaction({ id: 'rr:plan-1:2026-11-01', instalmentRuleId: 'plan-1' }),
    ).toBe(false);
    expect(isRecurringRunTransaction({ id: 'rr:plan-1:payoff', instalmentRuleId: 'plan-1' })).toBe(
      false,
    );
    // Only the prefix counts, not "rr" anywhere in the id.
    expect(isRecurringRunTransaction({ id: 'abc-rr:1' })).toBe(false);
    expect(isRecurringRunTransaction({ id: 'rr:' })).toBe(false);
  });

  it("leaves a plan's payment plain even when an older app wrote it without the plan's id", () => {
    const plans = new Set(['plan-1']);
    expect(isRecurringRunTransaction({ id: 'rr:plan-1:2026-11-01' }, plans)).toBe(false);
    expect(isRecurringRunTransaction({ id: 'rr:rule-1:2026-11-01' }, plans)).toBe(true);
  });
});

describe('recurringRunRuleId', () => {
  it('reads the rule from a run id', () => {
    expect(recurringRunRuleId('rr:rule-1:2026-11-01')).toBe('rule-1');
    expect(recurringRunRuleId('rr:plan-1:payoff')).toBe('plan-1');
    expect(recurringRunRuleId('rr:plan-1:2026-11-01:abc')).toBe('plan-1');
    expect(recurringRunRuleId('5f0c2c1e')).toBeNull();
    expect(recurringRunRuleId('rr::x')).toBeNull();
  });
});

describe('weekdays', () => {
  const WORKDAYS = [1, 2, 3, 4, 5];
  /** `count` runs from `start` (included). */
  const runs = (start: string, interval: number, weekdays: number[], count: number) => {
    const days = [start];
    while (days.length < count) {
      days.push(nextRunAfter(days[days.length - 1]!, 'weekly', interval, null, weekdays)!);
    }
    return days;
  };

  it('skips the weekend', () => {
    // 1 January 2027 is a Friday.
    expect(runs('2026-12-30', 1, WORKDAYS, 5)).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-04',
      '2027-01-05',
    ]);
  });

  it('runs every picked day of every second week, counted from Monday', () => {
    // Monday, Wednesday and Sunday: the Sunday ends its week.
    expect(runs('2027-01-04', 2, [0, 1, 3], 5)).toEqual([
      '2027-01-04',
      '2027-01-06',
      '2027-01-10',
      '2027-01-18',
      '2027-01-20',
    ]);
  });

  it('steps a week from the run date without any, as before', () => {
    expect(nextRunAfter('2027-01-06', 'weekly', 1)).toBe('2027-01-13');
    expect(nextRunAfter('2027-01-06', 'weekly', 2, null, null)).toBe('2027-01-20');
  });

  it('gets back on a picked day from a date an older app moved it to', () => {
    expect(nextRunAfter('2027-01-09', 'weekly', 1, null, WORKDAYS)).toBe('2027-01-11');
  });

  it('starts on the first picked day', () => {
    expect(firstRunOnWeekdays('2027-01-02', WORKDAYS)).toBe('2027-01-04');
    expect(firstRunOnWeekdays('2027-01-04', WORKDAYS)).toBe('2027-01-04');
    expect(firstRunOnWeekdays('2027-01-02', null)).toBe('2027-01-02');
  });

  it('stores two or more days, of a weekly rule only', () => {
    expect(storedWeekdaysOf('weekly', [5, 1, 1])).toBe('1,5');
    expect(storedWeekdaysOf('weekly', [3])).toBeNull();
    expect(storedWeekdaysOf('daily', WORKDAYS)).toBeNull();
    expect(parseWeekdays('0,6')).toEqual([0, 6]);
    expect(parseWeekdays('1, x,,9')).toBeNull();
    expect(parseWeekdays(null)).toBeNull();
    expect(normalizeWeekdays(['1', 2, 3])).toEqual([2, 3]);
  });

  it('counts every day in what the rule costs a month', () => {
    expect(recurringAmountPerMonth(10, 'weekly', 1, WORKDAYS)).toBeCloseTo(
      5 * recurringAmountPerMonth(10, 'weekly', 1),
    );
    const parking = makeRule({
      amount: 10,
      recurrencePattern: 'weekly',
      recurrenceWeekdays: WORKDAYS,
    });
    expect(recurringMonthlyExpenseTotal([parking], (amount) => amount)).toBeCloseTo(
      (5 * 10 * AVERAGE_DAYS_PER_MONTH) / 7,
    );
  });

  it('forecasts every picked day', () => {
    const parking = makeRule({
      recurrencePattern: 'weekly',
      recurrenceWeekdays: WORKDAYS,
      nextRunDate: '2027-01-01',
    });
    expect(
      projectRecurringOccurrences([parking], { fromDayKey: '2027-01-01', days: 7 }).map(
        ({ dayKey }) => dayKey,
      ),
    ).toEqual(['2027-01-01', '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']);
  });
});
