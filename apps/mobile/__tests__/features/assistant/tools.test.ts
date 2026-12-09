import { lastReachedIndex } from '~/features/assistant/components/charts/selection';
import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import { assistantRecurringRules } from '~/features/assistant/engine/data';
import { MAX_RESULT_CHARS, modelView, toolResultText } from '~/features/assistant/engine/serialize';
import { runAssistantTool } from '~/features/assistant/engine/tools';
import { type AssistantData, type Dataset, isToolError } from '~/features/assistant/engine/types';
import { buildInstalmentPlans, isInstalmentPlan } from '~/features/instalments/lib/instalmentPlan';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

const TODAY = '2026-12-07';
const { data } = demoAssistantData('malaysia', TODAY);

function run(name: string, input: Record<string, unknown> = {}, on: AssistantData = data): Dataset {
  const output = runAssistantTool(on, name, input, 'r1');
  if (isToolError(output)) throw new Error(`${name}: ${output.error}`);
  return output;
}

function error(name: string, input: Record<string, unknown>): string {
  const output = runAssistantTool(data, name, input, 'r1');
  if (!isToolError(output)) throw new Error(`${name} did not fail`);
  return output.error;
}

describe('list_transactions with type all', () => {
  it('keeps spending, income and transfers apart', () => {
    const range = { from: '2026-11-01', to: '2026-11-30' };
    const all = run('list_transactions', { type: 'all', limit: 50, ...range });
    expect(all.meta?.matched_total).toBeUndefined();
    const total = (type: string) =>
      Number(run('list_transactions', { type, ...range }).meta?.matched_total);
    expect(all.meta?.spending_total).toBeCloseTo(total('expense'), 2);
    expect(all.meta?.income_total).toBeCloseTo(total('income'), 2);
    // A loan repayment counted as spending is spending in a mixed list, and
    // still a transfer in a list of transfers.
    const counted = data.transactions
      .filter(
        (tx) =>
          !tx.deletedAt &&
          tx.type === 'transfer' &&
          tx.countsAsExpense &&
          tx.date.slice(0, 10) >= range.from &&
          tx.date.slice(0, 10) <= range.to,
      )
      .reduce((sum, tx) => sum + tx.amount, 0);
    expect(counted).toBeGreaterThan(0);
    expect(Number(all.meta?.transfer_total) + counted).toBeCloseTo(total('transfer'), 2);
    expect(new Set(all.rows.map((row) => row.type))).toEqual(
      new Set(['expense', 'income', 'transfer']),
    );
  });

  it('lists every transfer, counted repayments too, matched on either end', () => {
    const range = { from: '2026-01-01', to: '2026-12-31' };
    const live = data.transactions.filter(
      (tx) =>
        !tx.deletedAt &&
        tx.type === 'transfer' &&
        dayKeyFromIsoLocal(tx.date) >= range.from &&
        dayKeyFromIsoLocal(tx.date) <= range.to,
    );
    const listed = run('list_transactions', { type: 'transfer', ...range });
    expect(listed.meta?.matched).toBe(live.length);
  });

  it('leaves single-type lists as they were', () => {
    const spending = run('list_transactions', { type: 'expense' });
    expect(spending.meta?.matched_total).toEqual(expect.any(Number));
    expect(spending.rows.every((row) => row.type === undefined)).toBe(true);
  });
});

describe('category and account names', () => {
  it('takes the one name a partial word starts, not every name holding it', () => {
    const car = run('summarize', { categories: ['Car'], from: '2026-01-01', to: '2026-11-30' });
    const loan = run('summarize', {
      categories: ['Car Loan'],
      from: '2026-01-01',
      to: '2026-11-30',
    });
    expect(car.meta?.total).toEqual(loan.meta?.total);
  });

  it('asks for the full name when a partial one fits several', () => {
    const names = data.categories.filter((c) => !c.deletedAt).map((c) => c.name);
    const shared = ['in', 'an', 'ar'].find(
      (part) => names.filter((name) => ` ${name.toLowerCase()}`.includes(` ${part}`)).length > 1,
    );
    if (!shared) return;
    expect(error('summarize', { categories: [shared] })).toMatch(/More than one category/);
  });
});

describe('time series', () => {
  it('puts a calendar year in one row whatever day the month starts', () => {
    const payday = { ...data, monthCycle: 25 };
    const year = run(
      'summarize',
      { group_by: 'year', from: '2025-01-01', to: '2025-12-31' },
      payday,
    );
    expect(year.rows.map((row) => row.label)).toEqual(['2025']);
  });

  it('opens a chart on the bucket holding today, payday months included', () => {
    for (const on of [data, { ...data, today: '2026-12-27', monthCycle: 25 }]) {
      const year = run(
        'summarize',
        { group_by: 'month', from: '2026-01-01', to: '2026-12-31' },
        on,
      );
      const current = year.meta._current;
      expect(typeof current).toBe('string');
      expect(year.rows[lastReachedIndex(year)]._key).toBe(current);
      // App-only meta never reaches the model.
      expect(modelView(year)).not.toHaveProperty('_current');
    }
    const past = run('summarize', { group_by: 'month', from: '2025-01-01', to: '2025-12-31' });
    expect(past.meta._current).toBeUndefined();
    expect(lastReachedIndex(past)).toBe(past.rows.length - 1);
  });

  it('refuses a series too long to send, saying what to use instead', () => {
    expect(error('summarize', { group_by: 'month', from: '1900-01-01', to: TODAY })).toMatch(
      /use year/,
    );
    expect(error('summarize', { group_by: 'week', from: '2000-01-01', to: TODAY })).toMatch(
      /use month/,
    );
  });

  it('caps cashflow by payee like any breakdown', () => {
    const flow = run('summarize', {
      type: 'cashflow',
      group_by: 'payee',
      from: '2025-01-01',
      to: '2026-11-30',
    });
    expect(flow.rows.length).toBeLessThanOrEqual(12);
    expect(String(flow.rows.at(-1)?.label)).toMatch(/^Other \(\d+\)$/);
  });
});

describe('get_recurring', () => {
  it('rejects an unknown type', () => {
    expect(error('get_recurring', { type: 'bills' })).toMatch(/type must be/);
  });
});

describe('group (album) lines', () => {
  it('marks a group line so the chart draws its icon', () => {
    const inGroup = data.transactions.find((tx) => tx.type === 'expense' && !tx.deletedAt);
    if (!inGroup) throw new Error('no expense');
    const withGroup: AssistantData = {
      ...data,
      albumOf: (id) =>
        id === inGroup.id ? { id: 'trip', name: 'Danang Trip', icon: 'emoji:✈️' } : null,
    };
    const day = inGroup.date.slice(0, 10);
    const breakdown = run('summarize', { from: day, to: day }, withGroup);
    const trip = breakdown.rows.find((row) => row.label === 'Danang Trip');
    expect(trip).toMatchObject({ _album: true, _icon: 'emoji:✈️' });
    const compared = run(
      'compare',
      { period: { from: day, to: day }, baseline: { from: '2020-01-01', to: '2020-01-01' } },
      withGroup,
    );
    expect(compared.rows.find((row) => row.label === 'Danang Trip')).toMatchObject({
      _album: true,
    });
  });
});

describe('summarize split_by', () => {
  const months = { from: '2026-06', to: '2026-11', group_by: 'month', split_by: 'category' };

  it('splits each month into its biggest groups, adding up to the total', () => {
    const result = run('summarize', months);
    expect(result.kind).toBe('series');
    expect(result.meta.split_by).toBe('category');
    const series = result.series ?? [];
    expect(series.length).toBeGreaterThan(1);
    expect(series.length).toBeLessThanOrEqual(5);
    for (const row of result.rows) {
      const parts = series.reduce((sum, s) => sum + Number(row[s.key]), 0);
      expect(parts).toBeCloseTo(Number(row.value), 1);
    }
    // The columns name each group, so the model reads them as they are.
    expect(result.columns.map((c) => c.key)).toEqual([
      'label',
      ...series.map((s) => s.key),
      'value',
      'count',
      ...(result.columns.some((c) => c.key === 'hours') ? ['hours'] : []),
    ]);
  });

  it('puts the groups past the limit into one Other, last', () => {
    const result = run('summarize', { ...months, split_limit: 3 });
    const series = result.series ?? [];
    expect(series).toHaveLength(3);
    expect(series[2].other).toBe(true);
    expect(series[2].key).toMatch(/^Other \(\d+\)$/);
    expect(series.slice(0, 2).every((s) => !s.other)).toBe(true);
  });

  it('only splits by a group, and leaves a breakdown alone', () => {
    expect(error('summarize', { ...months, split_by: 'week' })).toMatch(/split_by/);
    const breakdown = run('summarize', { from: '2026-11', to: '2026-11', split_by: 'account' });
    expect(breakdown.kind).toBe('breakdown');
    expect(breakdown.series).toBeUndefined();
  });
});

describe('summarize split_by with named categories', () => {
  it('keeps group (album) entries in their own category', () => {
    const range = { from: '2026-01', to: '2026-12' };
    // Every fifth entry belongs to a trip group.
    const trip = new Set(data.transactions.filter((_, i) => i % 5 === 0).map((tx) => tx.id));
    const withTrip: AssistantData = {
      ...data,
      albumOf: (id) => (trip.has(id) ? { id: 'trip', name: 'Trip' } : null),
    };
    const split = { ...range, group_by: 'month', split_by: 'category', split_limit: 8 };
    expect(run('summarize', split, withTrip).series?.some((s) => s.key === 'Trip')).toBe(true);
    const names = run('summarize', range)
      .rows.filter((row) => row._categoryId)
      .slice(0, 3)
      .map((row) => String(row.label));
    const result = run('summarize', { ...split, categories: names }, withTrip);
    expect((result.series ?? []).map((s) => s.key).sort()).toEqual([...names].sort());
  });
});

describe('recurring rules as the app holds them', () => {
  // AppContext's recurringRules leave instalment plans out; useAssistantData
  // adds them back from instalmentPlans.
  const appRules = data.recurringRules.filter((rule) => !isInstalmentPlan(rule));
  const plans = buildInstalmentPlans(data.recurringRules, data.transactions);
  const asHook: AssistantData = {
    ...data,
    recurringRules: assistantRecurringRules(appRules, plans),
  };

  it('still lists instalment plans with what is left to pay', () => {
    expect(appRules.length).toBeLessThan(data.recurringRules.length);
    const recurring = run('get_recurring', { type: 'all' }, asHook);
    const plan = recurring.rows.find((row) => row.kind === 'instalment');
    expect(plan?.left_to_pay).toEqual(expect.any(Number));
    expect(recurring.meta.instalments_left_to_pay).toEqual(expect.any(Number));
    expect(recurring.meta.per_month_total).toBe(
      run('get_recurring', { type: 'all' }).meta.per_month_total,
    );
  });

  it('adds no rule twice', () => {
    const rules = assistantRecurringRules(data.recurringRules, plans);
    expect(rules).toHaveLength(data.recurringRules.length);
  });

  it("gives a loan repayment its instalment, outside the bills' totals", () => {
    const loan = {
      ...data.recurringRules.find((rule) => rule.type === 'expense' && !rule.instalmentCount)!,
      id: 'loan-rule',
      name: 'Car loan',
      type: 'transfer' as const,
      amount: 800,
      countsAsExpense: false,
      categoryId: null,
      accountId: null,
      fromAccountId: data.accounts[0].id,
      toAccountId: data.accounts[1].id,
      recurrencePattern: 'monthly' as const,
      recurrenceInterval: 1,
      nextRunDate: '2026-12-20T01:00:00.000Z',
      isActive: true,
    };
    const withLoan = { ...data, recurringRules: [...data.recurringRules, loan] };
    const all = run('get_recurring', { type: 'all' }, withLoan);
    const row = all.rows.find((r) => r.name === 'Car loan')!;
    expect(row).toMatchObject({ amount: 800, per_month: 800, spending_per_month: 0 });
    expect(all.meta.per_month_total).toBe(
      run('get_recurring', { type: 'all' }).meta.per_month_total,
    );
    const soon = run('get_recurring', { type: 'all', within_days: 30 }, withLoan);
    expect(soon.rows.find((r) => r.name === 'Car loan')?.amount).toBe(800);
  });
});

describe('payday months cut by a calendar year', () => {
  const payday = { ...data, monthCycle: 25 };

  it('leaves the partly covered months out of the average and the ranking', () => {
    const year = run('summarize', { group_by: 'month', from: '2025', to: '2025' }, payday);
    const labels = year.rows.map((row) => String(row.label));
    expect(labels[0]).toBe('2024-12');
    expect(labels.at(-1)).toBe('2025-12');
    expect(year.meta.partial).toBe('2024-12, 2025-12');
    const whole = year.rows.slice(1, -1).map((row) => Number(row.value));
    expect(Number(year.meta.average)).toBeCloseTo(
      whole.reduce((sum, value) => sum + value, 0) / whole.length,
      2,
    );
    expect(String(year.meta.highest)).not.toMatch(/2024-12|2025-12/);
  });

  it('measures this year from the end of last December, not the one before', () => {
    const jan = demoAssistantData('malaysia', '2027-01-10').data;
    const history = run('net_worth_history', { months: 14 }, { ...jan, monthCycle: 25 });
    const dec = history.rows.find((row) => row.label === '2026-12');
    expect(history.meta.last_year_end).toBe(dec?.net_worth);
  });
});

describe('arguments the model may get wrong', () => {
  it('names the biggest group when the limit is 1, and caps a breakdown at 50', () => {
    const one = run('summarize', { limit: 1 });
    expect(one.rows[0].label).not.toMatch(/^Other/);
    const many = run('summarize', {
      group_by: 'payee',
      from: '2025-01-01',
      to: '2026-12-07',
      limit: 400,
    });
    expect(many.rows.length).toBeLessThanOrEqual(50);
  });

  it('turns down what it cannot read instead of widening the result', () => {
    expect(error('compare', { period: 2025 })).toMatch(/period must be/);
    expect(error('summarize', { categories: [5] })).toMatch(/categories must be/);
    expect(error('summarize', { accounts: [{ name: 'Cash' }] })).toMatch(/accounts must be/);
    expect(error('list_transactions', { currencies: ['Japanese yen'] })).toMatch(/ISO codes/);
    expect(error('list_transactions', { min_amount: 'fifty' })).toMatch(/min_amount/);
    expect(error('list_transactions', { sort: 'newest' })).toMatch(/sort must be/);
    expect(error('summarize', { from: '2026-13' })).toMatch(/not a real date/);
    expect(error('summarize', { from: '2026-02-30' })).toMatch(/not a real date/);
    expect(error('get_budgets', { date: 'last month' })).toMatch(/not a real date/);
    expect(error('get_accounts', { types: ['savings'] })).toMatch(/types must be/);
  });

  it('takes one account type as a string', () => {
    const cards = run('get_accounts', { types: 'credit' });
    expect(cards.rows.every((row) => row.type === 'credit')).toBe(true);
    expect(cards.rows.length).toBeGreaterThan(0);
  });
});

describe('result size', () => {
  it('keeps a long series under what the Worker accepts, and says so', () => {
    const output = run('summarize', {
      group_by: 'day',
      from: '2025-11-05',
      to: '2026-12-07',
      split_by: 'category',
      split_limit: 8,
    });
    const text = toolResultText(output);
    expect(text.length).toBeLessThanOrEqual(MAX_RESULT_CHARS);
    const parsed = JSON.parse(text);
    expect(parsed.truncated).toMatch(/rows left out/);
    // The latest days stay, and the totals still cover every day.
    expect(parsed.rows.at(-1)[0]).toBe('2026-12-07');
    expect(parsed.total).toBe(output.meta.total);
  });

  it('leaves a result that fits as it was', () => {
    const output = run('summarize');
    expect(JSON.parse(toolResultText(output)).truncated).toBeUndefined();
  });
});

describe('entries dated after today', () => {
  // A bill planned for later this month: not spent yet.
  const bill = {
    ...data.transactions.find((tx) => tx.type === 'expense' && !tx.deletedAt && !tx.reimbursable)!,
    id: 'planned-bill',
    date: '2026-12-20',
    amount: 1000,
    reportingAmount: 1000,
    currency: data.currency,
    note: 'Planned bill',
    instalmentRuleId: null,
    instalmentNumber: null,
    instalmentCount: null,
  };
  const withBill: AssistantData = { ...data, transactions: [...data.transactions, bill] };
  const both = (name: string, input: Record<string, unknown> = {}) => ({
    before: run(name, input),
    after: run(name, input, withBill),
  });
  const planned = (meta: Dataset['meta'], key = 'after_today') => Number(meta[key] ?? 0);

  it('leaves them out of a running month and gives them apart', () => {
    const { before, after } = both('summarize');
    expect(after.meta.total).toBe(before.meta.total);
    expect(planned(after.meta) - planned(before.meta)).toBeCloseTo(1000, 2);
    expect(Number(after.meta.after_today_count)).toBe(
      Number(before.meta.after_today_count ?? 0) + 1,
    );
    const flow = both('summarize', { type: 'cashflow' });
    expect(flow.after.meta.expense).toBe(flow.before.meta.expense);
    expect(
      planned(flow.after.meta, 'after_today_expense') -
        planned(flow.before.meta, 'after_today_expense'),
    ).toBeCloseTo(1000, 2);
  });

  it('counts them once the range starts after today', () => {
    const { before, after } = both('summarize', { from: '2026-12-08', to: '2026-12-31' });
    expect(Number(after.meta.total) - Number(before.meta.total)).toBeCloseTo(1000, 2);
    expect(after.meta.after_today).toBeUndefined();
  });

  it('compares a running month without them', () => {
    const { before, after } = both('compare');
    expect(after.meta.period_total).toBe(before.meta.period_total);
    expect(planned(after.meta) - planned(before.meta)).toBeCloseTo(1000, 2);
  });

  it('lists up to today and names what is planned', () => {
    const { before, after } = both('list_transactions', { limit: 50 });
    expect(after.meta.matched_total).toBe(before.meta.matched_total);
    expect(after.rows.some((row) => row._id === 'planned-bill')).toBe(false);
    expect(planned(after.meta) - planned(before.meta)).toBeCloseTo(1000, 2);
    const ahead = run('list_transactions', { from: '2026-12-08', to: '2026-12-31' }, withBill);
    expect(ahead.rows.some((row) => row._id === 'planned-bill')).toBe(true);
  });
});
