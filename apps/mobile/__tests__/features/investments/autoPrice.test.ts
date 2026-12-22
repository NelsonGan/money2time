import {
  assetAfterEdit,
  assetToFollow,
  followedAssets,
  followsMarket,
  hasLivePrice,
  marketPriceFor,
  marketPriceHistory,
  pricesToKeep,
  withMarketPrices,
} from '~/features/investments/lib/autoPrice';
import {
  currentPosition,
  holdingPosition,
  priceHistory,
} from '~/features/investments/lib/investmentMath';
import type { InvestmentEntry, InvestmentHolding, MarketPrice, RateTable } from '~/types';

const holding = (over: Partial<InvestmentHolding> = {}): InvestmentHolding => ({
  id: 'h',
  accountId: 'a',
  kind: 'stock',
  name: 'Apple',
  symbol: 'AAPL',
  logoId: null,
  unit: 'share',
  currency: 'USD',
  solo: false,
  assetId: 'stock/apple',
  priceSource: 'auto',
  sortOrder: 0,
  createdAt: '',
  updatedAt: '',
  deletedAt: null,
  ...over,
});
const entry = (
  type: InvestmentEntry['type'],
  date: string,
  quantity: number,
  price: number,
  over: Partial<InvestmentEntry> = {},
): InvestmentEntry => ({
  id: `${type}-${date}`,
  holdingId: 'h',
  type,
  date,
  quantity,
  price,
  fee: 0,
  cashAmount: null,
  transactionId: null,
  moveId: null,
  moveIncome: null,
  source: 'manual',
  createdAt: `${date}T10:00:00.000Z`,
  updatedAt: '',
  deletedAt: null,
  ...over,
});
const market = (day: string, price: number, assetId = 'stock/apple'): MarketPrice => ({
  assetId,
  day,
  price,
  currency: 'USD',
  asOf: `${day}T12:00:00.000Z`,
});
const rates = { base: 'MYR', rates: { USD: 0.25 } } as unknown as RateTable;

describe('which investments follow the market', () => {
  it('is one picked from the list, counted in something with a price', () => {
    expect(followsMarket(holding())).toBe(true);
    expect(followsMarket(holding({ priceSource: 'manual' }))).toBe(false);
    expect(followsMarket(holding({ unit: 'value' }))).toBe(false);
    expect(followsMarket(holding({ kind: 'etf' }))).toBe(false);
    expect(followsMarket(holding({ assetId: 'stock/no-longer-listed' }))).toBe(false);
  });

  it('is offered to one typed in by its ticker, and only within its kind', () => {
    const typed = { assetId: null, kind: 'stock', unit: 'share', symbol: ' aapl ' } as const;
    expect(assetToFollow(typed)?.id).toBe('stock/apple');
    expect(assetToFollow({ ...typed, kind: 'crypto', unit: 'coin' })).toBeNull();
    expect(assetToFollow({ ...typed, unit: 'value' })).toBeNull();
    expect(assetToFollow({ ...typed, symbol: null })).toBeNull();
    // Picked as something without a market price, its ticker is no guess.
    expect(assetToFollow({ ...typed, assetId: 'stock/maybank' })).toBeNull();
  });

  it('stays the same asset through a rename, but not another ticker or kind', () => {
    expect(assetAfterEdit(holding(), { symbol: 'aapl' })).toBe('stock/apple');
    expect(assetAfterEdit(holding(), { symbol: 'MSFT' })).toBeNull();
    expect(assetAfterEdit(holding(), { kind: 'etf' })).toBeNull();
    expect(assetAfterEdit(holding({ symbol: null }), {})).toBe('stock/apple');
  });

  it('names each asset once, from the day before any of it was owned', () => {
    const second = holding({ id: 'h2' });
    const typed = holding({ id: 'h3', priceSource: 'manual' });
    const entries = [
      entry('buy', '2026-03-01', 1, 1),
      entry('buy', '2026-01-01', 1, 1, { holdingId: 'h2' }),
      entry('buy', '2025-01-01', 1, 1, { holdingId: 'h3' }),
    ];
    expect(followedAssets([holding(), second, typed], entries)).toEqual([
      { assetId: 'stock/apple', since: '2025-12-31' },
    ]);
  });
});

describe('a market price in what a holding is priced in', () => {
  it('is converted at today’s rate, and to grams for metal', () => {
    expect(marketPriceFor(holding(), { price: 100, currency: 'USD' }, rates)).toBe(100);
    const gold = holding({ kind: 'metal', unit: 'gram', currency: 'MYR', assetId: 'metal/gold' });
    expect(marketPriceFor(gold, { price: 3110.34768, currency: 'USD' }, rates)).toBeCloseTo(400, 6);
    expect(
      marketPriceFor({ ...gold, unit: 'ounce' }, { price: 3000, currency: 'USD' }, rates),
    ).toBe(12000);
  });

  it('is not known without a rate', () => {
    const yen = holding({ currency: 'JPY' });
    expect(marketPriceFor(yen, { price: 100, currency: 'USD' }, rates)).toBeNull();
    const entries = [entry('buy', '2026-01-01', 10, 90)];
    expect(withMarketPrices([yen], entries, [market('2026-02-01', 120)], rates)).toBe(entries);
  });
});

describe('the market joined to a holding’s history', () => {
  const bought = entry('buy', '2026-01-10', 10, 100);
  const typed = entry('price', '2026-02-01', 0, 111);
  const prices = [market('2026-01-01', 50), market('2026-01-31', 110), market('2026-02-01', 120)];

  it('counts from the first day owned, and over what was typed on a day', () => {
    const joined = withMarketPrices([holding()], [bought, typed], prices, rates);
    expect(joined).toHaveLength(4);
    expect(hasLivePrice(joined)).toBe(true);
    expect(currentPosition(holding(), joined)).toMatchObject({
      value: 1200,
      priceDate: '2026-02-01',
    });
    expect(holdingPosition(holding(), joined, '2026-01-31').value).toBe(1100);
    expect(priceHistory(holding(), joined).map(({ date }) => date)).toEqual([
      '2026-01-10',
      '2026-01-31',
      '2026-02-01',
    ]);
  });

  it('charts the market’s days only, in today’s units', () => {
    const early = entry('price', '2026-01-20', 0, 90);
    const split = entry('split', '2026-02-02', 10, 1);
    const joined = withMarketPrices([holding()], [bought, early, typed, split], prices, rates);
    expect(marketPriceHistory(holding(), joined)).toEqual([
      { date: '2026-01-31', price: 11 },
      { date: '2026-02-01', price: 12 },
    ]);
    // Typed by hand: nothing to chart.
    expect(marketPriceHistory(holding(), [bought, early, typed])).toEqual([]);
  });

  it('has the day before stand in for a first day the market has not started', () => {
    const today = entry('buy', '2026-02-02', 10, 100);
    const worth = (found: MarketPrice[]) =>
      currentPosition(holding(), withMarketPrices([holding()], [today], found, rates));
    expect(worth(prices)).toMatchObject({ value: 1200, priceDate: '2026-02-02' });
    expect(worth([...prices, market('2026-02-02', 125)]).value).toBe(1250);
    // Any older says nothing about what was bought since.
    expect(worth(prices.slice(0, 2)).value).toBe(1000);
  });

  it('leaves the others, and one with its price typed, as they are', () => {
    const entries = [bought, typed];
    const manual = holding({ priceSource: 'manual' });
    expect(withMarketPrices([manual], entries, prices, rates)).toBe(entries);
    expect(withMarketPrices([holding()], entries, [], rates)).toBe(entries);
    expect(hasLivePrice(entries)).toBe(false);
  });

  it('is worth the same once it is switched off', () => {
    const joined = withMarketPrices(
      [holding()],
      [bought, typed],
      [...prices, market('2026-02-14', 130), market('2026-02-20', 140)],
      rates,
    );
    const keep = pricesToKeep(joined);
    expect(keep).toEqual([
      { date: '2026-01-31', price: 110 },
      { date: '2026-02-20', price: 140 },
    ]);
    const kept = keep.map(({ date, price }) =>
      entry('price', date, 0, price, { id: `kept-${date}`, source: 'market' }),
    );
    const manual = holding({ priceSource: 'manual' });
    expect(currentPosition(manual, [bought, typed, ...kept]).value).toBe(
      currentPosition(holding(), joined).value,
    );
    expect(pricesToKeep([bought, typed])).toEqual([]);
  });
});
