import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import { buildReviewSummary } from '~/features/review/lib/reviewMath';
import { wrappedPeriod, wrappedYearOn } from '~/features/wrapped/lib/wrappedSeason';
import { storySlides, wrappedSlides } from '~/features/wrapped/lib/wrappedSlides';
import {
  buildWrappedYear,
  hasWrapped,
  longestRun,
  type WrappedInput,
  type WrappedStats,
} from '~/features/wrapped/lib/wrappedStats';
import type { Category, TransactionWithRelations } from '~/types';

const YEAR = 2026;
const NEW_YEAR = new Date(2027, 0, 3);

let nextId = 0;
function row(overrides: Partial<TransactionWithRelations>): TransactionWithRelations {
  nextId += 1;
  return {
    id: `t${nextId}`,
    type: 'expense',
    amount: 10,
    currency: 'USD',
    reportingCurrency: null,
    reportingAmount: null,
    date: '2026-07-10',
    categoryId: 'food',
    note: null,
    sentiment: 'neutral',
    ...NO_REIMBURSEMENT,
    deletedAt: null,
    ...overrides,
  } as TransactionWithRelations;
}

function category(id: string, name = id, parentId: string | null = null) {
  return { id, name, parentId, icon: `${id}-icon` } as Category;
}

const CATEGORIES = [
  category('food', 'Food'),
  category('dining', 'Dining', 'food'),
  category('home', 'Home'),
  category('travel', 'Travel'),
  category('gifts', 'Gifts'),
];

function told(transactions: TransactionWithRelations[], overrides: Partial<WrappedInput> = {}) {
  return buildWrappedYear({
    year: YEAR,
    today: NEW_YEAR,
    transactions,
    categories: CATEGORIES,
    rateForDate: () => 0,
    ...overrides,
  });
}

function stats(
  transactions: TransactionWithRelations[],
  overrides: Partial<WrappedInput> = {},
): WrappedStats {
  return told(transactions, overrides).money;
}

describe('the Wrapped season', () => {
  it('opens on 15 December for the running year and closes after January', () => {
    expect(wrappedYearOn(new Date(2026, 11, 14))).toBeNull();
    expect(wrappedYearOn(new Date(2026, 11, 15))).toBe(2026);
    expect(wrappedYearOn(new Date(2026, 11, 31, 23, 59))).toBe(2026);
    expect(wrappedYearOn(new Date(2027, 0, 1))).toBe(2026);
    expect(wrappedYearOn(new Date(2027, 0, 31, 23, 59))).toBe(2026);
    expect(wrappedYearOn(new Date(2027, 1, 1))).toBeNull();
    expect(wrappedYearOn(new Date(2026, 6, 1))).toBeNull();
  });

  it('covers the year so far while it runs, and all of it afterwards', () => {
    expect(wrappedPeriod(YEAR, new Date(2026, 11, 22))).toMatchObject({
      start: '2026-01-01',
      end: '2026-12-22',
    });
    expect(wrappedPeriod(YEAR, NEW_YEAR).end).toBe('2026-12-31');
  });
});

describe('hasWrapped', () => {
  const days = (count: number, perDay: number) =>
    Array.from({ length: count * perDay }, (_, index) =>
      row({ date: `2026-03-${String((index % count) + 1).padStart(2, '0')}` }),
    );

  it('needs enough entries on enough days', () => {
    expect(hasWrapped(days(10, 2), YEAR, NEW_YEAR)).toBe(true);
    expect(hasWrapped(days(9, 5), YEAR, NEW_YEAR)).toBe(false);
    expect(hasWrapped(days(19, 1), YEAR, NEW_YEAR)).toBe(false);
  });

  it('counts what someone entered, not what recurring rules added', () => {
    const byRule = days(10, 2).map((entry, index) => ({ ...entry, id: `rr:rent:${index}` }));
    expect(stats(byRule).loggedDays).toBe(0);
    expect(hasWrapped(byRule, YEAR, NEW_YEAR)).toBe(false);
  });

  it('leaves out what does not count as spending', () => {
    const enough = days(10, 2);
    expect(hasWrapped(enough, YEAR, NEW_YEAR, () => true)).toBe(true);
    expect(hasWrapped(enough, YEAR, NEW_YEAR, ({ id }) => id !== enough[0].id)).toBe(false);
  });

  it('ignores other years, deleted rows, income and entries dated ahead', () => {
    const enough = days(10, 2);
    expect(hasWrapped(enough, 2025, NEW_YEAR)).toBe(false);
    expect(hasWrapped(enough, YEAR, new Date(2026, 1, 1))).toBe(false);
    expect(
      hasWrapped(
        enough.map((entry) => ({ ...entry, deletedAt: '2026-04-01' })),
        YEAR,
        NEW_YEAR,
      ),
    ).toBe(false);
    expect(
      hasWrapped(
        enough.map((entry) => ({ ...entry, type: 'income' as const })),
        YEAR,
        NEW_YEAR,
      ),
    ).toBe(false);
  });
});

describe('buildWrappedYear', () => {
  it('matches Review, and has no hours without an hourly rate', () => {
    const rows = [
      row({ amount: 100, date: '2026-01-05', categoryId: 'home' }),
      row({ amount: 40, date: '2026-08-05', categoryId: 'dining' }),
      row({ amount: 300, date: '2026-08-06', categoryId: 'home' }),
      row({ amount: 999, date: '2025-12-31' }),
    ];
    const result = stats(rows);
    const review = buildReviewSummary({
      period: wrappedPeriod(YEAR, NEW_YEAR),
      transactions: rows,
      categories: CATEGORIES,
      hourlyRate: 0,
    });
    expect(told(rows).hours).toBeNull();
    expect(result.spent).toBe(review.expense);
    expect(result.spent).toBe(440);
    expect(result.months[0]).toBe(100);
    expect(result.months[7]).toBe(340);
    expect(result.peakMonth).toBe(7);
    // A subcategory counts under its parent, as in Review.
    expect(result.categories.map(({ label, value }) => [label, value])).toEqual([
      ['Home', 400],
      ['Food', 40],
    ]);
  });

  it('tells the same year in hours, each entry at the rate of its own day', () => {
    const { money, hours } = told(
      [
        row({ amount: 100, date: '2026-01-05', categoryId: 'home', note: 'Lamp' }),
        row({ amount: 90, date: '2026-08-05', categoryId: 'food' }),
      ],
      { rateForDate: (date) => (date < '2026-07' ? 10 : 20) },
    );
    expect(money.spent).toBe(190);
    expect(hours?.spent).toBe(14.5);
    expect(money.biggest).toEqual({ label: 'Lamp', value: 100 });
    expect(hours?.biggest).toEqual({ label: 'Lamp', value: 10 });
    expect(hours?.categories.map(({ label, value }) => [label, value])).toEqual([
      ['Home', 10],
      ['Food', 4.5],
    ]);
    // Both have the same slides, so the story keeps its place when switched.
    expect(storySlides({ money, hours })).toEqual(wrappedSlides(money));
  });

  it('names the same biggest buy in both, even when a raise makes it fewer hours', () => {
    const { money, hours } = told(
      [
        row({ amount: 300, date: '2026-01-05', note: 'Bike' }),
        row({ amount: 400, date: '2026-08-05', note: 'Desk' }),
      ],
      { rateForDate: (date) => (date < '2026-07' ? 10 : 40) },
    );
    expect(money.biggest).toEqual({ label: 'Desk', value: 400 });
    expect(hours?.biggest).toEqual({ label: 'Desk', value: 10 });
  });

  it("counts a month without pay at today's rate, not as no hours at all", () => {
    const { hours } = told(
      [row({ amount: 300, date: '2026-02-05' }), row({ amount: 200, date: '2026-12-05' })],
      { rateForDate: (date) => (date < '2026-12' ? 0 : 20) },
    );
    expect(hours?.months[1]).toBe(15);
    expect(hours?.spent).toBe(25);
  });

  it('does not offer hours for a year of only a few', () => {
    expect(told([row({ amount: 90 })], { rateForDate: () => 10 }).hours).toBeNull();
    expect(told([row({ amount: 90 })], { rateForDate: () => 9 }).hours).not.toBeNull();
  });

  it("values what was kept at today's rate, so a raise is not a saving", () => {
    const { hours } = told(
      [
        row({ type: 'income', amount: 6000, date: '2026-01-25' }),
        row({ amount: 3000, date: '2026-02-02' }),
        row({ type: 'income', amount: 12_400, date: '2026-08-25' }),
        row({ amount: 15_000, date: '2026-09-02' }),
      ],
      { rateForDate: (date) => (date < '2026-07' ? 10 : 40) },
    );
    expect(hours?.keep).toEqual({ dayKey: '2026-08-25', value: 10 });
  });

  it('keeps at least a minute, never none', () => {
    const { hours } = told(
      [
        row({ type: 'income', amount: 5001, date: '2026-01-25' }),
        row({ amount: 5000, date: '2026-02-02' }),
      ],
      { rateForDate: () => 250 },
    );
    expect(hours?.keep?.value).toBeCloseTo(1 / 60);
  });

  it('uses the frozen main-currency value of a foreign entry', () => {
    const result = stats([row({ amount: 5000, currency: 'JPY', reportingAmount: 32 })]);
    expect(result.spent).toBe(32);
  });

  it('counts an album as its own line, as Review does', () => {
    const trip = row({ amount: 500, categoryId: 'travel' });
    const result = stats([trip, row({ amount: 20 })], {
      albumOf: (id) => (id === trip.id ? { id: 'a1', name: 'Tokyo', icon: null } : null),
    });
    expect(result.categories[0]).toMatchObject({ label: 'Tokyo', value: 500 });
  });

  it('leaves spending without a category out of the lines but not the total', () => {
    const result = stats([row({ amount: 90, categoryId: null }), row({ amount: 10 })]);
    expect(result.spent).toBe(100);
    expect(result.categories.map(({ label }) => label)).toEqual(['Food']);
  });

  it('stops at today while the year is still running', () => {
    const rows = [
      row({ amount: 10, date: '2026-12-20' }),
      row({ amount: 700, date: '2026-12-31' }),
    ];
    const running = stats(rows, { today: new Date(2026, 11, 22) });
    expect(running.spent).toBe(10);
    expect(running.elapsedDays).toBe(356);
    expect(running.dayFlags).toHaveLength(365);
    expect(stats(rows).spent).toBe(710);
    expect(stats(rows).elapsedDays).toBe(365);
  });

  it('knows when someone started, so the days before are not held against them', () => {
    const result = stats([row({ date: '2026-11-01' }), row({ date: '2026-12-05' })]);
    expect(result.firstDay).toBe(304);
    expect(result.elapsedDays - result.firstDay).toBe(61);
    expect(stats([]).firstDay).toBe(364);
  });

  it('has a day for 29 February in a leap year', () => {
    const { money: leap } = buildWrappedYear({
      year: 2028,
      today: new Date(2029, 0, 2),
      transactions: [row({ date: '2028-12-31' })],
      categories: CATEGORIES,
      rateForDate: () => 0,
    });
    expect(leap.dayFlags).toHaveLength(366);
    expect(leap.dayFlags[365]).toBe(true);
  });

  it('counts days someone logged on, not days a recurring rule ran', () => {
    const result = stats([
      row({ date: '2026-03-01' }),
      row({ date: '2026-03-02T09:30:00.000' }),
      row({ date: '2026-03-03', type: 'income' }),
      row({ id: 'rr:rule1:2026-03-04', date: '2026-03-04' }),
      row({ date: '2026-05-01' }),
    ]);
    // 1, 2 and 3 March and 1 May; rent posting itself on the 4th is not a day logged.
    expect(result.loggedDays).toBe(4);
    expect(result.longestStreak).toBe(3);
    expect(result.streakStart).toBe(59);
  });

  it('names the happiest spending once, whatever its case', () => {
    const result = stats([
      row({ amount: 30, note: 'Concert', sentiment: 'happy' }),
      row({ amount: 25, note: 'concert ', sentiment: 'happy' }),
      row({ amount: 40, note: null, categoryName: 'Gifts', sentiment: 'happy' }),
      row({ amount: 5, note: 'Gum', sentiment: 'happy' }),
      row({ amount: 6, note: 'Ice cream', sentiment: 'happy' }),
      row({ amount: 500, note: 'Fine', sentiment: 'sad' }),
    ]);
    expect(result.happy?.value).toBe(106);
    expect(result.happy?.picks.map(({ label, value }) => [label, value])).toEqual([
      ['Concert', 55],
      ['Gifts', 40],
      ['Ice cream', 6],
    ]);
    expect(stats([row({ sentiment: 'sad' })]).happy).toBeNull();
    // One happy lunch is not what made the year.
    expect(stats([row({ note: 'Lunch', sentiment: 'happy' })]).happy).toBeNull();
  });

  it('finds the day income caught up with the whole year of spending', () => {
    const rows = [
      row({ type: 'income', amount: 600, date: '2026-01-25' }),
      row({ type: 'income', amount: 600, date: '2026-02-25' }),
      row({ type: 'income', amount: 600, date: '2026-03-25' }),
      row({ amount: 200, date: '2026-01-02' }),
      row({ amount: 900, date: '2026-11-02' }),
    ];
    const { keep } = stats(rows);
    // 1,100 spent over the year: covered by the second payday, not the first.
    expect(keep).toEqual({ dayKey: '2026-02-25', value: 700 });
  });

  it('says nothing about a year that spent more than it earned', () => {
    expect(stats([row({ type: 'income', amount: 50 }), row({ amount: 80 })]).keep).toBeNull();
    expect(stats([row({ amount: 80 })]).keep).toBeNull();
  });

  it('says nothing when the last day of the year paid for it: nothing came after', () => {
    const rows = [
      row({ amount: 500, date: '2026-03-02' }),
      row({ type: 'income', amount: 900, date: '2026-12-31' }),
    ];
    expect(stats(rows).keep).toBeNull();
    // Still running, so the last day is today.
    const soFar = [rows[0], row({ type: 'income', amount: 900, date: '2026-12-22' })];
    expect(stats(soFar, { today: new Date(2026, 11, 22) }).keep).toBeNull();
    expect(stats(soFar, { today: new Date(2026, 11, 23) }).keep?.dayKey).toBe('2026-12-22');
  });
});

describe('the new figures', () => {
  it('names the category paid for most often, not the one that cost most', () => {
    const rows = [
      row({ amount: 900, categoryId: 'home' }),
      ...Array.from({ length: 6 }, () => row({ amount: 5, categoryId: 'food' })),
      ...Array.from({ length: 6 }, () => row({ amount: 5, categoryId: 'dining' })),
    ];
    // Dining counts under Food, and all twelve count, not just the ones Review lists.
    expect(stats(rows).often).toEqual({ label: 'Food', count: 12 });
    expect(stats(rows.slice(0, 5)).often).toBeNull();
  });

  it('finds it even among the categories too cheap for Review to list', () => {
    const dear = Array.from({ length: 7 }, (_, index) => category(`dear${index}`, `Dear ${index}`));
    const rows = [
      ...dear.map(({ id }) => row({ amount: 500, categoryId: id })),
      ...Array.from({ length: 30 }, () => row({ amount: 2, categoryId: 'food' })),
    ];
    expect(stats(rows, { categories: [...CATEGORIES, ...dear] }).often).toEqual({
      label: 'Food',
      count: 30,
    });
  });

  it('takes the biggest buy from what someone entered, not from a rent on repeat', () => {
    const result = stats([
      row({ id: 'rr:rent:2026-03-01', amount: 1500, note: 'Rent' }),
      row({ amount: 400, note: ' Laptop ' }),
      row({ amount: 600, type: 'income', note: 'Bonus' }),
      row({ amount: 450, note: null }),
    ]);
    // The $450 one has neither a note nor a category name to be called by.
    expect(result.biggest).toEqual({ label: 'Laptop', value: 400 });
  });

  it('adds up spending by day and days logged by month', () => {
    const result = stats([
      row({ amount: 10, date: '2026-01-02' }),
      row({ amount: 15, date: '2026-01-02' }),
      row({ amount: 7, date: '2026-12-31' }),
      row({ type: 'income', amount: 99, date: '2026-02-01' }),
    ]);
    expect(result.days[1]).toBe(25);
    expect(result.days[364]).toBe(7);
    expect(result.days[31]).toBe(0);
    expect(result.monthDays).toEqual([1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
    expect(result.lastDay).toBe('2026-12-31');
  });
});

describe('longestRun', () => {
  it('finds the longest run and where it starts', () => {
    expect(longestRun([true, true, false, true, true, true, false])).toEqual({
      length: 3,
      start: 3,
    });
    expect(longestRun([false, false])).toEqual({ length: 0, start: 0 });
  });
});

describe('wrappedSlides', () => {
  const month = (index: number) => `2026-${String(index).padStart(2, '0')}-05`;
  const fullYear = [
    ...Array.from({ length: 12 }, () => row({ amount: 10, date: month(1), categoryId: 'food' })),
    ...['Lamp', 'Chair', 'Plant'].map((note, index) =>
      row({ amount: 300 - index, date: month(2), categoryId: 'home', sentiment: 'happy', note }),
    ),
    row({ amount: 30, date: month(3), categoryId: 'travel' }),
    row({ type: 'income', amount: 1900, date: month(1) }),
  ];

  it('tells a full year in ten slides', () => {
    expect(wrappedSlides(stats(fullYear))).toEqual([
      'cover',
      'total',
      'months',
      'split',
      'often',
      'biggest',
      'worth',
      'paid',
      'days',
      'card',
    ]);
  });

  it('leaves out what a thin year cannot tell', () => {
    expect(wrappedSlides(stats([row({})]))).toEqual(['cover', 'total', 'days', 'card']);
  });
});
