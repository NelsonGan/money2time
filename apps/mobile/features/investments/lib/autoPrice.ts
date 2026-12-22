import { INVESTMENT_ASSETS, type InvestmentAsset } from '~/constants/investmentAssets';
import type { InvestmentEntry, InvestmentHolding, MarketPrice, RateTable } from '~/types';
import { addDaysToDayKey } from '~/utils/recurringRules';

import { priceHistory } from './investmentMath';
import { priceInCurrency } from './priceCurrency';

// An investment can follow the market: its price comes from the market-data
// Worker instead of being typed. The prices are kept apart from the holding's own
// history (lib/repositories/marketPricesRepository.ts) and joined to it here, so
// one price serves every holding of an asset, none of it syncs, and turning it off
// leaves the history as the user wrote it.

const GRAMS_PER_OUNCE = 31.1034768;
/** `source` of a price that came from the market, kept or only joined in. */
export const MARKET_SOURCE = 'market';
const JOINED_ID = 'market:';
/** Later than anything recorded, so the market has the last word on its day. */
const LAST_OF_ITS_DAY = '9999-12-31T23:59:59.999Z';

const TRACKED = new Map(
  INVESTMENT_ASSETS.filter((asset) => asset.tracked).map((asset) => [asset.id, asset]),
);

/** Whether an asset has a market price to follow; one can stop having it. */
export const isTracked = (assetId: unknown): boolean => TRACKED.has(assetId as string);

type Priced = Pick<InvestmentHolding, 'kind' | 'unit'>;

/** How many of a holding's units one market price is for; null when they cannot be told. */
function unitsPerQuote({ kind, unit }: Priced): number | null {
  if (unit === 'value') return null;
  if (kind !== 'metal') return 1;
  return unit === 'ounce' ? 1 : unit === 'gram' ? GRAMS_PER_OUNCE : null;
}

/** The listed asset whose price a holding can follow, by the one it was picked as. */
function trackedAssetOf(
  holding: Priced & Pick<InvestmentHolding, 'assetId'>,
): InvestmentAsset | null {
  const asset = holding.assetId ? TRACKED.get(holding.assetId) : undefined;
  return asset && asset.kind === holding.kind && unitsPerQuote(holding) !== null ? asset : null;
}

/**
 * `trackedAssetOf`, or for one typed in by hand the asset its ticker names. That
 * is a guess (tickers repeat between exchanges), so it is offered, never assumed.
 */
export function assetToFollow(
  holding: Priced & Pick<InvestmentHolding, 'assetId' | 'symbol'>,
): InvestmentAsset | null {
  const own = trackedAssetOf(holding);
  if (own || holding.assetId || unitsPerQuote(holding) === null) return own;
  const symbol = holding.symbol?.trim().toUpperCase();
  if (!symbol) return null;
  for (const asset of TRACKED.values()) {
    if (asset.kind === holding.kind && asset.symbol === symbol) return asset;
  }
  return null;
}

/** Whether its price comes from the market now. */
export function followsMarket(
  holding: Priced & Pick<InvestmentHolding, 'assetId' | 'priceSource'>,
): boolean {
  return holding.priceSource === 'auto' && trackedAssetOf(holding) !== null;
}

/** The asset a holding still is once its details are edited; null when it is another thing now. */
export function assetAfterEdit(
  before: Pick<InvestmentHolding, 'assetId' | 'kind' | 'symbol'>,
  updates: Partial<Pick<InvestmentHolding, 'kind' | 'symbol'>>,
): string | null {
  const { kind, symbol } = { ...before, ...updates };
  if (kind !== before.kind) return null;
  if ((symbol ?? '') === (before.symbol ?? '')) return before.assetId;
  const asset = INVESTMENT_ASSETS.find((item) => item.id === before.assetId);
  return asset && asset.symbol === symbol?.trim().toUpperCase() ? asset.id : null;
}

/** A market price for one of the holding's units, in its currency; null without a rate. */
export function marketPriceFor(
  holding: Priced & Pick<InvestmentHolding, 'currency'>,
  quote: { price: number; currency: string },
  rateTable: RateTable,
): number | null {
  const units = unitsPerQuote(holding);
  if (units === null) return null;
  const converted = priceInCurrency(quote.price, quote.currency, holding.currency, rateTable);
  return converted === null ? null : Number((converted / units).toPrecision(10));
}

/** Whether a line is the market's, joined in, rather than one of the holding's own. */
export function isJoinedPrice(entry: Pick<InvestmentEntry, 'id'>): boolean {
  return entry.id.startsWith(JOINED_ID);
}

/** Whether the market says what it is worth: followed, and heard from. */
export function hasLivePrice(entries: readonly Pick<InvestmentEntry, 'id'>[]): boolean {
  return entries.some(isJoinedPrice);
}

/**
 * What a chart of its price joins: the market's days only. The few prices typed or
 * traded at, months apart, would be long straight lines beside them.
 */
export function marketPriceHistory(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly InvestmentEntry[],
): { date: string; price: number }[] {
  const days = new Set(entries.filter(isJoinedPrice).map(({ date }) => date));
  return days.size > 0 ? priceHistory(holding, entries).filter(({ date }) => days.has(date)) : [];
}

/** The most recent price kept of any of `assetIds`. */
export function newestPrice(
  prices: readonly MarketPrice[],
  assetIds: readonly string[],
): MarketPrice | null {
  let newest: MarketPrice | null = null;
  for (const price of prices) {
    if (assetIds.includes(price.assetId) && (!newest || price.asOf > newest.asOf)) newest = price;
  }
  return newest;
}

/** The assets that are followed, each from the day before the first of it was owned. */
export function followedAssets(
  holdings: readonly InvestmentHolding[],
  entries: readonly Pick<InvestmentEntry, 'holdingId' | 'date'>[],
): { assetId: string; since: string }[] {
  const since = firstDays(entries);
  const first = new Map<string, string>();
  for (const holding of holdings) {
    const day = since.get(holding.id);
    if (day === undefined || !followsMarket(holding)) continue;
    const known = first.get(holding.assetId!);
    if (known === undefined || day < known) first.set(holding.assetId!, day);
  }
  return [...first]
    .map(([assetId, day]) => ({ assetId, since: addDaysToDayKey(day, -1) }))
    .sort((a, b) => a.assetId.localeCompare(b.assetId));
}

/** The day each holding was first owned, by its id. */
function firstDays(entries: readonly Pick<InvestmentEntry, 'holdingId' | 'date'>[]) {
  const first = new Map<string, string>();
  for (const { holdingId, date } of entries) {
    const known = first.get(holdingId);
    if (known === undefined || date < known) first.set(holdingId, date);
  }
  return first;
}

/**
 * The history of every holding, with the market's prices joined to the ones that
 * follow it, from the day each was first owned. On a day with a typed price too,
 * the market's counts. A market's day can start later than the user's, so the day
 * before's stands in for a first day without one.
 */
export function withMarketPrices(
  holdings: readonly InvestmentHolding[],
  entries: InvestmentEntry[],
  prices: readonly MarketPrice[],
  rateTable: RateTable,
): InvestmentEntry[] {
  const following = holdings.filter(followsMarket);
  if (following.length === 0 || prices.length === 0) return entries;
  const byAsset = new Map<string, MarketPrice[]>();
  for (const price of prices) {
    const list = byAsset.get(price.assetId);
    if (list) list.push(price);
    else byAsset.set(price.assetId, [price]);
  }
  const since = firstDays(entries);
  const joined = following.flatMap((holding): InvestmentEntry[] => {
    const first = since.get(holding.id);
    if (first === undefined) return [];
    const quotes = byAsset.get(holding.assetId!) ?? [];
    const before = quotes.some(({ day }) => day === first) ? null : addDaysToDayKey(first, -1);
    return quotes.flatMap((found) => {
      const quote = found.day === before ? { ...found, day: first } : found;
      const price = quote.day >= first ? marketPriceFor(holding, quote, rateTable) : null;
      return price === null
        ? []
        : [
            {
              id: `${JOINED_ID}${holding.id}:${quote.day}`,
              holdingId: holding.id,
              type: 'price' as const,
              date: quote.day,
              quantity: 0,
              price,
              fee: 0,
              cashAmount: null,
              transactionId: null,
              moveId: null,
              moveIncome: null,
              source: MARKET_SOURCE,
              createdAt: LAST_OF_ITS_DAY,
              updatedAt: quote.asOf,
              deletedAt: null,
            },
          ];
    });
  });
  return joined.length > 0 ? [...entries, ...joined] : entries;
}

/**
 * What stays when a holding stops following the market, so its past does not
 * change: the last price of each month it followed, and the last of all.
 */
export function pricesToKeep(
  entries: readonly InvestmentEntry[],
): { date: string; price: number }[] {
  const lastOfMonth = new Map<string, { date: string; price: number }>();
  for (const entry of entries) {
    if (!isJoinedPrice(entry)) continue;
    const month = entry.date.slice(0, 7);
    if ((lastOfMonth.get(month)?.date ?? '') <= entry.date) {
      lastOfMonth.set(month, { date: entry.date, price: entry.price });
    }
  }
  return [...lastOfMonth.values()].sort((a, b) => a.date.localeCompare(b.date));
}
