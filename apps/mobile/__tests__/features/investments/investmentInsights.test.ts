import type { InvestmentAccountView } from '~/features/investments/hooks/useInvestmentAccounts';
import {
  daysOf,
  firstOwned,
  insightsOver,
  kindsHeld,
  moveGains,
  payoutsOver,
  resultsOver,
  worthOnDays,
} from '~/features/investments/lib/investmentInsights';
import { treemap } from '~/features/investments/lib/treemap';

const convert = (amount: number, from: string, to: string) =>
  Math.round((from === to ? amount : from === 'USD' ? amount * 4 : amount / 4) * 100) / 100;

let seq = 0;
const entry = (type: string, date: string, quantity: number, price: number, fee = 0) => ({
  id: `e${(seq += 1)}`,
  type,
  date,
  quantity,
  price,
  fee,
  cashAmount: null,
  moveIncome: null,
  createdAt: `${date}T0${seq % 10}:00:00Z`,
});
const view = (name: string, kind: string, currency: string, entries: object[], unit = 'share') => {
  const account = { id: name, type: 'investment', currency: 'MYR', startingBalance: 0 };
  const holding = { id: name, name, kind, unit, currency, accountId: name };
  return {
    account,
    holdings: [{ holding, entries }],
    source: {
      account,
      transactions: [],
      incomes: new Map(),
      holdings: [holding],
      entriesByHolding: new Map([[name, entries]]),
      moves: new Map(),
      currencyOf: () => undefined,
      convert,
    },
  } as unknown as InvestmentAccountView;
};

const apple = view('apple', 'stock', 'USD', [
  entry('buy', '2026-01-10', 10, 100),
  entry('price', '2026-06-01', 0, 120),
  entry('dividend', '2026-08-14', 0, 5),
  entry('buy', '2026-09-01', 10, 130, 10),
  entry('price', '2026-12-01', 0, 150),
]);
const gold = view('gold', 'metal', 'MYR', [
  entry('buy', '2026-03-01', 10, 500),
  entry('sell', '2026-10-01', 10, 450),
]);
const both = [apple, gold];
const year = { from: '2026-01-10', to: '2026-12-22' };

describe('investment insights', () => {
  it('draws from the first day to the last, evenly', () => {
    expect(firstOwned(both)).toBe('2026-01-10');
    expect(firstOwned([])).toBeNull();
    const days = daysOf(year);
    expect(days).toHaveLength(13);
    expect([days[0], days.at(-1)]).toEqual([year.from, year.to]);
    expect(daysOf({ from: '2026-12-20', to: '2026-12-22' })).toEqual([
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
    ]);
    expect(daysOf({ from: '2026-12-22', to: '2026-12-22' })).toEqual(['2026-12-22']);
  });

  it('knows what was held on a day, by kind and against the money put in', () => {
    expect(worthOnDays(both, ['2026-01-09', '2026-06-02', '2026-12-22'], 'MYR', convert)).toEqual([
      { day: '2026-01-09', worth: 0, invested: 0, byKind: { stock: 0, metal: 0, cash: 0 } },
      {
        day: '2026-06-02',
        worth: 9800,
        invested: 9000,
        byKind: { stock: 4800, metal: 5000, cash: 0 },
      },
      // 9,240 and 5,000 in, less a 20 dividend and the 4,500 gold sold for.
      {
        day: '2026-12-22',
        worth: 12000,
        invested: 9720,
        byKind: { stock: 12000, metal: 0, cash: 0 },
      },
    ]);
  });

  it('counts price, payouts and sales, over all the money put in', () => {
    const results = resultsOver(both, year, 'MYR', convert);
    expect(results.map(({ holding, worth, made }) => [holding.id, worth, made])).toEqual([
      ['apple', 12000, 2780],
      ['gold', 0, -500],
    ]);
    expect(results[0]!.ratio).toBeCloseTo(2780 / 9240, 6);
    expect(results[1]!.ratio).toBeCloseTo(-0.1, 6);
  });

  it('counts a payout kept in once, as a gain and as a payout', () => {
    const epf = view(
      'epf',
      'retirement',
      'MYR',
      [entry('buy', '2026-01-10', 10000, 1), entry('dividend', '2026-03-01', 500, 500)],
      'value',
    );
    expect(resultsOver([epf], year, 'MYR', convert)).toMatchObject([
      { worth: 10500, made: 500, ratio: 0.05 },
    ]);
    expect(payoutsOver([epf], year, 'MYR', convert).total).toBe(500);
    expect(worthOnDays([epf], ['2026-12-22'], 'MYR', convert)[0]).toMatchObject({
      worth: 10500,
      invested: 10000,
    });
  });

  it('measures only what happened in the period', () => {
    const [first, ...rest] = resultsOver(
      both,
      { from: '2026-06-30', to: '2026-12-22' },
      'MYR',
      convert,
    );
    // 4,800 at the start and 5,240 put in came to 12,000 and a 20 dividend.
    expect(first!.made).toBe(1980);
    expect(first!.ratio).toBeCloseTo(1980 / 10040, 6);
    expect(rest.map(({ made }) => made)).toEqual([-500]);
    // Sold by then, gold is no part of November.
    const november = { from: '2026-11-01', to: '2026-11-30' };
    expect(resultsOver(both, november, 'MYR', convert).map(({ holding }) => holding.id)).toEqual([
      'apple',
    ]);
    // Bought later than the period ends.
    expect(resultsOver([gold], { from: '2026-01-01', to: '2026-02-01' }, 'MYR', convert)).toEqual(
      [],
    );
  });

  it('counts what the first day brought, and free units sold', () => {
    const paid = view('paid', 'stock', 'MYR', [
      entry('buy', '2026-01-01', 1, 10),
      entry('dividend', '2026-06-01', 0, 5),
      entry('sell', '2026-06-01', 1, 12),
    ]);
    const june = { from: '2026-06-01', to: '2026-06-30' };
    expect(resultsOver([paid], june, 'MYR', convert)).toMatchObject([
      { worth: 0, made: 7, ratio: 0.7 },
    ]);
    expect(payoutsOver([paid], june, 'MYR', convert).total).toBe(5);
    const free = view('free', 'stock', 'MYR', [
      entry('buy', '2026-06-02', 1, 0),
      entry('sell', '2026-06-05', 1, 20),
    ]);
    expect(resultsOver([free], june, 'MYR', convert)).toMatchObject([
      { worth: 0, made: 20, ratio: null },
    ]);
  });

  it('takes a move for neither a gain nor a loss', () => {
    const move = (units: number) => ({ ...entry('move', '2026-06-10', units, 10), moveId: 'm' });
    const left = view('left', 'stock', 'MYR', [
      entry('buy', '2026-01-01', 2, 10),
      entry('price', '2026-05-01', 0, 15),
      move(-1),
    ]);
    const arrived = view('arrived', 'stock', 'MYR', [move(1), entry('price', '2026-06-11', 0, 18)]);
    const june = { from: '2026-06-01', to: '2026-06-30' };
    const gains = moveGains([left, arrived]);
    expect([...gains]).toEqual([['m', 5]]);
    expect(
      resultsOver([left, arrived], june, 'MYR', convert, gains).map(({ holding, made, ratio }) => [
        holding.id,
        made,
        ratio,
      ]),
    ).toEqual([
      ['arrived', 3, 0.2],
      ['left', 0, 0],
    ]);
    // Over all there is, the gain goes with the units, as on the total card.
    const all = { from: '2026-01-01', to: '2026-06-30' };
    expect(resultsOver([left, arrived], all, 'MYR', convert).map(({ made }) => made)).toEqual([
      8, 5,
    ]);
  });

  it('takes units from a deleted account for what they were worth on arrival', () => {
    const arrived = view('arrived', 'stock', 'MYR', [
      { ...entry('move', '2026-06-10', 10, 100), moveId: 'gone' },
      { ...entry('price', '2026-06-10', 0, 600), moveId: 'gone' },
      entry('price', '2026-06-20', 0, 640),
    ]);
    const june = { from: '2026-06-01', to: '2026-06-30' };
    const gains = moveGains([arrived]);
    expect([...gains]).toEqual([['gone', 5000]]);
    expect(resultsOver([arrived], june, 'MYR', convert, gains)[0]).toMatchObject({
      worth: 6400,
      made: 400,
    });
  });

  it('tells payouts by month, and by year when there are more', () => {
    const recent = payoutsOver(both, { from: '2026-07-01', to: '2026-09-30' }, 'MYR', convert);
    expect(recent).toEqual({
      total: 20,
      bars: [
        { key: '2026-07', amount: 0 },
        { key: '2026-08', amount: 20 },
        { key: '2026-09', amount: 0 },
      ],
    });
    const long = payoutsOver(both, { from: '2024-11-01', to: '2026-12-22' }, 'MYR', convert);
    expect(long.bars.map(({ key }) => key)).toEqual(['2024', '2025', '2026']);
    expect(payoutsOver([gold], year, 'MYR', convert)).toEqual({ total: 0, bars: [] });
  });
});

describe('the heatmap', () => {
  it('fills its rectangle, each tile as big as its share', () => {
    const values = [64.6, 36, 9.8, 8.3, 7.3, 3.3];
    const rects = treemap(values, 340, 260);
    const total = values.reduce((sum, value) => sum + value, 0);
    rects.forEach(({ x, y, width, height }, index) => {
      expect(width * height).toBeCloseTo((values[index]! / total) * 340 * 260, 4);
      expect(x + width).toBeLessThanOrEqual(340.0001);
      expect(y + height).toBeLessThanOrEqual(260.0001);
      expect(Math.max(width / height, height / width)).toBeLessThan(6);
    });
  });

  it('has nothing to draw without worth or room', () => {
    expect(treemap([], 100, 100)).toEqual([]);
    expect(treemap([1], 0, 100)).toEqual([]);
    expect(treemap([5], 100, 50)).toEqual([{ x: 0, y: 0, width: 100, height: 50 }]);
  });
});

describe('insightsOver', () => {
  const over = (from: string, to: string, today: string) =>
    insightsOver({ views: both, all: both, period: { from, to }, today, currency: 'MYR', convert });

  it('tells a calendar year by month, up to today', () => {
    const page = over('2026-01-01', '2026-12-31', '2026-10-15')!;
    expect(page.monthly).toBe(true);
    expect(page.days).toHaveLength(12);
    expect(page.days[8]).toBe('2026-09-30');
    // The month under way as of today; the two after it are still to come.
    expect(page.days[9]).toBe('2026-10-15');
    expect(page.points.map(({ day }) => day)).toEqual(page.days.slice(0, 10));
  });

  it('starts the line at the first purchase', () => {
    const page = insightsOver({
      views: [gold],
      all: both,
      period: { from: '2026-01-01', to: '2026-12-31' },
      today: '2026-12-23',
      currency: 'MYR',
      convert,
    })!;
    expect(page.start).toBe(2);
    expect(page.points[0]).toMatchObject({ day: '2026-03-31', worth: 5000 });
  });

  it('has nothing for a time before the first purchase or still to come', () => {
    expect(over('2025-01-01', '2025-12-31', '2026-12-23')).toBeNull();
    expect(over('2027-01-01', '2027-12-31', '2026-12-23')).toBeNull();
  });

  it('spreads any other period evenly from its first day owned', () => {
    const page = over('1900-01-01', '2999-12-31', '2026-12-22')!;
    expect(page.monthly).toBe(false);
    expect(page.days[0]).toBe('2026-01-10');
    expect(page.days.at(-1)).toBe('2026-12-22');
    expect(page.start).toBe(0);
  });

  it('counts the kinds there are to split by', () => {
    expect(kindsHeld([{ ...apple, solo: true }])).toBe(1);
    expect(kindsHeld([apple])).toBe(2);
  });
});
