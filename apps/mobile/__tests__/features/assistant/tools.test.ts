import { lastReachedIndex } from '~/features/assistant/components/charts/selection';
import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import { modelView } from '~/features/assistant/engine/serialize';
import { runAssistantTool } from '~/features/assistant/engine/tools';
import { type AssistantData, type Dataset, isToolError } from '~/features/assistant/engine/types';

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
    expect(all.meta?.transfer_total).toBeCloseTo(total('transfer'), 2);
    expect(new Set(all.rows.map((row) => row.type))).toEqual(
      new Set(['expense', 'income', 'transfer']),
    );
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
