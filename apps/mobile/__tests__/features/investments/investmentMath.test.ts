import {
  allocationOf,
  holdingPosition,
  investmentTotals,
  monthEndsWithoutPrice,
  positionBefore,
  worthAtPrice,
} from '~/features/investments/lib/investmentMath';
import type { InvestmentEntry } from '~/types';

let seq = 0;
function entry(overrides: Partial<InvestmentEntry>): InvestmentEntry {
  seq += 1;
  return {
    id: `e${seq}`,
    holdingId: 'h1',
    type: 'buy',
    date: '2026-06-01',
    quantity: 0,
    price: 0,
    fee: 0,
    cashAmount: null,
    transactionId: null,
    source: 'manual',
    // Recorded one after another unless a test says otherwise.
    createdAt: `2026-12-01T00:00:${String(seq % 60).padStart(2, '0')}.000Z`,
    updatedAt: '2026-12-01T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}
const buy = (date: string, quantity: number, price: number, more = {}) =>
  entry({ type: 'buy', date, quantity, price, ...more });
const sell = (date: string, quantity: number, price: number, more = {}) =>
  entry({ type: 'sell', date, quantity, price, ...more });
const price = (date: string, value: number, more = {}) =>
  entry({ type: 'price', date, price: value, ...more });

beforeEach(() => {
  seq = 0;
});

const shares = { unit: 'share' as const };
const worth = { unit: 'value' as const };

describe('holdingPosition', () => {
  it('values units at the last price and measures the gain against what they cost', () => {
    expect(
      holdingPosition(shares, [buy('2026-06-01', 10, 100, { fee: 5 }), price('2026-07-01', 130)]),
    ).toMatchObject({
      quantity: 10,
      invested: 1005,
      averageCost: 100.5,
      price: 130,
      priceDate: '2026-07-01',
      value: 1300,
      gain: 295,
      gainRatio: 295 / 1005,
    });
  });

  it('averages the cost of purchases, and a sale takes its share of it', () => {
    const position = holdingPosition(shares, [
      buy('2026-01-01', 10, 100),
      buy('2026-02-01', 10, 200),
      sell('2026-03-01', 5, 300, { fee: 10 }),
    ]);
    // 3000 paid for 20 is 150 each; five of them sold for 1500 less 10.
    expect(position).toMatchObject({
      quantity: 15,
      averageCost: 150,
      invested: 2250,
      realisedGain: 740,
      value: 4500,
      gain: 2250,
    });
  });

  it('is empty, not a rounding error, once everything is sold', () => {
    const position = holdingPosition(shares, [
      buy('2026-01-01', 0.1, 100),
      buy('2026-01-02', 0.2, 100),
      sell('2026-01-03', 0.3, 110),
    ]);
    expect(position).toMatchObject({
      quantity: 0,
      invested: 0,
      value: 0,
      gain: 0,
      realisedGain: 3,
    });
    expect(position.gainRatio).toBeNull();
  });

  it('never goes below nothing when a purchase behind a sale is gone', () => {
    expect(
      holdingPosition(shares, [buy('2026-01-01', 2, 10), sell('2026-01-02', 5, 20)]),
    ).toMatchObject({
      quantity: 0,
      realisedGain: 20,
    });
  });

  it('reads the past from what was known by then', () => {
    const entries = [
      price('2026-09-01', 180),
      buy('2026-06-10', 1, 100),
      price('2026-07-01', 120),
      buy('2026-08-01', 1, 150),
    ];
    expect(holdingPosition(shares, entries, '2026-05-31').value).toBe(0);
    expect(holdingPosition(shares, entries, '2026-06-30').value).toBe(100);
    expect(holdingPosition(shares, entries, '2026-07-31').value).toBe(120);
    expect(holdingPosition(shares, entries, '2026-08-31').value).toBe(300);
    expect(holdingPosition(shares, entries).value).toBe(360);
  });

  it('puts a price saved together with a purchase after it, whatever order they are read in', () => {
    const at = { createdAt: '2026-12-01T00:00:00.000Z' };
    const opening = buy('2026-12-01', 10, 400, at);
    const now = price('2026-12-01', 560, at);
    expect(holdingPosition(shares, [now, opening]).value).toBe(5600);
    expect(holdingPosition(shares, [opening, now]).value).toBe(5600);
  });

  it('treats a trade as a price, so a purchase shows no gain of its own', () => {
    expect(
      holdingPosition(shares, [
        buy('2026-01-01', 1, 100),
        price('2026-02-01', 90),
        buy('2026-03-01', 1, 95),
      ]),
    ).toMatchObject({ price: 95, value: 190 });
  });

  it('keeps the last price when units are got for nothing', () => {
    const bonus = [buy('2026-01-01', 10, 100), price('2026-02-01', 120), buy('2026-03-01', 1, 0)];
    expect(holdingPosition(shares, bonus)).toMatchObject({
      quantity: 11,
      price: 120,
      priceDate: '2026-02-01',
      value: 1320,
      invested: 1000,
    });
  });
});

describe('something tracked by its worth', () => {
  // 1,000 in, and worth 1,100 by February: ahead by 100.
  const start = () => [buy('2026-01-01', 1000, 1), price('2026-02-01', 1100)];

  it('is worth what was typed, plus what goes in and out after', () => {
    expect(holdingPosition(worth, start())).toMatchObject({
      value: 1100,
      invested: 1000,
      gain: 100,
    });
    const added = [...start(), buy('2026-03-01', 500, 1)];
    expect(holdingPosition(worth, added)).toMatchObject({ value: 1600, invested: 1500, gain: 100 });
    // Half of it taken out takes half of the cost and half of the gain.
    expect(holdingPosition(worth, [...added, sell('2026-04-01', 800, 1)])).toMatchObject({
      value: 800,
      invested: 750,
      gain: 50,
      realisedGain: 50,
    });
  });

  it('keeps a worth typed for a day when money before it is corrected or added late', () => {
    const [deposit, typed] = start();
    const corrected = [{ ...deposit!, quantity: 900 }, typed!];
    expect(holdingPosition(worth, corrected)).toMatchObject({ value: 1100, gain: 200 });
    const backdated = [...start(), buy('2026-01-15', 50, 1)];
    expect(holdingPosition(worth, backdated)).toMatchObject({ value: 1100, gain: 50 });
  });

  it('stays empty when the money behind a later worth is gone', () => {
    const [deposit, typed] = start();
    expect(holdingPosition(worth, [typed!])).toMatchObject({ value: 0, gain: 0 });
    const withdrawn = [deposit!, sell('2026-01-20', 1000, 1), typed!];
    expect(holdingPosition(worth, withdrawn)).toMatchObject({ value: 0, gain: 0 });
    // Worth nothing for a while is not the same: the money is still in it.
    const recovered = [deposit!, price('2026-01-20', 0), typed!];
    expect(holdingPosition(worth, recovered)).toMatchObject({ value: 1100, gain: 100 });
  });

  it('previews a typed worth as it is, and a typed price by the units held', () => {
    expect(worthAtPrice(worth, { quantity: 1000 }, 1250.5)).toBe(1250.5);
    expect(worthAtPrice(shares, { quantity: 3 }, 1.111)).toBe(3.33);
  });
});

describe('investmentTotals', () => {
  const account = { id: 'a1', currency: 'MYR' };
  const holdings = [
    { id: 'apple', accountId: 'a1', currency: 'USD', unit: 'share' as const },
    { id: 'gold', accountId: 'a1', currency: 'MYR', unit: 'share' as const },
    { id: 'elsewhere', accountId: 'a2', currency: 'MYR', unit: 'share' as const },
  ];
  const entries = new Map([
    ['apple', [buy('2026-06-01', 2, 100, { cashAmount: -800 }), price('2026-07-01', 150)]],
    ['gold', [buy('2026-06-15', 10, 400)]],
    ['elsewhere', [buy('2026-06-01', 1, 9999, { cashAmount: -9999 })]],
  ]);
  const convert = (amount: number, from: string, to: string) =>
    from === to ? amount : from === 'USD' ? amount * 4 : amount / 4;

  it('adds up one account, foreign holdings in its currency', () => {
    expect(investmentTotals(account, holdings, entries, convert)).toEqual({
      value: 5200,
      invested: 4800,
      gain: 400,
      gainRatio: 400 / 4800,
      cashDelta: -800,
    });
  });

  it('stops at a day', () => {
    expect(investmentTotals(account, holdings, entries, convert, '2026-06-10')).toMatchObject({
      value: 800,
      cashDelta: -800,
    });
  });
});

describe('allocationOf', () => {
  it('groups by kind, biggest first, with cash last', () => {
    const slices = allocationOf(
      [
        { kind: 'crypto', value: 100 },
        { kind: 'stock', value: 200 },
        { kind: 'crypto', value: 150 },
        { kind: 'bond', value: 0 },
      ],
      50,
    );
    expect(slices.map(({ kind, ratio }) => [kind, ratio])).toEqual([
      ['crypto', 0.5],
      ['stock', 0.4],
      ['cash', 0.1],
    ]);
  });

  it('leaves out cash that is owed, and is empty with nothing to show', () => {
    expect(allocationOf([{ kind: 'stock', value: 10 }], -5)).toEqual([
      { kind: 'stock', value: 10, ratio: 1 },
    ]);
    expect(allocationOf([], 0)).toEqual([]);
  });
});

describe('monthEndsWithoutPrice', () => {
  const recorded = [{ date: '2026-11-20' }, { date: '2026-09-30' }];

  it('offers finished months that have no price, newest first, across a new year', () => {
    expect(monthEndsWithoutPrice(recorded, '2027-01-10', 4)).toEqual([
      '2026-12-31',
      '2026-10-31',
      '2026-08-31',
      '2026-07-31',
    ]);
    expect(monthEndsWithoutPrice([], '2028-03-31', 1)).toEqual(['2028-02-29']);
  });

  it('never repeats a month already on the form', () => {
    expect(monthEndsWithoutPrice(recorded, '2026-12-22', 1, ['2026-10-05'])).toEqual([
      '2026-08-31',
    ]);
  });
});

describe('positionBefore', () => {
  // Ten in the morning, four sold, five more in the afternoon.
  const morning = buy('2026-01-10', 10, 100);
  const sale = sell('2026-01-10', 4, 105);
  const afternoon = buy('2026-01-10', 5, 110);
  const day = [afternoon, sale, morning];

  it('measures a corrected line against what came before it that day', () => {
    expect(positionBefore(shares, day, '2026-01-10', sale).quantity).toBe(10);
    expect(positionBefore(shares, day, '2026-01-10', morning).quantity).toBe(0);
  });

  it('puts a new line after everything on its day, and a moved one in its new place', () => {
    expect(positionBefore(shares, day, '2026-01-10', null).quantity).toBe(11);
    expect(positionBefore(shares, day, '2026-01-09', sale).quantity).toBe(0);
    expect(positionBefore(shares, day, '2026-01-11', sale).quantity).toBe(15);
  });

  it('puts a price moved to another day after everything on it', () => {
    const early = price('2026-01-01', 105, { createdAt: '2026-01-01T00:00:00.000Z' });
    expect(positionBefore(shares, [early, ...day], '2026-01-10', early).quantity).toBe(11);
  });
});
