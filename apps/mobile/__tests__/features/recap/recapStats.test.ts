import type { BirdSignals } from '~/features/recap/lib/recapBird';
import { monthSpread, pickRecapBird } from '~/features/recap/lib/recapBird';
import { recapPeriod, recapYearOn } from '~/features/recap/lib/recapSeason';
import { guessOptions, recapSlides } from '~/features/recap/lib/recapSlides';
import {
  buildRecapStats,
  hasRecap,
  longestRun,
  type RecapInput,
  type RecapStats,
} from '~/features/recap/lib/recapStats';
import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import { buildReviewSummary } from '~/features/review/lib/reviewMath';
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

function stats(
  transactions: TransactionWithRelations[],
  overrides: Partial<RecapInput> = {},
): RecapStats {
  return buildRecapStats({
    year: YEAR,
    today: NEW_YEAR,
    transactions,
    categories: CATEGORIES,
    currencyCode: 'USD',
    rateForDate: () => 0,
    ...overrides,
  });
}

describe('the recap season', () => {
  it('opens on 15 December for the running year and closes after January', () => {
    expect(recapYearOn(new Date(2026, 11, 14))).toBeNull();
    expect(recapYearOn(new Date(2026, 11, 15))).toBe(2026);
    expect(recapYearOn(new Date(2026, 11, 31, 23, 59))).toBe(2026);
    expect(recapYearOn(new Date(2027, 0, 1))).toBe(2026);
    expect(recapYearOn(new Date(2027, 0, 31, 23, 59))).toBe(2026);
    expect(recapYearOn(new Date(2027, 1, 1))).toBeNull();
    expect(recapYearOn(new Date(2026, 6, 1))).toBeNull();
  });

  it('covers the year so far while it runs, and all of it afterwards', () => {
    expect(recapPeriod(YEAR, new Date(2026, 11, 22))).toMatchObject({
      start: '2026-01-01',
      end: '2026-12-22',
    });
    expect(recapPeriod(YEAR, NEW_YEAR).end).toBe('2026-12-31');
  });
});

describe('hasRecap', () => {
  const days = (count: number, perDay: number) =>
    Array.from({ length: count * perDay }, (_, index) =>
      row({ date: `2026-03-${String((index % count) + 1).padStart(2, '0')}` }),
    );

  it('needs enough entries on enough days', () => {
    expect(hasRecap(days(10, 2), YEAR, NEW_YEAR)).toBe(true);
    expect(hasRecap(days(9, 5), YEAR, NEW_YEAR)).toBe(false);
    expect(hasRecap(days(19, 1), YEAR, NEW_YEAR)).toBe(false);
  });

  it('counts what someone entered, not what recurring rules added', () => {
    const byRule = days(10, 2).map((entry, index) => ({ ...entry, id: `rr:rent:${index}` }));
    expect(stats(byRule).loggedDays).toBe(0);
    expect(hasRecap(byRule, YEAR, NEW_YEAR)).toBe(false);
  });

  it('ignores other years, deleted rows, income and entries dated ahead', () => {
    const enough = days(10, 2);
    expect(hasRecap(enough, 2025, NEW_YEAR)).toBe(false);
    expect(hasRecap(enough, YEAR, new Date(2026, 1, 1))).toBe(false);
    expect(
      hasRecap(
        enough.map((entry) => ({ ...entry, deletedAt: '2026-04-01' })),
        YEAR,
        NEW_YEAR,
      ),
    ).toBe(false);
    expect(
      hasRecap(
        enough.map((entry) => ({ ...entry, type: 'income' as const })),
        YEAR,
        NEW_YEAR,
      ),
    ).toBe(false);
  });
});

describe('buildRecapStats', () => {
  it('tells the year in money without an hourly rate, and matches Review', () => {
    const rows = [
      row({ amount: 100, date: '2026-01-05', categoryId: 'home' }),
      row({ amount: 40, date: '2026-08-05', categoryId: 'dining' }),
      row({ amount: 300, date: '2026-08-06', categoryId: 'home' }),
      row({ amount: 999, date: '2025-12-31' }),
    ];
    const result = stats(rows);
    const review = buildReviewSummary({
      period: recapPeriod(YEAR, NEW_YEAR),
      transactions: rows,
      categories: CATEGORIES,
      hourlyRate: 0,
    });
    expect(result.unit).toBe('money');
    expect(result.spent).toBe(review.expense);
    expect(result.spentMoney).toBe(440);
    expect(result.months[0]).toBe(100);
    expect(result.months[7]).toBe(340);
    expect(result.peakMonth).toBe(7);
    // A subcategory counts under its parent, as in Review.
    expect(result.categories.map(({ label, value }) => [label, value])).toEqual([
      ['Home', 400],
      ['Food', 40],
    ]);
  });

  it('values each entry in hours at the rate of its own day', () => {
    const result = stats(
      [
        row({ amount: 100, date: '2026-01-05', categoryId: 'home' }),
        row({ amount: 100, date: '2026-08-05', categoryId: 'food' }),
      ],
      { rateForDate: (date) => (date < '2026-07' ? 10 : 20) },
    );
    expect(result.unit).toBe('hours');
    expect(result.spentMoney).toBe(200);
    expect(result.spent).toBe(15);
    expect(result.categories.map(({ label, value }) => [label, value])).toEqual([
      ['Home', 10],
      ['Food', 5],
    ]);
  });

  it("counts a month without pay at today's rate, not as no hours at all", () => {
    const result = stats(
      [
        row({ amount: 300, date: '2026-02-05', categoryId: 'home' }),
        row({ amount: 200, date: '2026-12-05', categoryId: 'food' }),
      ],
      { rateForDate: (date) => (date < '2026-12' ? 0 : 20) },
    );
    expect(result.unit).toBe('hours');
    expect(result.months[1]).toBe(15);
    expect(result.spent).toBe(25);
  });

  it('tells a year of only a few hours in money', () => {
    const rows = [row({ amount: 90 })];
    expect(stats(rows, { rateForDate: () => 10 }).unit).toBe('money');
    expect(stats(rows, { rateForDate: () => 9 }).unit).toBe('hours');
  });

  it('uses the frozen main-currency value of a foreign entry', () => {
    const result = stats([row({ amount: 5000, currency: 'JPY', reportingAmount: 32 })]);
    expect(result.spentMoney).toBe(32);
  });

  it('counts an album as its own line, as Review does', () => {
    const trip = row({ amount: 500, categoryId: 'travel' });
    const result = stats([trip, row({ amount: 20 })], {
      albumOf: (id) => (id === trip.id ? { id: 'a1', name: 'Tokyo', icon: null } : null),
    });
    expect(result.categories[0]).toMatchObject({ label: 'Tokyo', value: 500 });
    expect(result.categories[0].album?.id).toBe('a1');
  });

  it('leaves spending without a category out of the lines but not the total', () => {
    const result = stats([row({ amount: 90, categoryId: null }), row({ amount: 10 })]);
    expect(result.spentMoney).toBe(100);
    expect(result.categories.map(({ label }) => label)).toEqual(['Food']);
  });

  it('stops at today while the year is still running', () => {
    const rows = [
      row({ amount: 10, date: '2026-12-20' }),
      row({ amount: 700, date: '2026-12-31' }),
    ];
    const running = stats(rows, { today: new Date(2026, 11, 22) });
    expect(running.spentMoney).toBe(10);
    expect(running.elapsedDays).toBe(356);
    expect(running.dayFlags).toHaveLength(365);
    expect(stats(rows).spentMoney).toBe(710);
    expect(stats(rows).elapsedDays).toBe(365);
  });

  it('has a day for 29 February in a leap year', () => {
    const leap = buildRecapStats({
      year: 2028,
      today: new Date(2029, 0, 2),
      transactions: [row({ date: '2028-12-31' })],
      categories: CATEGORIES,
      currencyCode: 'USD',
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

  it('says nothing about a year that broke even in money, whatever a raise did to the hours', () => {
    const rows = [
      row({ type: 'income', amount: 6000, date: '2026-01-25' }),
      row({ amount: 3000, date: '2026-02-02' }),
      row({ type: 'income', amount: 12000, date: '2026-08-25' }),
      row({ amount: 15000, date: '2026-09-02' }),
    ];
    const result = stats(rows, { rateForDate: (date) => (date < '2026-07' ? 10 : 40) });
    expect(result.unit).toBe('hours');
    expect(result.keep).toBeNull();
    // $400 kept is 10 hours at today's $40, not the 235 the hours alone would say.
    const saved = [...rows, row({ type: 'income', amount: 400, date: '2026-10-25' })];
    expect(
      stats(saved, { rateForDate: (date) => (date < '2026-07' ? 10 : 40) }).keep?.value,
    ).toBeCloseTo(10);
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

describe('longestRun', () => {
  it('finds the longest run and where it starts', () => {
    expect(longestRun([true, true, false, true, true, true, false])).toEqual({
      length: 3,
      start: 3,
    });
    expect(longestRun([false, false])).toEqual({ length: 0, start: 0 });
  });
});

describe('pickRecapBird', () => {
  const quiet: BirdSignals = {
    savedRatio: null,
    timedCount: 0,
    morningCount: 0,
    nightCount: 0,
    happyShare: 0,
    happyCount: 0,
    splitCount: 0,
    foreignCurrencyCount: 0,
    monthTotals: [],
    loggedDays: 30,
    elapsedDays: 365,
  };
  const birdOf = (signals: Partial<BirdSignals>) => pickRecapBird({ ...quiet, ...signals });

  it('always has a bird', () => {
    expect(birdOf({})).toEqual({ id: 'hummingbird', figure: 30 });
    expect(birdOf({ loggedDays: 0, elapsedDays: 0 }).id).toBe('hummingbird');
  });

  it('finds each habit from a clear case of it', () => {
    expect(birdOf({ savedRatio: 0.34 })).toEqual({ id: 'nest', figure: 34 });
    expect(birdOf({ timedCount: 100, morningCount: 62 })).toEqual({ id: 'early', figure: 62 });
    expect(birdOf({ timedCount: 100, nightCount: 45 })).toEqual({ id: 'owl', figure: 45 });
    expect(birdOf({ happyShare: 0.5, happyCount: 30 })).toEqual({ id: 'song', figure: 50 });
    expect(birdOf({ splitCount: 24 })).toEqual({ id: 'flock', figure: 24 });
    expect(birdOf({ foreignCurrencyCount: 4 })).toEqual({ id: 'flyer', figure: 4 });
    expect(birdOf({ monthTotals: [100, 101, 99, 100, 102, 98] }).id).toBe('swan');
  });

  it('does not read a habit into too little data', () => {
    expect(birdOf({ timedCount: 10, morningCount: 10 }).id).toBe('hummingbird');
    expect(birdOf({ happyShare: 1, happyCount: 2 }).id).toBe('hummingbird');
    expect(birdOf({ monthTotals: [100, 100, 100] }).id).toBe('hummingbird');
    expect(birdOf({ foreignCurrencyCount: 1 }).id).toBe('hummingbird');
  });

  it('gives the rarer habit when two are equally clear', () => {
    expect(birdOf({ savedRatio: 0.6, timedCount: 100, nightCount: 70 }).id).toBe('owl');
  });

  it('measures how far months sit from their average', () => {
    expect(monthSpread([100, 100])).toBe(0);
    expect(monthSpread([50, 150])).toBeCloseTo(0.5);
    expect(monthSpread([])).toBe(0);
  });
});

describe('recapSlides', () => {
  const month = (index: number) => `2026-${String(index).padStart(2, '0')}-05`;

  it('tells a full year in ten slides', () => {
    const rows = [
      row({ amount: 10, date: month(1), categoryId: 'food' }),
      row({ amount: 20, date: month(2), categoryId: 'home', sentiment: 'happy', note: 'Lamp' }),
      row({ amount: 30, date: month(3), categoryId: 'travel' }),
      row({ type: 'income', amount: 900, date: month(1) }),
    ];
    expect(recapSlides(stats(rows))).toEqual([
      'cover',
      'total',
      'clock',
      'guess',
      'balls',
      'days',
      'happy',
      'keep',
      'bird',
      'share',
    ]);
  });

  it('leaves out what a thin year cannot tell', () => {
    expect(recapSlides(stats([row({})]))).toEqual(['cover', 'total', 'days', 'bird', 'share']);
  });

  it('always offers the right answer in the guess, in a steady order', () => {
    const rows = ['food', 'home', 'travel', 'gifts'].map((categoryId, index) =>
      row({ categoryId, amount: 40 - index * 5 }),
    );
    const { categories } = stats(rows);
    const options = guessOptions(categories, YEAR);
    expect(options).toHaveLength(4);
    expect(options.map(({ id }) => id)).toContain(categories[0].id);
    expect(guessOptions(categories, YEAR)).toEqual(options);
  });
});
