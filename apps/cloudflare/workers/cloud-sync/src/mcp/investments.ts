// What an investment account owns, as the app works it out
// (apps/mobile/features/investments/lib/investmentMath.ts) and the Web
// Dashboard ports it (apps/web/src/lib/backup/investments.ts): units and cost
// by the average-cost method, valued at the last price known by a day.
import type { DailyPrice } from '../../../market-data/src/types';
import { ASSETS } from './icons.generated';
import { accrueSaved, type InterestTerms, savedTerms, termOn } from './interest.generated';
import { wordsOf as words } from './icons';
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
  /** The account is this one thing, not a portfolio holding several. */
  solo: boolean;
  /** The listed asset whose market price it follows; null when prices are typed. */
  follows: string | null;
  /** How it earns interest by itself; null when it does not. */
  interest: InterestTerms | null;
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
    return [{ type: 'price', date: quote.day, quantity: 0, price, market: true }];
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

/**
 * Joins the interest a holding earns by itself up to the end of `today`, worked
 * out by a copy of the app's own code, first thing on the day of each payment as
 * the app does (lib/interestLines.ts).
 */
export function joinInterest(holding: InvestmentHolding, today: string): InvestmentHolding {
  const { interest, entries } = holding;
  if (!interest) return holding;
  const lines = accrueSaved(interest, entries, today).payments.map(
    ({ date, amount }): Raw => ({
      type: 'dividend',
      date,
      quantity: interest.paidOut ? 0 : amount,
      price: amount,
      interest: true,
    }),
  );
  if (lines.length === 0) return holding;
  return {
    ...holding,
    // Stable, and they come first: before everything recorded on their day.
    entries: [...lines, ...entries].sort((a, b) =>
      day(a) < day(b) ? -1 : day(a) > day(b) ? 1 : 0,
    ),
  };
}

/** What a holding earns by itself now, as an assistant is told; null when that is nothing. */
export function interestNow({ interest, entries }: InvestmentHolding, today: string) {
  if (!interest || !entries.some(({ type }) => type === 'rate')) return null;
  const own = entries.filter((entry) => !entry.interest);
  const { rate, pending } = accrueSaved(interest, own, today);
  const term = termOn(interest, today);
  return {
    yearly_rate_percent: rate,
    rate_is_yield: interest.effective,
    paid: interest.every,
    earned_not_paid_yet: pending,
    ...(term ? { term_started: term.start, matures_on: term.end, renews: interest.renews } : {}),
  };
}

const tracked = ASSETS.filter(([, , , priced]) => priced);
/** The assets with a market price, as an assistant is shown them: `stock/apple (AAPL)`. */
export const marketAssets = () =>
  tracked.map(([id, , symbol]) => (symbol ? `${id} (${symbol})` : id));
export const hasMarketPrice = (assetId: unknown) => tracked.some(([id]) => id === assetId);
/** The logo the app gives a listed asset when it is picked. */
export const assetLogo = (assetId: unknown) => ASSETS.find(([id]) => id === assetId)?.[4] ?? null;

/** Assets a wrong id could have meant: by ticker first, then with all the words of a name. */
export function similarAssets({ asset_id, symbol, name }: Raw): string[] {
  const terms = [
    String(asset_id ?? '')
      .split('/')
      .pop(),
    symbol,
    name,
  ]
    .map((value) => words(value))
    .filter((term) => term.length > 0);
  const byTicker = tracked.filter(([, , ticker]) =>
    terms.some((term) => term.join('') === words(ticker).join('')),
  );
  const byName = tracked.filter(([id, title, , , , aka]) => {
    const known = new Set(words(id.split('/')[1], title, aka));
    return terms.some((term) => term.every((word) => known.has(word)));
  });
  return [...new Set([...byTicker, ...byName].map(([id]) => id))].slice(0, 5);
}

export const dayBefore = (of: string) =>
  new Date(Date.parse(of) - 86_400_000).toISOString().slice(0, 10);
const day = (entry: Raw) => String(entry.date ?? '').slice(0, 10);

/** The order of entries saved in one instant. */
export function rankOf({ type, quantity }: Raw): number {
  const leaves = (type === 'sell' ? num(quantity) : type === 'move' ? -num(quantity) : 0) > 0;
  return type === 'dividend' ? 0 : type === 'price' ? 3 : leaves ? 2 : 1;
}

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
  const by = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  const sorted = [...entries].sort(
    (a, b) =>
      by(day(a), day(b)) ||
      by(String(a.created_at ?? ''), String(b.created_at ?? '')) ||
      rankOf(a) - rankOf(b) ||
      by(String(a.id), String(b.id)),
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
    solo: !!row.solo && held.get(row.account_id) === 1,
    follows: followedAsset(row),
    interest: savedTerms(row),
    entries: entriesOf.get(String(row.id)) ?? [],
  }));
}

/** Money paid out that stayed where it was, as EPF credits its dividend: the row has a quantity too, and no income entry. `price` is the amount. */
const keptIn = (entry: Raw) =>
  entry.type === 'dividend' && num(entry.quantity) > 0 && !entry.transaction_id;

/**
 * A holding on a day, in its own currency; `cash` is what its trades did to
 * the account's. With no unit to count (`unit: 'value'`), it is money: trades
 * move amounts at a price of 1, and a price is the whole of what it was worth.
 * What it pays out (`dividend`, all of it in `price`) counts in the gain, as part
 * of the worth when it is kept in (`keptIn`); a
 * `split` turns every `price` units into `quantity`; units that `move` take
 * their cost and what they had paid out (`move_income`) with them. `realised` is
 * what sales made, and `short` how much more than there was a line takes out, by its id.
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
  let realised = 0;
  const short = new Map<string, number>();
  // Units that leave take their share of the cost, and of what they paid out.
  const release = (units: number, id: unknown) => {
    // A figure typed back from a rounded one can be off by this and still be all of it.
    const slack = byWorth ? 0.005 : quantity * 1e-6 + UNIT_EPSILON;
    if (units > quantity + slack) short.set(String(id), units - quantity);
    const gone = Math.min(units, quantity);
    const share = quantity > 0 ? gone / quantity : 0;
    const cost = invested * share;
    quantity -= gone;
    invested -= cost;
    incomeHeld -= incomeHeld * share;
    // Of money, less than half a cent is what a long row of interest leaves in the sum.
    if (quantity < (byWorth ? 0.005 : UNIT_EPSILON)) {
      quantity = 0;
      invested = 0;
      incomeHeld = 0;
    }
    return { gone, cost };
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
      const { gone, cost } = release(units, entry.id);
      realised += gone * at - num(entry.fee) - cost;
    } else if (entry.type === 'dividend') {
      income += at;
      if (byWorth && keptIn(entry)) quantity += at;
      else if (quantity > 0) incomeHeld += at;
    } else if (entry.type === 'split') {
      if (units > 0 && at > 0) {
        quantity = (quantity * units) / at;
        price = (price * at) / units;
      }
    } else if (entry.type === 'move') {
      if (units < 0) release(-units, entry.id);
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
      entry.type === 'price' ||
      entry.type === 'sell' ||
      (entry.type === 'buy' && at > 0) ||
      keptIn(entry);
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
    realised: money(realised),
    short,
  };
}

/** What the units of every move were worth when they left, in their currency, by the move's id. */
export function movedUnits(holdings: readonly InvestmentHolding[]): Map<string, number> {
  const moves = new Map<string, number>();
  for (const holding of holdings)
    holding.entries.forEach((entry, index) => {
      const units = -num(entry.quantity);
      if (entry.type !== 'move' || !entry.move_id || units <= 0) return;
      const { price, priceDay } = position({
        ...holding,
        entries: holding.entries.slice(0, index),
      });
      // The market's price of a day comes after everything on it, but it is what the units were worth.
      const quoted = holding.entries.find((other) => other.market && day(other) === day(entry));
      const each = quoted ? num(quoted.price) : priceDay === null ? num(entry.price) : price;
      moves.set(String(entry.move_id), money(units * each));
    });
  return moves;
}

/**
 * What a move's units were worth when the account they left is gone: the market's
 * price that day, or the one that came along. With neither they joined more of the
 * same, whose own price was the fresher one. What they cost is the last resort.
 */
function worthOnArrival(holding: InvestmentHolding, entry: Raw): number {
  const units = Math.abs(num(entry.quantity));
  if (holding.unit === 'value') return money(units);
  const known =
    holding.entries.find((other) => other.market && day(other) === day(entry)) ??
    holding.entries.find(
      (other) => other.type === 'price' && other.move_id && other.move_id === entry.move_id,
    );
  const { price, priceDay } = position({
    ...holding,
    entries: holding.entries.slice(0, holding.entries.indexOf(entry)),
  });
  return money(units * (known ? num(known.price) : priceDay === null ? num(entry.price) : price));
}

/**
 * What a holding's lines put into its portfolio from outside, less what they took
 * out, in the account's currency (`here`), as the app counts it (its
 * lib/moneyPutIn.ts): trades with no money tracked, dividends not paid into the
 * portfolio's cash (`paidOut` says how much of one was), and units moved, at what
 * they were worth that day.
 */
export function putInByLines(
  holding: InvestmentHolding,
  moves: ReadonlyMap<string, number>,
  here: (amount: number) => number,
  paidOut: (transactionId: unknown) => number | null,
): number {
  let putIn = 0;
  for (const entry of holding.entries) {
    const units = num(entry.quantity);
    const at = num(entry.price);
    if (entry.type === 'buy' && entry.cash_amount == null)
      putIn += here(money(units * at + num(entry.fee)));
    else if (entry.type === 'sell' && entry.cash_amount == null)
      putIn -= here(money(units * at - num(entry.fee)));
    // Kept in, it never left.
    else if (keptIn(entry)) continue;
    else if (entry.type === 'dividend') putIn -= paidOut(entry.transaction_id) ?? here(at);
    else if (entry.type === 'move') {
      putIn +=
        Math.sign(units) * here(moves.get(String(entry.move_id)) ?? worthOnArrival(holding, entry));
    }
  }
  return putIn;
}
