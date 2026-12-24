import { accrueSaved, hasMatured, savedTerms, termOn } from "../../../../mobile/features/investments/lib/interest.ts";
import { money } from "./loans.ts";
import type { InvestmentEntryRow, InvestmentHoldingRow, MarketPriceRow } from "./types";

// What an investment account owns (the app's migration 115), worked out as the
// app does (apps/mobile/features/investments/lib/investmentMath.ts): units and
// cost by the average-cost method, valued at the last price known by a day.

const UNIT_EPSILON = 1e-9;

export type HoldingPosition = {
  quantity: number;
  /** What the units still held cost, fees included. */
  invested: number;
  price: number;
  priceDate: string | null;
  value: number;
  /** Everything it has paid out, and the part of it earned by the units still held. */
  income: number;
  incomeHeld: number;
  /** `value` and `incomeHeld` over `invested`. */
  gain: number;
  /** What the trades did to the account's cash, in the account's currency. */
  cashDelta: number;
};

/** Oldest first; in the same instant a dividend, what comes in, what leaves, then a price. */
function inOrder(entries: readonly InvestmentEntryRow[]) {
  const leaves = ({ type, quantity }: InvestmentEntryRow) => (type === "sell" ? (quantity ?? 0) : type === "move" ? -(quantity ?? 0) : 0) > 0;
  const rank = (entry: InvestmentEntryRow) => (entry.type === "dividend" ? 0 : entry.type === "price" ? 3 : leaves(entry) ? 2 : 1);
  const by = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  return [...entries].sort((a, b) => by(a.date, b.date) || by(a.created_at ?? "", b.created_at ?? "") || rank(a) - rank(b) || by(a.id, b.id));
}

/** Money paid out that stayed where it was, as EPF credits its dividend: the line has a quantity too, and no income entry. `price` is the amount. */
const keptIn = ({ type, quantity, transaction_id }: InvestmentEntryRow) => type === "dividend" && (quantity ?? 0) > 0 && !transaction_id;

/**
 * With no unit to count (`unit: "value"`), a holding is money: trades move
 * amounts at a price of 1, and a price is the whole of what it was worth. What
 * it pays out (`dividend`, all of it in `price`) counts in the gain, as part of
 * the worth when it is kept in (`keptIn`); a `split`
 * turns every `price` units into `quantity`; units that `move` take their cost
 * and what they had paid out (`move_income`) with them. A kind of line from a newer app changes nothing.
 */
export function holdingPosition(holding: { unit: string }, entries: readonly InvestmentEntryRow[], untilDay?: string): HoldingPosition {
  const byWorth = holding.unit === "value";
  let quantity = 0;
  let invested = 0;
  let price = 0;
  let priceDate: string | null = null;
  let income = 0;
  let incomeHeld = 0;
  let cashDelta = 0;
  // Units that leave take their share of the cost, and of what they paid out.
  const release = (units: number) => {
    const share = quantity > 0 ? Math.min(units, quantity) / quantity : 0;
    quantity -= Math.min(units, quantity);
    invested -= invested * share;
    incomeHeld -= incomeHeld * share;
    // Of money, less than half a cent is what a long row of interest leaves in the sum.
    if (quantity < (byWorth ? 0.005 : UNIT_EPSILON)) {
      quantity = 0;
      invested = 0;
      incomeHeld = 0;
    }
  };
  for (const entry of inOrder(entries)) {
    if (untilDay !== undefined && entry.date > untilDay) break;
    const units = entry.quantity ?? 0;
    if (entry.type === "buy") {
      quantity += units;
      invested += units * entry.price + (entry.fee ?? 0);
    } else if (entry.type === "sell") {
      release(units);
    } else if (entry.type === "dividend") {
      income += entry.price;
      if (byWorth && keptIn(entry)) quantity += entry.price;
      else if (quantity > 0) incomeHeld += entry.price;
    } else if (entry.type === "split") {
      if (units > 0 && entry.price > 0) {
        quantity = (quantity * units) / entry.price;
        price = (price * entry.price) / units;
      }
    } else if (entry.type === "move") {
      if (units < 0) release(-units);
      else {
        quantity += units;
        invested += units * entry.price;
        incomeHeld += entry.move_income ?? 0;
      }
    } else if (entry.type === "price" && byWorth && (quantity > 0 || invested > 0)) {
      quantity = entry.price;
    }
    // Units got for nothing (a bonus share) say nothing about what one is worth.
    // Until a price is known, what the units cost stands in for one.
    const says = entry.type === "price" || entry.type === "sell" || (entry.type === "buy" && entry.price > 0) || keptIn(entry);
    if (says || (priceDate === null && (entry.type === "buy" || entry.type === "move"))) {
      price = byWorth ? 1 : entry.price;
      priceDate = entry.date;
    }
    if (entry.type === "buy" || entry.type === "sell") cashDelta += entry.cash_amount ?? 0;
  }
  const value = money(quantity * price);
  invested = money(invested);
  incomeHeld = money(incomeHeld);
  return { quantity, invested, price, priceDate, value, income: money(income), incomeHeld, gain: money(value - invested + incomeHeld), cashDelta };
}

type Contribution = { amount: number; startDate: string; pattern: string; interval: number; anchorDay: number };

function contributionOf(row: InvestmentHoldingRow): Contribution | null {
  const { repeat_amount: amount, repeat_start_date: startDate, repeat_pattern: pattern } = row;
  if (row.unit !== "value" || !amount || !startDate || !pattern) return null;
  return { amount, startDate, pattern, interval: Math.max(1, row.repeat_interval ?? 1), anchorDay: row.repeat_anchor_day ?? Number(startDate.slice(8, 10)) };
}

/** The first day after `today` it falls due, as the app steps it (its lib/contributions.ts). */
export function nextContribution({ startDate, pattern, interval, anchorDay }: Contribution, today: string): string {
  const [year, month, day] = startDate.split("-").map(Number);
  // A start that is not on its anchor was moved, and the move wins (the app's effectiveAnchorDay).
  const anchor = Math.min(anchorDay, new Date(Date.UTC(year, month, 0)).getUTCDate()) === day ? anchorDay : day;
  const key = (at: number) => new Date(at).toISOString().slice(0, 10);
  for (let step = 0; ; step += interval) {
    let next: string;
    if (pattern === "daily" || pattern === "weekly") {
      next = key(Date.UTC(year, month - 1, day + step * (pattern === "weekly" ? 7 : 1)));
    } else {
      const months = month - 1 + step * (pattern === "yearly" ? 12 : 1);
      const last = new Date(Date.UTC(year, months + 1, 0)).getUTCDate();
      next = key(Date.UTC(year, months, Math.min(anchor, last)));
    }
    if (next > today) return next;
  }
}

export type InvestmentHolding = {
  id: string;
  name: string;
  symbol: string | null;
  kind: string;
  unit: string;
  logoId: string | null;
  currency: string;
  solo: boolean;
  /** Money put in by itself, in the holding's currency. */
  contribution: Contribution | null;
  /** What it earns by itself: its yearly rate in percent, the day its term ends or ended, and whether it earns no more since. */
  interest: { rate: number; maturesOn: string | null; matured: boolean } | null;
  entries: InvestmentEntryRow[];
};

const GRAMS_PER_OUNCE = 31.1034768;
/** What the id of a line joined from the market starts with. */
const MARKET_ID = "market:";

/** An asset's id starts with its kind; one that is another kind now follows nothing. */
function followedAsset({ price_source, asset_id, kind, unit }: InvestmentHoldingRow): string | null {
  const priced = kind === "metal" ? unit === "ounce" || unit === "gram" : unit !== "value";
  return price_source === "auto" && asset_id?.startsWith(`${kind}/`) && priced ? asset_id : null;
}

/**
 * The market's prices of a holding that follows them, as lines of its history,
 * as the app joins them (lib/autoPrice.ts): from the day it was first owned,
 * each the last word on its day, in the holding's currency at today's rate. A
 * market's day can start later than the user's, so the day before's stands in
 * for a first day without one.
 */
function marketEntries(row: InvestmentHoldingRow, own: readonly InvestmentEntryRow[], prices: readonly MarketPriceRow[], rate: Rate) {
  const asset = followedAsset(row);
  if (!asset || own.length === 0) return [];
  const since = own.reduce((first, { date }) => (date < first ? date : first), own[0]!.date);
  const units = row.kind === "metal" && row.unit === "gram" ? GRAMS_PER_OUNCE : 1;
  const quotes = prices.filter((quote) => quote.asset_id === asset);
  const before = quotes.some(({ day }) => day === since) ? null : new Date(Date.parse(since) - 86_400_000).toISOString().slice(0, 10);
  return quotes.flatMap((found) => {
    const quote = found.day === before ? { ...found, day: since } : found;
    const at = quote.day >= since ? rate(quote.currency, row.currency) : null;
    if (at === null) return [];
    const price = Number(((quote.price * at) / units).toPrecision(10));
    const entry: InvestmentEntryRow = { id: `${MARKET_ID}${row.id}:${quote.day}`, holding_id: row.id, type: "price", date: quote.day, quantity: 0, price, created_at: "9999-12-31T23:59:59.999Z" };
    return [entry];
  });
}

/**
 * The interest of a holding that earns it by itself, as lines of its history up to
 * `today`, worked out by the app's own code (its lib/interestLines.ts joins them the
 * same way): first thing on their day, so a worth typed that day has them already.
 */
function interestOf(row: InvestmentHoldingRow, own: readonly InvestmentEntryRow[], today: string) {
  const terms = savedTerms(row);
  if (!terms || !own.some(({ type }) => type === "rate")) return null;
  const { payments, rate } = accrueSaved(terms, inOrder(own), today);
  return {
    now: { rate, maturesOn: termOn(terms, today)?.end ?? null, matured: hasMatured(terms, today) },
    entries: payments.map(
      ({ date, amount }): InvestmentEntryRow => ({ id: `interest:${row.id}:${date}`, holding_id: row.id, type: "dividend", date, quantity: terms.paidOut ? 0 : amount, price: amount, created_at: "" }),
    ),
  };
}

/** What one unit of a currency is in another; null when there is no rate. */
export type Rate = (from: string, to: string) => number | null;

/** Each account's live holdings with their live entries. */
export function holdingsByAccount(
  holdings: readonly InvestmentHoldingRow[],
  entries: readonly InvestmentEntryRow[],
  prices: readonly MarketPriceRow[] = [],
  rate: Rate = () => null,
  today: string = new Date().toISOString().slice(0, 10),
): Map<string, InvestmentHolding[]> {
  const entriesOf = new Map<string, InvestmentEntryRow[]>();
  for (const entry of entries) {
    const list = entriesOf.get(entry.holding_id);
    if (list) list.push(entry);
    else entriesOf.set(entry.holding_id, [entry]);
  }
  const byAccount = new Map<string, InvestmentHolding[]>();
  for (const row of holdings) {
    const own = entriesOf.get(row.id) ?? [];
    const market = marketEntries(row, own, prices, rate);
    const interest = interestOf(row, own, today);
    const holding: InvestmentHolding = {
      id: row.id,
      name: row.name,
      symbol: row.symbol ?? null,
      kind: row.kind,
      unit: row.unit,
      logoId: row.logo_id ?? null,
      currency: row.currency,
      solo: !!row.solo,
      contribution: contributionOf(row),
      interest: interest?.now ?? null,
      entries: market.length > 0 || interest ? [...own, ...market, ...(interest?.entries ?? [])] : own,
    };
    const list = byAccount.get(row.account_id);
    if (list) list.push(holding);
    else byAccount.set(row.account_id, [holding]);
  }
  return byAccount;
}

/**
 * What an account owns, and whether it is one investment on its own rather than
 * a broker. That one goes by the account's name and logo, as in the app.
 */
export function accountHoldings(account: { name: string; logo_id?: string | null }, holdings: InvestmentHolding[]): { solo: boolean; holdings: InvestmentHolding[] } {
  const [only] = holdings;
  if (holdings.length !== 1 || !only?.solo) return { solo: false, holdings };
  return { solo: true, holdings: [{ ...only, name: account.name, logoId: account.logo_id ?? null }] };
}

/** Converts between two currencies, giving the amount back as it is without a rate. */
export type ConvertAmount = (amount: number, from: string, to: string) => number;

/** An account's holdings added up in its own currency, as of `untilDay` (now, when left out). */
export function investmentTotals(holdings: readonly InvestmentHolding[], currency: string, convert: ConvertAmount, untilDay?: string) {
  let value = 0;
  let invested = 0;
  let income = 0;
  let incomeHeld = 0;
  let cashDelta = 0;
  for (const holding of holdings) {
    const position = holdingPosition(holding, holding.entries, untilDay);
    value += convert(position.value, holding.currency, currency);
    invested += convert(position.invested, holding.currency, currency);
    income += convert(position.income, holding.currency, currency);
    incomeHeld += convert(position.incomeHeld, holding.currency, currency);
    cashDelta += position.cashDelta;
  }
  // Rounded first, as in the app, so the three always add up as shown.
  value = money(value);
  invested = money(invested);
  return { value, invested, income: money(income), gain: money(value - invested + incomeHeld), cashDelta };
}

export type MovedUnits = ReadonlyMap<string, number>;

/** What the units of every move were worth when they left, in their currency, by the move's id. */
export function movedUnits(holdings: Iterable<InvestmentHolding>): MovedUnits {
  const moves = new Map<string, number>();
  for (const holding of holdings) {
    const ordered = inOrder(holding.entries);
    ordered.forEach((entry, index) => {
      const units = -(entry.quantity ?? 0);
      if (entry.type !== "move" || !entry.move_id || units <= 0) return;
      // The market's price of a day comes after everything on it, but it is what the units were worth.
      const quoted = ordered.find(({ id, date }) => id.startsWith(MARKET_ID) && date === entry.date);
      const { price, priceDate } = holdingPosition(holding, ordered.slice(0, index));
      moves.set(entry.move_id, money(units * (quoted?.price ?? (priceDate === null ? entry.price : price))));
    });
  }
  return moves;
}

/**
 * What a move's units were worth when the account they left is gone: the market's
 * price that day, or the one that came along. With neither they joined more of the
 * same, whose own price was the fresher one. What they cost is the last resort.
 */
function worthOnArrival(holding: InvestmentHolding, entry: InvestmentEntryRow): number {
  const units = Math.abs(entry.quantity ?? 0);
  if (holding.unit === "value") return money(units);
  const ordered = inOrder(holding.entries);
  const known =
    ordered.find(({ id, date }) => id.startsWith(MARKET_ID) && date === entry.date) ??
    ordered.find((other) => other.type === "price" && !!other.move_id && other.move_id === entry.move_id);
  const { price, priceDate } = holdingPosition(holding, ordered.slice(0, ordered.indexOf(entry)));
  return money(units * (known?.price ?? (priceDate === null ? entry.price : price)));
}

type IncomeRow = { account_id?: string | null; amount?: number | null; account_amount?: number | null; currency?: string | null; reporting_amount?: number | null; reporting_currency?: string | null };

/**
 * The money put into a portfolio, as the app counts it (its lib/moneyPutIn.ts):
 * what crossed the account's edge, each amount as it arrived. `transferred` is
 * its starting balance and transfers, in less out. Trades with no money tracked
 * are paid for from outside, a dividend not paid into its cash leaves it, and
 * units moved count at what they were worth that day.
 */
export function moneyPutIn(
  account: { id: string; currency: string },
  transferred: number,
  holdings: readonly InvestmentHolding[],
  moves: MovedUnits,
  incomeOf: (transactionId: string) => IncomeRow | undefined,
  currencyOf: (accountId: string) => string | undefined,
  convert: ConvertAmount,
): number {
  let putIn = transferred;
  for (const holding of holdings) {
    const here = (amount: number) => convert(amount, holding.currency, account.currency);
    for (const entry of holding.entries) {
      const units = entry.quantity ?? 0;
      if (entry.type === "buy" && entry.cash_amount == null) {
        putIn += here(money(units * entry.price + (entry.fee ?? 0)));
      } else if (entry.type === "sell" && entry.cash_amount == null) {
        putIn -= here(money(units * entry.price - (entry.fee ?? 0)));
      } else if (entry.type === "dividend") {
        // Kept in, it never left.
        if (keptIn(entry)) continue;
        const income = entry.transaction_id ? incomeOf(entry.transaction_id) : undefined;
        if (income?.account_id === account.id) continue;
        if (income?.account_id && currencyOf(income.account_id) === account.currency) putIn -= income.account_amount ?? income.amount ?? 0;
        else if (income?.currency === account.currency) putIn -= income.amount ?? 0;
        else if (income?.reporting_currency === account.currency && income.reporting_amount != null) putIn -= income.reporting_amount;
        else putIn -= here(entry.price);
      } else if (entry.type === "move") {
        putIn += Math.sign(units) * here(moves.get(entry.move_id ?? "") ?? worthOnArrival(holding, entry));
      }
    }
  }
  return money(putIn);
}

/**
 * Whether an account counts in net worth: its own switch, and for an investment
 * the app's setting for them all. A backup from before that setting has none,
 * and the app that made it counted them.
 */
export function countsInNetWorth(
  account: { type: string; include_in_totals?: number | null },
  settings: { include_investments_in_totals?: number | null },
): boolean {
  if (account.include_in_totals === 0) return false;
  return account.type !== "investment" || settings.include_investments_in_totals !== 0;
}
