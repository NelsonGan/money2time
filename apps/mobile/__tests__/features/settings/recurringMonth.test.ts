import {
  buildRecurringMonth,
  collectRecurringRuns,
  groupChargesByRule,
  paidTotalOf,
  rowDayOf,
  runsMostDays,
} from '~/features/settings/lib/recurringMonth';
import type { RecurringTransactionRule, TransactionWithRelations } from '~/types';

const TODAY = '2026-12-23';
const NO_PLANS = new Set<string>();
const same = (amount: number) => amount;

function rule(overrides: Partial<RecurringTransactionRule>): RecurringTransactionRule {
  return {
    id: 'netflix',
    name: 'Netflix',
    type: 'expense',
    amount: 55,
    currency: 'MYR',
    toAmount: null,
    accountId: null,
    fromAccountId: null,
    toAccountId: null,
    categoryId: null,
    note: null,
    logoId: null,
    recurrencePattern: 'monthly',
    recurrenceInterval: 1,
    nextRunDate: '2026-12-28',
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
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  } as RecurringTransactionRule;
}

function entry(overrides: Partial<TransactionWithRelations>): TransactionWithRelations {
  return {
    id: 'rr:netflix:2026-11-28',
    type: 'expense',
    amount: 55,
    currency: 'MYR',
    reportingAmount: 55,
    date: '2026-11-28',
    countsAsExpense: false,
    feeOfId: null,
    instalmentRuleId: null,
    ...overrides,
  } as TransactionWithRelations;
}

function month(
  monthKey: string,
  rules: RecurringTransactionRule[],
  transactions: TransactionWithRelations[] = [],
  monthCycle = 1,
) {
  return buildRecurringMonth({
    monthKey,
    monthCycle,
    weekStartsOn: 1,
    todayKey: TODAY,
    rules,
    runs: collectRecurringRuns(transactions, NO_PLANS, same),
    convertToReporting: same,
  });
}

describe('collectRecurringRuns', () => {
  it('reads the entries rules wrote and leaves out typed ones and plan payments', () => {
    const runs = collectRecurringRuns(
      [
        entry({}),
        entry({ id: 'typed-in' }),
        entry({ id: 'rr:plan:2026-11-02' }),
        entry({ id: 'rr:other:2026-11-03', instalmentRuleId: 'other' }),
      ],
      new Set(['plan']),
      same,
    );
    expect(runs.map((run) => run.ruleId)).toEqual(['netflix']);
  });

  it("folds a transfer's fee into the transfer, whichever comes first", () => {
    const transferId = 'rr:savings:2026-11-05';
    const fee = entry({
      id: `${transferId}:fee`,
      feeOfId: transferId,
      amount: 2,
      reportingAmount: 2,
    });
    const transfer = entry({ id: transferId, type: 'transfer', amount: 500 });
    for (const rows of [
      [fee, transfer],
      [transfer, fee],
    ]) {
      const runs = collectRecurringRuns(rows, NO_PLANS, same);
      expect(runs).toHaveLength(1);
      expect(runs[0]!.spend).toBe(2);
    }
  });

  it('converts an entry without a frozen reporting amount', () => {
    const [run] = collectRecurringRuns(
      [entry({ reportingAmount: null, currency: 'USD', amount: 10 })],
      NO_PLANS,
      (amount, currency) => (currency === 'USD' ? amount * 4 : amount),
    );
    expect(run!.spend).toBe(40);
  });
});

describe('buildRecurringMonth', () => {
  it('ticks an early bill on its due date and leaves the expense on its actual day', () => {
    const paid = entry({ id: 'rr:netflix:2027-01-11', date: '2026-12-23T12:00:00.000' });
    const rules = [rule({ nextRunDate: '2027-02-11' })];
    expect(month('2026-12', rules, [paid]).charges).toEqual([]);
    const january = month('2027-01', rules, [paid]);
    expect(january.charges).toMatchObject([
      { dayKey: '2027-01-11', status: 'paid', transaction: { date: paid.date } },
    ]);
    expect(january.dueSpend).toBe(0);
    expect(january.paidSpend).toBe(55);
    expect(month('2027-02', rules, [paid]).charges).toMatchObject([
      { dayKey: '2027-02-11', status: 'due' },
    ]);
  });

  it('keeps a legacy run named for the previous UTC day on its local day', () => {
    const old = entry({ id: 'rr:netflix:2026-11-30', date: '2026-12-01' });
    expect(month('2026-12', [], [old]).charges).toMatchObject([{ dayKey: '2026-12-01' }]);
  });

  it('splits the current month into what was paid and what is left', () => {
    const built = month(
      '2026-12',
      [rule({}), rule({ id: 'notion', amount: 45, nextRunDate: '2027-01-02' })],
      [entry({ id: 'rr:notion:2026-12-02', date: '2026-12-02', amount: 45, reportingAmount: 45 })],
    );
    expect(built.phase).toBe('current');
    expect(built.charges.map(({ ruleId, status }) => [ruleId, status])).toEqual([
      ['notion', 'paid'],
      ['netflix', 'due'],
    ]);
    expect(built.paidSpend).toBe(45);
    expect(built.dueSpend).toBe(55);
  });

  it('projects a later month without bringing overdue rules into it', () => {
    const overdue = rule({ id: 'late', nextRunDate: '2026-12-20' });
    expect(month('2026-12', [overdue]).charges).toMatchObject([
      { ruleId: 'late', dayKey: TODAY, status: 'overdue' },
    ]);
    const january = month('2027-01', [overdue]);
    expect(january.phase).toBe('future');
    expect(january.charges).toMatchObject([{ dayKey: '2027-01-20', status: 'due' }]);
  });

  it('shows a past month from its entries alone, even of a deleted rule', () => {
    const november = month(
      '2026-11',
      [rule({ nextRunDate: '2026-12-28' })],
      [
        entry({}),
        entry({ id: 'rr:gone:2026-11-04', date: '2026-11-04', amount: 9, reportingAmount: 9 }),
      ],
    );
    expect(november.phase).toBe('past');
    expect(november.dueSpend).toBe(0);
    expect(november.paidSpend).toBe(64);
    expect(november.charges.map((charge) => charge.rule?.id ?? null)).toEqual([null, 'netflix']);
  });

  it('does not count income or a plain transfer as spending', () => {
    const built = month('2026-12', [
      rule({ id: 'salary', type: 'income', amount: 5200 }),
      rule({ id: 'savings', type: 'transfer', amount: 300 }),
    ]);
    expect(built.charges).toHaveLength(2);
    expect(built.dueSpend).toBe(0);
  });

  it('lays the month out in whole weeks from the chosen weekday', () => {
    const { weeks } = month('2026-12', []);
    // December 2026 starts on a Tuesday.
    expect(weeks).toHaveLength(5);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0]![0]).toMatchObject({ dayKey: '2026-11-30', day: 30, inMonth: false });
    expect(weeks[0]![1]).toMatchObject({ dayKey: '2026-12-01', inMonth: true });
    expect(weeks[4]![6]).toMatchObject({ dayKey: '2027-01-03', inMonth: false });
  });

  it('follows a month cycle that starts on another day', () => {
    const built = month('2026-12', [rule({ nextRunDate: '2027-01-10' })], [], 25);
    const days = built.weeks.flat().filter((day) => day.inMonth);
    expect(days[0]!.dayKey.endsWith('-25')).toBe(true);
    expect(days[days.length - 1]!.dayKey.endsWith('-24')).toBe(true);
  });
});

describe('groupChargesByRule', () => {
  it('gives a weekly rule one group with every run of the month', () => {
    const built = month('2027-01', [
      rule({ id: 'gym', recurrencePattern: 'weekly', nextRunDate: '2026-12-26' }),
      rule({}),
    ]);
    const groups = groupChargesByRule(built.charges);
    expect(groups.map((group) => [group.ruleId, group.charges.length])).toEqual([
      ['gym', 5],
      ['netflix', 1],
    ]);
  });
});

describe('a group with several charges', () => {
  const gym = rule({ id: 'gym', recurrencePattern: 'weekly', nextRunDate: '2026-12-26' });
  const runOn = (day: string, overrides: Partial<TransactionWithRelations> = {}) =>
    entry({ id: `rr:gym:${day}`, date: day, amount: 35, reportingAmount: 35, ...overrides });
  const paidGroup = (transactions: TransactionWithRelations[]) =>
    groupChargesByRule(month('2026-11', [gym], transactions).charges)[0]!;

  it('is placed by the day its row shows: last charged, or next due', () => {
    expect(rowDayOf(paidGroup([runOn('2026-11-07'), runOn('2026-11-28')]))).toBe('2026-11-28');
    const [due] = groupChargesByRule(month('2027-01', [gym]).charges);
    expect(rowDayOf(due!)).toBe('2027-01-02');
  });

  it('adds up what was charged, and says so when each was the same', () => {
    const group = paidGroup([runOn('2026-11-07'), runOn('2026-11-14')]);
    expect(paidTotalOf(group, 'MYR', same)).toEqual({ amount: 70, currency: 'MYR', each: 35 });
  });

  it('keeps the currency it was charged in', () => {
    const inDollars = { currency: 'USD', amount: 10, reportingAmount: 42 };
    const group = paidGroup([runOn('2026-11-07', inDollars), runOn('2026-11-14', inDollars)]);
    expect(paidTotalOf(group, 'MYR', same)).toEqual({ amount: 20, currency: 'USD', each: 10 });
  });

  it('converts instead of adding dollars to ringgit when the rule changed currency', () => {
    const group = paidGroup([
      runOn('2026-11-07', { currency: 'USD', amount: 10, reportingAmount: 42 }),
      runOn('2026-11-14', { currency: 'USD', amount: 10, reportingAmount: null }),
      runOn('2026-11-21', { amount: 45, reportingAmount: 45 }),
    ]);
    const toRinggit = (amount: number, currency: string) =>
      currency === 'USD' ? amount * 4 : amount;
    expect(paidTotalOf(group, 'MYR', toRinggit)).toEqual({
      amount: 42 + 40 + 45,
      currency: 'MYR',
      each: null,
    });
  });

  it('gives no single amount when the price changed', () => {
    const group = paidGroup([runOn('2026-11-07'), runOn('2026-11-14', { amount: 40 })]);
    expect(paidTotalOf(group, 'MYR', same)).toEqual({ amount: 75, currency: 'MYR', each: null });
  });
});

describe('runsMostDays', () => {
  it('is true only for rules that would cover the month in one logo', () => {
    expect(runsMostDays(rule({ recurrencePattern: 'daily' }))).toBe(true);
    expect(runsMostDays(rule({ recurrencePattern: 'daily', recurrenceInterval: 10 }))).toBe(false);
    expect(runsMostDays(rule({ recurrencePattern: 'weekly' }))).toBe(false);
    expect(runsMostDays(null)).toBe(false);
  });
});
