import {
  allocationOf,
  breaksHistory,
  gainByLine,
  holdingPosition,
  investmentTotals,
  leavingWith,
  monthEndsWithoutPrice,
  positionBefore,
  priceChangeByLine,
  priceHistory,
  takesMoreThanHeld,
  unitsToTake,
  withTypedPrices,
  worthAtPrice,
  worthsTooLow,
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
    moveId: null,
    moveIncome: null,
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

const dividend = (date: string, amount: number, more = {}) =>
  entry({ type: 'dividend', date, price: amount, ...more });
const split = (date: string, to: number, from: number) =>
  entry({ type: 'split', date, quantity: to, price: from });
const move = (date: string, quantity: number, cost: number, income = 0) =>
  entry({ type: 'move', date, quantity, price: cost, moveIncome: income });

/** Paid, and left where it was. */
const keptIn = (date: string, amount: number) => dividend(date, amount, { quantity: amount });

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

  it('rounds to the cent as every amount is', () => {
    expect(holdingPosition(shares, [buy('2026-01-01', 1, 1.005)]).value).toBe(1);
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

describe('money paid out', () => {
  it('counts in the gain, and leaves units, cost and price as they were', () => {
    const held = [buy('2026-01-01', 10, 100), price('2026-02-01', 110), dividend('2026-03-01', 25)];
    expect(holdingPosition(shares, held)).toMatchObject({
      quantity: 10,
      invested: 1000,
      price: 110,
      priceDate: '2026-02-01',
      value: 1100,
      income: 25,
      gain: 125,
      gainRatio: 0.125,
    });
  });

  it('goes with the units that are sold, but stays in what was ever received', () => {
    const held = [
      buy('2026-01-01', 10, 100),
      dividend('2026-02-01', 50),
      sell('2026-03-01', 9, 100),
    ];
    // One share left has earned its own 5, not the 50 all ten did.
    expect(holdingPosition(shares, held)).toMatchObject({ income: 50, incomeHeld: 5, gain: 5 });
    // Paid after everything was sold, it is income of nothing that is held.
    const late = [...held, sell('2026-04-01', 1, 100), dividend('2026-05-01', 8)];
    expect(holdingPosition(shares, late)).toMatchObject({ income: 58, incomeHeld: 0, gain: 0 });
  });

  it('put back into more units gains what was paid out, once', () => {
    const reinvested = [
      buy('2026-01-01', 10, 100),
      dividend('2026-02-01', 50),
      buy('2026-02-01', 0.5, 100),
    ];
    expect(holdingPosition(shares, reinvested)).toMatchObject({
      quantity: 10.5,
      invested: 1050,
      value: 1050,
      gain: 50,
    });
    // The same for something with no units, whether or not its worth is typed after.
    const fund = [buy('2026-01-01', 1000, 1), dividend('2026-02-01', 50), buy('2026-02-01', 50, 1)];
    expect(holdingPosition(worth, fund)).toMatchObject({ value: 1050, gain: 50 });
    const typed = [...fund, price('2026-03-01', 1050)];
    expect(holdingPosition(worth, typed)).toMatchObject({ value: 1050, gain: 50 });
  });
});

describe('a split', () => {
  it('changes units and price together, so worth and cost stay', () => {
    const held = [buy('2026-01-01', 10, 100), price('2026-02-01', 120)];
    const after = holdingPosition(shares, [...held, split('2026-03-01', 10, 1)]);
    expect(after).toMatchObject({ quantity: 100, price: 12, value: 1200, invested: 1000 });
    expect(after.averageCost).toBe(10);
    // Fewer units, exactly: a third of 300 is 100, not 99.99.
    const merged = [buy('2026-01-01', 300, 1), split('2026-03-01', 1, 3)];
    expect(holdingPosition(shares, merged)).toMatchObject({ quantity: 100, price: 3 });
    // The past is still told in the units of its time.
    expect(
      holdingPosition(shares, [...held, split('2026-03-01', 10, 1)], '2026-02-28'),
    ).toMatchObject({ quantity: 10, price: 120 });
  });

  it('brings earlier prices to today’s units for the chart', () => {
    const history = [
      buy('2026-01-01', 10, 100),
      dividend('2026-01-15', 5),
      price('2026-02-01', 120),
      split('2026-03-01', 10, 1),
      price('2026-04-01', 13),
      price('2026-04-01', 14),
    ];
    expect(priceHistory(shares, history)).toEqual([
      { date: '2026-01-01', price: 10 },
      { date: '2026-02-01', price: 12 },
      { date: '2026-04-01', price: 14 },
    ]);
  });
});

describe('gainByLine', () => {
  it('gives each purchase the gain of what is left of it, and each sale its own', () => {
    const first = buy('2026-01-01', 15, 188.2);
    const second = buy('2026-02-01', 10, 208.7);
    const sold = sell('2026-03-01', 5, 240);
    const paid = dividend('2026-03-02', 9);
    const later = price('2026-04-01', 232.1);
    const lines = [first, second, sold, paid, later];
    const gains = gainByLine(shares, lines);
    expect(gains.get(sold.id)).toEqual({ gain: 218, ratio: 218 / 982 });
    // Four fifths of each are left.
    expect(gains.get(first.id)!.gain).toBeCloseTo(12 * (232.1 - 188.2));
    expect(gains.get(second.id)!.gain).toBeCloseTo(8 * (232.1 - 208.7));
    expect(gains.get(first.id)!.ratio).toBeCloseTo(232.1 / 188.2 - 1);
    expect([...gains.keys()].sort()).toEqual([first.id, second.id, sold.id].sort());
  });

  it('adds up to the gain of the holding, through splits, moves and losses', () => {
    const lines = [
      buy('2026-01-01', 10, 100, { fee: 5 }),
      buy('2026-01-05', 1, 0),
      move('2026-01-10', 4, 80, 12),
      sell('2026-02-01', 3, 90, { fee: 2 }),
      split('2026-03-01', 10, 1),
      buy('2026-03-05', 20, 12),
      move('2026-04-01', -30, 9),
      sell('2026-04-10', 25, 7),
      price('2026-05-01', 6.5),
    ];
    const { value, invested, realisedGain } = holdingPosition(shares, lines);
    const gains = gainByLine(shares, lines);
    const sum = (...types: string[]) =>
      lines
        .filter(({ type }) => types.includes(type))
        .reduce((total, { id }) => total + (gains.get(id)?.gain ?? 0), 0);
    expect(sum('buy', 'move')).toBeCloseTo(value - invested, 1);
    expect(sum('sell')).toBeCloseTo(realisedGain, 1);
  });

  it('rounds so that small gains still add up', () => {
    const gainsOf = (lines: InvestmentEntry[]) =>
      [...gainByLine(shares, lines).values()].reduce((sum, { gain }) => sum + gain, 0);
    const bits = Array.from({ length: 100 }, () => buy('2026-01-01', 0.01, 10));
    expect(gainsOf([...bits, price('2026-02-01', 10.49)])).toBeCloseTo(0.49, 5);
    const sales = Array.from({ length: 100 }, () => sell('2026-02-01', 1, 10));
    expect(gainsOf([buy('2026-01-01', 100, 10.004), ...sales])).toBeCloseTo(-0.4, 5);
  });

  it('forgets a speck left of a purchase that counts as sold', () => {
    const first = buy('2026-01-01', 1, 1);
    const lines = [first, sell('2026-02-01', 0.9999999991, 1), buy('2026-03-01', 1, 1e8)];
    expect(gainByLine(shares, lines).size).toBe(0);
  });

  it('says nothing of a purchase that is all sold, or has not moved', () => {
    const bought = buy('2026-01-01', 2, 50);
    expect(gainByLine(shares, [bought]).size).toBe(0);
    const sold = sell('2026-02-01', 2, 40);
    expect([...gainByLine(shares, [bought, sold])]).toEqual([
      [sold.id, { gain: -20, ratio: -0.2 }],
    ]);
  });

  it('gives something with no units a gain when its worth changes', () => {
    const [put, first, more, second] = [
      buy('2026-01-01', 1000, 1),
      price('2026-02-01', 1100),
      buy('2026-02-10', 400, 1),
      price('2026-03-01', 1425),
    ];
    expect([...gainByLine(worth, [put!, first!, more!, second!])]).toEqual([
      [first!.id, { gain: 100, ratio: 0.1 }],
      [second!.id, { gain: -75, ratio: -0.05 }],
    ]);
  });

  it('counts a worth that comes back from nothing, and money given for nothing', () => {
    const lines = [
      buy('2026-01-01', 100, 1),
      price('2026-02-01', 0),
      price('2026-03-01', 150),
      buy('2026-03-05', 10, 0),
    ];
    const [, lost, back, reward] = lines;
    expect([...gainByLine(worth, lines)]).toEqual([
      [lost!.id, { gain: -100, ratio: -1 }],
      [back!.id, { gain: 150, ratio: null }],
      [reward!.id, { gain: 10, ratio: null }],
    ]);
    expect(holdingPosition(worth, lines).gain).toBe(60);
  });

  it('walks a long history once', () => {
    const day = (index: number) =>
      new Date(Date.UTC(2010, 0, 1 + index)).toISOString().slice(0, 10);
    const lines = [
      buy('2009-12-31', 1000, 1),
      ...Array.from({ length: 20_000 }, (_, index) => price(day(index), 1000 + index)),
    ];
    const start = performance.now();
    expect(gainByLine(worth, lines).size).toBe(19_999);
    expect(priceHistory(worth, lines)).toHaveLength(20_001);
    expect(takesMoreThanHeld(worth, lines)).toBe(false);
    // Walked again for every line, this took minutes.
    expect(performance.now() - start).toBeLessThan(5000);
  });
});

describe('priceChangeByLine', () => {
  it('compares each typed price with the last one known, whatever said it', () => {
    const first = price('2026-02-01', 110);
    const afterSale = price('2026-04-01', 96);
    const afterSplit = price('2026-06-01', 12);
    const lines = [
      buy('2026-01-01', 10, 100),
      first,
      sell('2026-03-01', 1, 120),
      afterSale,
      split('2026-05-01', 10, 1),
      afterSplit,
    ];
    const changes = priceChangeByLine(shares, lines);
    expect(changes.size).toBe(3);
    expect(changes.get(first.id)).toBeCloseTo(0.1);
    expect(changes.get(afterSale.id)).toBeCloseTo(-0.2);
    // 96 became 9.60 in the split.
    expect(changes.get(afterSplit.id)).toBeCloseTo(0.25);
    expect(priceChangeByLine(worth, lines).size).toBe(0);
  });
});

describe('takesMoreThanHeld', () => {
  it('blames a change only for what it breaks', () => {
    const held = [buy('2026-01-01', 10, 100), sell('2026-03-01', 8, 100)];
    expect(breaksHistory(shares, held, [held[1]!])).toBe(true);
    expect(breaksHistory(shares, [held[1]!], [held[1]!, price('2026-04-01', 1)])).toBe(false);
  });

  it('refuses a worth less than what was taken out after it', () => {
    const held = [buy('2026-01-01', 1000, 1), sell('2026-03-01', 800, 1)];
    const on = (date: string, amount: number) => ({ date, price: amount });
    expect(worthsTooLow(worth, held, [on('2026-02-01', 500)])).toBe(true);
    expect(worthsTooLow(worth, held, [on('2026-02-01', 900)])).toBe(false);
    expect(worthsTooLow(shares, held, [on('2026-02-01', 0)])).toBe(false);
    // Typed together, only the last one before it counts.
    const both = [on('2026-01-31', 500), on('2026-02-28', 900)];
    expect(worthsTooLow(worth, held, both)).toBe(false);
    // An earlier one can leave something for a later one to be the worth of.
    const emptied = [buy('2026-01-01', 100, 1), sell('2026-02-01', 100, 1)];
    const later = withTypedPrices(emptied, [on('2026-01-31', 150), on('2026-02-28', 60)]);
    expect(holdingPosition(worth, emptied, '2026-02-28').quantity).toBe(0);
    expect(holdingPosition(worth, later, '2026-02-28').quantity).toBe(60);
  });

  it('forgives a rounded figure, not half a ringgit', () => {
    const held = buy('2026-01-01', 1_000_000, 1);
    expect(takesMoreThanHeld(worth, [held, sell('2026-02-01', 1_000_000.004, 1)])).toBe(false);
    expect(takesMoreThanHeld(worth, [held, sell('2026-02-01', 1_000_000.5, 1)])).toBe(true);
  });

  it('takes units that arrive and leave in the same instant as passing through', () => {
    const now = { createdAt: '2026-12-01T00:00:00.000Z' };
    const [out, back] = [move('2026-03-01', -4, 100), move('2026-03-01', 4, 100)];
    const through = [
      { ...out, ...now },
      { ...back, ...now },
    ];
    expect(takesMoreThanHeld(shares, through)).toBe(false);
    expect(holdingPosition(shares, through).quantity).toBe(0);
  });

  it('finds a sale or a move that counted on units no longer there', () => {
    const arrived = move('2026-01-01', 10, 100);
    const history = [arrived, sell('2026-02-01', 10, 150)];
    expect(takesMoreThanHeld(shares, history)).toBe(false);
    expect(takesMoreThanHeld(shares, history.slice(1))).toBe(true);
    // A sale put in before one already recorded leaves too little for it.
    expect(takesMoreThanHeld(shares, [...history, sell('2026-01-15', 1, 100)])).toBe(true);
    // In the units of the day: ten became a hundred before they were sold.
    const after = [
      buy('2026-01-01', 10, 100),
      split('2026-01-15', 10, 1),
      sell('2026-02-01', 100, 9),
    ];
    expect(takesMoreThanHeld(shares, after)).toBe(false);
  });
});

it('has lines of one instant in the same order however they are read', () => {
  const at = { date: '2026-01-01', fee: 0, cashAmount: null, createdAt: '2026-01-01T00:00:00Z' };
  const bought = { ...at, id: 'a', type: 'buy' as const, quantity: 10, price: 200 };
  const halved = { ...at, id: 'b', type: 'split' as const, quantity: 2, price: 1 };
  for (const lines of [
    [bought, halved],
    [halved, bought],
  ]) {
    expect(holdingPosition({ unit: 'share' }, lines).quantity).toBe(20);
  }
});

describe('unitsToTake', () => {
  it('takes all of what a field cannot show in full, and leaves what was meant to stay', () => {
    // One for three: a third of ten thousand has no end.
    const held = 10_000 / 3;
    expect(unitsToTake(held, 3333.33333333)).toBe(held);
    expect(unitsToTake(0.1 + 0.2, 0.3)).toBe(0.1 + 0.2);
    expect(unitsToTake(1, 0.99999999)).toBe(0.99999999);
    expect(unitsToTake(1_000_000, 999_999)).toBe(999_999);
  });
});

describe('units moved to another account', () => {
  it('takes what it had paid out along, so the gain is the same on both sides', () => {
    const held = [buy('2026-01-01', 10, 100), dividend('2026-02-01', 50)];
    const { cost, income } = leavingWith(shares, held, 4)!;
    expect({ cost, income }).toEqual({ cost: 100, income: 20 });
    // Not all of its history is here yet.
    expect(leavingWith(shares, held, 11)).toBeNull();
    const left = holdingPosition(shares, [...held, move('2026-03-01', -4, cost, income)]);
    const arrived = holdingPosition(shares, [move('2026-03-01', 4, cost, income)]);
    const gain = ({ value, invested, incomeHeld }: typeof left) => value + incomeHeld - invested;
    expect(gain(left) + gain(arrived)).toBe(50);
    // It was received once, by the account it was in then.
    expect(left.income + arrived.income).toBe(50);
  });

  it('leave with their cost and arrive with it, and nothing is gained', () => {
    const from = [
      buy('2026-01-01', 10, 100),
      price('2026-02-01', 150),
      move('2026-03-01', -4, 100),
    ];
    expect(holdingPosition(shares, from)).toMatchObject({
      quantity: 6,
      invested: 600,
      value: 900,
      realisedGain: 0,
    });
    const to = [move('2026-03-01', 4, 100), price('2026-03-01', 150)];
    expect(holdingPosition(shares, to)).toMatchObject({ quantity: 4, invested: 400, value: 600 });
  });

  it('works for something with no units: its worth moves, its cost in proportion', () => {
    const from = [
      buy('2026-01-01', 1000, 1),
      price('2026-02-01', 1200),
      move('2026-03-01', -600, 1000 / 1200),
    ];
    expect(holdingPosition(worth, from)).toMatchObject({ value: 600, invested: 500, gain: 100 });
    expect(holdingPosition(worth, [move('2026-03-01', 600, 1000 / 1200)])).toMatchObject({
      value: 600,
      invested: 500,
      gain: 100,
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
  const recorded = [price('2026-11-20', 10), price('2026-09-30', 9)];

  it('offers finished months that have no price, newest first, across a new year', () => {
    expect(monthEndsWithoutPrice(recorded, '2027-01-10', 4)).toEqual([
      '2026-12-31',
      '2026-10-31',
      '2026-08-31',
      '2026-07-31',
    ]);
    expect(monthEndsWithoutPrice([], '2028-03-31', 1)).toEqual(['2028-02-29']);
  });

  it('counts a month with only a dividend or a split as missing a price', () => {
    const paid = [dividend('2026-11-20', 5), split('2026-11-21', 2, 1)];
    expect(monthEndsWithoutPrice(paid, '2026-12-22', 1)).toEqual(['2026-11-30']);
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

describe('a payout kept in something tracked by its worth', () => {
  const epf = { unit: 'value' as const };
  const start = () => buy('2026-01-01', 10000, 1);

  it('makes it worth more, with none of it money put in', () => {
    expect(holdingPosition(epf, [start(), keptIn('2026-03-01', 500)])).toMatchObject({
      value: 10500,
      invested: 10000,
      income: 500,
      incomeHeld: 0,
      gain: 500,
      priceDate: '2026-03-01',
    });
  });

  it('is counted once when the worth typed later has it too, before or after', () => {
    const typed = [start(), keptIn('2026-03-01', 500), price('2026-03-02', 10500)];
    expect(holdingPosition(epf, typed)).toMatchObject({ value: 10500, gain: 500 });
    // Recorded late, for a day before the worth it is already part of.
    const late = [start(), price('2026-03-02', 10500), keptIn('2026-03-01', 500)];
    expect(holdingPosition(epf, late)).toMatchObject({ value: 10500, gain: 500 });
  });

  it('is in a worth typed the same day when recorded with it, and adds to it after', () => {
    const typed = price('2026-03-01', 10500);
    const inIt = { ...keptIn('2026-03-01', 500), createdAt: typed.createdAt };
    expect(holdingPosition(epf, [start(), typed, inIt])).toMatchObject({ value: 10500, gain: 500 });
    const after = { ...inIt, createdAt: '2026-12-01T01:00:00.000Z' };
    expect(holdingPosition(epf, [start(), typed, after])).toMatchObject({
      value: 11000,
      gain: 1000,
    });
  });

  it('goes by its price and its income entry when an older app corrected it', () => {
    const corrected = dividend('2026-03-01', 80, { quantity: 50 });
    expect(holdingPosition(epf, [start(), corrected])).toMatchObject({ value: 10080, gain: 80 });
    const paidOut = dividend('2026-03-01', 50, { quantity: 50, transactionId: 'income' });
    expect(holdingPosition(epf, [start(), paidOut])).toMatchObject({ value: 10000, gain: 50 });
  });

  it('shows in its worth over time, and leaves with what is taken out', () => {
    const entries = [start(), keptIn('2026-03-01', 500), sell('2026-04-01', 5250, 1)];
    expect(priceHistory(epf, entries)).toEqual([
      { date: '2026-01-01', price: 10000 },
      { date: '2026-03-01', price: 10500 },
      { date: '2026-04-01', price: 5250 },
    ]);
    expect(holdingPosition(epf, entries)).toMatchObject({
      invested: 5000,
      gain: 250,
      realisedGain: 250,
    });
  });

  it('cannot go while a later withdrawal needs it', () => {
    const [bought, paid, taken] = [
      start(),
      keptIn('2026-03-01', 500),
      sell('2026-04-01', 10500, 1),
    ];
    expect(breaksHistory(epf, [bought, paid, taken], [bought, taken])).toBe(true);
    expect(holdingPosition(epf, [bought, paid, taken])).toMatchObject({ value: 0, invested: 0 });
  });

  it('still counts beside the worth when it was paid to somewhere else', () => {
    const paidOut = [start(), dividend('2026-03-01', 500)];
    expect(holdingPosition(epf, paidOut)).toMatchObject({
      value: 10000,
      incomeHeld: 500,
      gain: 500,
    });
  });
});
