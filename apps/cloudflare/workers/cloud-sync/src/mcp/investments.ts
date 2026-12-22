// What an investment account owns, as the app works it out
// (apps/mobile/features/investments/lib/investmentMath.ts) and the Web
// Dashboard ports it (apps/web/src/lib/backup/investments.ts): units and cost
// by the average-cost method, valued at the last price known by a day.
import type { DailyPrice } from '../../../market-data/src/types';
import { money } from './loans';

/** What the market-data Worker answers over its service binding (its src/index.ts). */
export interface MarketRpc {
  daily(assetIds: string[], from: string, to: string): Promise<DailyPrice[]>;
}

type Raw = Record<string, unknown>;
export interface InvestmentHolding {
  id: string;
  accountId: string;
  name: string;
  symbol: string | null;
  kind: string;
  unit: string;
  currency: string;
  /** The listed asset whose market price it follows; null when prices are typed. */
  follows: string | null;
  /** Whether `entries` has the market's prices in it. */
  live?: boolean;
  entries: Raw[];
}

const UNIT_EPSILON = 1e-9;
const num = (value: unknown) => Number(value) || 0;
const GRAMS_PER_OUNCE = 31.1034768;

/** An asset's id starts with its kind; one that is another kind now follows nothing. */
export function followedAsset({ price_source, asset_id, kind, unit }: Raw): string | null {
  return price_source === 'auto' &&
    typeof asset_id === 'string' &&
    asset_id.startsWith(`${kind}/`) &&
    (kind === 'metal' ? unit === 'ounce' || unit === 'gram' : unit !== 'value')
    ? asset_id
    : null;
}

/**
 * Joins the market's prices to a holding that follows them, as the app does
 * (lib/autoPrice.ts): from the day it was first owned, each the last word on its
 * day, in the holding's currency at today's rate. A market's day can start later
 * than the user's, so the day before's stands in for a first day without one.
 * Without a rate it keeps the prices it has.
 */
export function joinMarketPrices(
  holding: InvestmentHolding,
  prices: readonly DailyPrice[],
  rate: (from: string, to: string) => number | null,
): InvestmentHolding {
  const since = holding.entries[0] && day(holding.entries[0]);
  if (!holding.follows || !since) return holding;
  const units = holding.kind === 'metal' && holding.unit === 'gram' ? GRAMS_PER_OUNCE : 1;
  const all = prices.filter((price) => price.assetId === holding.follows);
  const before = all.some((price) => price.day === since) ? null : dayBefore(since);
  const own = all
    .map((price) => (price.day === before ? { ...price, day: since } : price))
    .filter((price) => price.day >= since);
  const joined = own.flatMap((quote): Raw[] => {
    const at = rate(quote.currency, holding.currency);
    if (at === null) return [];
    const price = Number(((quote.price * at) / units).toPrecision(10));
    return [{ type: 'price', date: quote.day, quantity: 0, price }];
  });
  if (joined.length === 0) return holding;
  return {
    ...holding,
    live: true,
    // Stable, and they come last: after everything recorded on their day.
    entries: [...holding.entries, ...joined].sort((a, b) =>
      day(a) < day(b) ? -1 : day(a) > day(b) ? 1 : 0,
    ),
  };
}

export const dayBefore = (of: string) =>
  new Date(Date.parse(of) - 86_400_000).toISOString().slice(0, 10);
const day = (entry: Raw) => String(entry.date ?? '').slice(0, 10);

/**
 * Live holdings with their entries, oldest first; of one instant, what comes in
 * is before what leaves, and a price saved with a trade comes after it. One that is its account, with nothing else in it, goes by the
 * account's name.
 */
export function readHoldings(
  holdings: Raw[],
  entries: Raw[],
  accountNames: ReadonlyMap<string, string>,
): InvestmentHolding[] {
  const leaves = ({ type, quantity }: Raw) =>
    (type === 'sell' ? num(quantity) : type === 'move' ? -num(quantity) : 0) > 0;
  const rank = (entry: Raw) =>
    entry.type === 'dividend' ? 0 : entry.type === 'price' ? 3 : leaves(entry) ? 2 : 1;
  const by = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  const sorted = [...entries].sort(
    (a, b) =>
      by(day(a), day(b)) ||
      by(String(a.created_at ?? ''), String(b.created_at ?? '')) ||
      rank(a) - rank(b),
  );
  const entriesOf = new Map<string, Raw[]>();
  for (const entry of sorted) {
    const id = String(entry.holding_id);
    const list = entriesOf.get(id);
    if (list) list.push(entry);
    else entriesOf.set(id, [entry]);
  }
  const held = new Map<unknown, number>();
  for (const row of holdings) held.set(row.account_id, (held.get(row.account_id) ?? 0) + 1);
  return holdings.map((row) => ({
    id: String(row.id),
    accountId: String(row.account_id),
    name:
      (row.solo && held.get(row.account_id) === 1
        ? accountNames.get(String(row.account_id))
        : null) ?? String(row.name ?? ''),
    symbol: typeof row.symbol === 'string' ? row.symbol : null,
    kind: String(row.kind ?? 'other'),
    unit: String(row.unit ?? 'unit'),
    currency: String(row.currency ?? ''),
    follows: followedAsset(row),
    entries: entriesOf.get(String(row.id)) ?? [],
  }));
}

/**
 * A holding on a day, in its own currency; `cash` is what its trades did to
 * the account's. With no unit to count (`unit: 'value'`), it is money: trades
 * move amounts at a price of 1, and a price is the whole of what it was worth.
 * What it pays out (`dividend`, all of it in `price`) counts in the gain; a
 * `split` turns every `price` units into `quantity`; units that `move` take
 * their cost and what they had paid out (`move_income`) with them.
 */
export function position(holding: InvestmentHolding, until?: string) {
  const byWorth = holding.unit === 'value';
  let quantity = 0;
  let invested = 0;
  let price = 0;
  let priceDay: string | null = null;
  let income = 0;
  let incomeHeld = 0;
  let cash = 0;
  // Units that leave take their share of the cost, and of what they paid out.
  const release = (units: number) => {
    const share = quantity > 0 ? Math.min(units, quantity) / quantity : 0;
    quantity -= Math.min(units, quantity);
    invested -= invested * share;
    incomeHeld -= incomeHeld * share;
    if (quantity < UNIT_EPSILON) {
      quantity = 0;
      invested = 0;
      incomeHeld = 0;
    }
  };
  for (const entry of holding.entries) {
    if (until !== undefined && day(entry) > until) break;
    const units = num(entry.quantity);
    const at = num(entry.price);
    if (entry.type === 'buy' || entry.type === 'sell') cash += num(entry.cash_amount);
    if (entry.type === 'buy') {
      quantity += units;
      invested += units * at + num(entry.fee);
    } else if (entry.type === 'sell') {
      release(units);
    } else if (entry.type === 'dividend') {
      income += at;
      if (quantity > 0) incomeHeld += at;
    } else if (entry.type === 'split') {
      if (units > 0 && at > 0) {
        quantity = (quantity * units) / at;
        price = (price * at) / units;
      }
    } else if (entry.type === 'move') {
      if (units < 0) release(-units);
      else {
        quantity += units;
        invested += units * at;
        incomeHeld += num(entry.move_income);
      }
    } else if (entry.type === 'price' && byWorth && (quantity > 0 || invested > 0)) {
      quantity = at;
    }
    // Units got for nothing (a bonus share) say nothing about what one is worth.
    // Until a price is known, what the units cost stands in for one.
    const says =
      entry.type === 'price' || entry.type === 'sell' || (entry.type === 'buy' && at > 0);
    if (says || (priceDay === null && (entry.type === 'buy' || entry.type === 'move'))) {
      price = byWorth ? 1 : at;
      priceDay = day(entry);
    }
  }
  const value = money(quantity * price);
  invested = money(invested);
  incomeHeld = money(incomeHeld);
  return {
    quantity,
    price,
    priceDay,
    cash,
    value,
    invested,
    income: money(income),
    incomeHeld,
    gain: money(value - invested + incomeHeld),
  };
}
