import type { InvestmentEntryRow, InvestmentHoldingRow } from "./types";

// What an investment account owns (the app's migration 115), worked out as the
// app does (apps/mobile/features/investments/lib/investmentMath.ts): units and
// cost by the average-cost method, valued at the last price known by a day.

const UNIT_EPSILON = 1e-9;
/** To the cent, and never -0. */
const cents = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100 || 0;

export type HoldingPosition = {
  quantity: number;
  /** What the units still held cost, fees included. */
  invested: number;
  price: number;
  priceDate: string | null;
  value: number;
  gain: number;
  /** What the trades did to the account's cash, in the account's currency. */
  cashDelta: number;
};

/** Oldest first; a price recorded in the same instant as a trade comes after it. */
function inOrder(entries: readonly InvestmentEntryRow[]) {
  const rank = (entry: InvestmentEntryRow) => (entry.type === "buy" || entry.type === "sell" ? 0 : 1);
  const by = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  return [...entries].sort((a, b) => by(a.date, b.date) || by(a.created_at ?? "", b.created_at ?? "") || rank(a) - rank(b));
}

/**
 * With no unit to count (`unit: "value"`), a holding is money: trades move
 * amounts at a price of 1, and a price is the whole of what it was worth.
 */
export function holdingPosition(holding: { unit: string }, entries: readonly InvestmentEntryRow[], untilDay?: string): HoldingPosition {
  const byWorth = holding.unit === "value";
  let quantity = 0;
  let invested = 0;
  let price = 0;
  let priceDate: string | null = null;
  let cashDelta = 0;
  for (const entry of inOrder(entries)) {
    if (untilDay !== undefined && entry.date > untilDay) break;
    const units = entry.quantity ?? 0;
    if (entry.type === "buy") {
      quantity += units;
      invested += units * entry.price + (entry.fee ?? 0);
    } else if (entry.type === "sell") {
      const sold = Math.min(units, quantity);
      const cost = quantity > 0 ? (invested * sold) / quantity : 0;
      quantity -= sold;
      invested -= cost;
      if (quantity < UNIT_EPSILON) {
        quantity = 0;
        invested = 0;
      }
    } else if (byWorth && (quantity > 0 || invested > 0)) {
      quantity = entry.price;
    }
    // Units got for nothing (a bonus share) say nothing about what one is worth.
    if (byWorth || entry.type !== "buy" || entry.price > 0 || priceDate === null) {
      price = byWorth ? 1 : entry.price;
      priceDate = entry.date;
    }
    cashDelta += entry.cash_amount ?? 0;
  }
  const value = cents(quantity * price);
  invested = cents(invested);
  return { quantity, invested, price, priceDate, value, gain: cents(value - invested), cashDelta };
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
  entries: InvestmentEntryRow[];
};

/** Each account's live holdings with their live entries. */
export function holdingsByAccount(holdings: readonly InvestmentHoldingRow[], entries: readonly InvestmentEntryRow[]): Map<string, InvestmentHolding[]> {
  const entriesOf = new Map<string, InvestmentEntryRow[]>();
  for (const entry of entries) {
    const list = entriesOf.get(entry.holding_id);
    if (list) list.push(entry);
    else entriesOf.set(entry.holding_id, [entry]);
  }
  const byAccount = new Map<string, InvestmentHolding[]>();
  for (const row of holdings) {
    const holding: InvestmentHolding = {
      id: row.id,
      name: row.name,
      symbol: row.symbol ?? null,
      kind: row.kind,
      unit: row.unit,
      logoId: row.logo_id ?? null,
      currency: row.currency,
      solo: !!row.solo,
      entries: entriesOf.get(row.id) ?? [],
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
  let cashDelta = 0;
  for (const holding of holdings) {
    const position = holdingPosition(holding, holding.entries, untilDay);
    value += convert(position.value, holding.currency, currency);
    invested += convert(position.invested, holding.currency, currency);
    cashDelta += position.cashDelta;
  }
  // Rounded first, as in the app, so the three always add up as shown.
  value = cents(value);
  invested = cents(invested);
  return { value, invested, gain: cents(value - invested), cashDelta };
}
