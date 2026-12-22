// What an investment account owns, as the app works it out
// (apps/mobile/features/investments/lib/investmentMath.ts) and the Web
// Dashboard ports it (apps/web/src/lib/backup/investments.ts): units and cost
// by the average-cost method, valued at the last price known by a day.
import { money } from './loans';

type Raw = Record<string, unknown>;
export interface InvestmentHolding {
  id: string;
  accountId: string;
  name: string;
  symbol: string | null;
  kind: string;
  unit: string;
  currency: string;
  entries: Raw[];
}

const UNIT_EPSILON = 1e-9;
const num = (value: unknown) => Number(value) || 0;
const day = (entry: Raw) => String(entry.date ?? '').slice(0, 10);

/**
 * Live holdings with their entries, oldest first; a price saved with a trade
 * comes after it. One that is its account, with nothing else in it, goes by the
 * account's name.
 */
export function readHoldings(
  holdings: Raw[],
  entries: Raw[],
  accountNames: ReadonlyMap<string, string>,
): InvestmentHolding[] {
  const rank = (entry: Raw) => (entry.type === 'buy' || entry.type === 'sell' ? 0 : 1);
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
    entries: entriesOf.get(String(row.id)) ?? [],
  }));
}

/**
 * A holding on a day, in its own currency; `cash` is what its trades did to
 * the account's. With no unit to count (`unit: 'value'`), it is money: trades
 * move amounts at a price of 1, and a price is the whole of what it was worth.
 */
export function position(holding: InvestmentHolding, until?: string) {
  const byWorth = holding.unit === 'value';
  let quantity = 0;
  let invested = 0;
  let price = 0;
  let priceDay: string | null = null;
  let cash = 0;
  for (const entry of holding.entries) {
    if (until !== undefined && day(entry) > until) break;
    const units = num(entry.quantity);
    // Units got for nothing (a bonus share) say nothing about what one is worth.
    if (byWorth || entry.type !== 'buy' || num(entry.price) > 0 || priceDay === null) {
      price = byWorth ? 1 : num(entry.price);
      priceDay = day(entry);
    }
    cash += num(entry.cash_amount);
    if (entry.type === 'buy') {
      quantity += units;
      invested += units * num(entry.price) + num(entry.fee);
    } else if (entry.type === 'sell') {
      const sold = Math.min(units, quantity);
      invested -= quantity > 0 ? (invested * sold) / quantity : 0;
      quantity -= sold;
      if (quantity < UNIT_EPSILON) {
        quantity = 0;
        invested = 0;
      }
    } else if (byWorth && (quantity > 0 || invested > 0)) {
      quantity = num(entry.price);
    }
  }
  const value = money(quantity * price);
  invested = money(invested);
  return { quantity, price, priceDay, cash, value, invested, gain: money(value - invested) };
}
