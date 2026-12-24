import type { InvestmentEntry, InvestmentHolding, InvestmentKind } from '~/types';
import { normalizeMoneyAmount } from '~/utils/formatters';

/** Below this many units, what is left is float noise from selling everything. */
const UNIT_EPSILON = 1e-9;

type PositionEntry = Pick<
  InvestmentEntry,
  'type' | 'date' | 'quantity' | 'price' | 'fee' | 'cashAmount' | 'createdAt'
> &
  Partial<Pick<InvestmentEntry, 'id' | 'moveIncome' | 'transactionId'>>;

/** What a holding amounts to on a day, in the holding's own currency. */
export interface HoldingPosition {
  quantity: number;
  /** What the units still held cost, fees included. */
  invested: number;
  /** `invested` per unit; 0 with nothing held. */
  averageCost: number;
  /** What each unit held has paid out. */
  averageIncome: number;
  /** What one unit was last known to be worth, and the day that was. */
  price: number;
  priceDate: string | null;
  value: number;
  /** Everything it has paid out: dividends, interest, rent. */
  income: number;
  /** The part of `income` that left it: what was kept in is in `value` already. */
  paidOut: number;
  /** The part of `paidOut` earned by the units still held: a sale takes its share along. */
  incomeHeld: number;
  /** `value` and `incomeHeld` over `invested`. */
  gain: number;
  /** `gain` as a share of `invested`; null when the units cost nothing. */
  gainRatio: number | null;
  /** Gain already taken by selling, after fees. */
  realisedGain: number;
  /** What the trades did to the account's cash, in the ACCOUNT's currency. */
  cashDelta: number;
}

/**
 * Oldest first. Entries of one day keep the order they were recorded in. Of
 * those saved in the same instant, a dividend comes before the purchase it was
 * put back into, units arrive before any leave, and a price is last. Any others
 * go by their id, so every phone has them in one order.
 */
export function sortInvestmentEntries<T extends PositionEntry>(entries: readonly T[]): T[] {
  const rank = (entry: T) =>
    entry.type === 'dividend' ? 0 : entry.type === 'price' ? 3 : leaving(entry) > 0 ? 2 : 1;
  // Days and moments compare as they are written; a locale's order is much slower.
  const by = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  return [...entries].sort(
    (a, b) =>
      by(a.date, b.date) ||
      by(a.createdAt, b.createdAt) ||
      rank(a) - rank(b) ||
      by(a.id ?? '', b.id ?? ''),
  );
}

/** Histories already put in order: a chart asks for the same one at every point it draws. */
const inOrder = new WeakMap<readonly PositionEntry[], readonly PositionEntry[]>();

/** How many units a line takes out, if it does. */
function leaving({ type, quantity }: Pick<PositionEntry, 'type' | 'quantity'>): number {
  return type === 'sell' ? quantity : type === 'move' ? Math.max(0, -quantity) : 0;
}

/** Units got for nothing: a bonus share, an airdrop, a staking reward. */
export function isFreeUnits(
  entry: Pick<PositionEntry, 'type' | 'price' | 'fee' | 'cashAmount'>,
): boolean {
  return entry.type === 'buy' && entry.price === 0 && entry.fee === 0 && entry.cashAmount === null;
}

/**
 * Money paid out that stayed where it was, as EPF credits its dividend: the
 * line has it as `quantity` too. Only something tracked by its worth keeps any.
 * An older app corrects `price` alone, or gives the line an income entry and
 * leaves the quantity: `price` is the amount, and money with an entry went out.
 */
export function isKeptIn(
  entry: Pick<PositionEntry, 'type' | 'quantity' | 'transactionId'>,
): boolean {
  return entry.type === 'dividend' && entry.quantity > 0 && !entry.transactionId;
}

/**
 * Whether a line says what a unit is worth. Units got for nothing (a bonus
 * share) do not, and neither does money paid out, unless it was kept in.
 */
function saysPrice(
  entry: Pick<PositionEntry, 'type' | 'price' | 'quantity' | 'transactionId'>,
): boolean {
  return (
    entry.type === 'price' ||
    entry.type === 'sell' ||
    (entry.type === 'buy' && entry.price > 0) ||
    isKeptIn(entry)
  );
}

/**
 * Walks a holding's history up to and including `untilDay` (all of it when
 * left out). Cost is the average-cost method: a sale takes its share of the
 * cost with it, so what is left keeps the same cost per unit. A trade is also
 * a price seen that day, so a purchase never shows a gain of its own.
 *
 * What it pays out (`dividend`) counts in the gain and changes neither units,
 * cost nor price. A `split` changes the units and the price together, so the
 * worth and the cost stay. Units that `move` to another account leave with
 * their cost and what they had paid out, and make no gain.
 *
 * Something with no unit to count (`unit: 'value'`, a robo-advisor or a house)
 * holds money instead: trades move amounts at a price of 1, and a `price` is
 * the whole of what it was worth that day. What the user typed is what is
 * stored, so correcting or back-dating a deposit never changes a worth typed
 * for a later day. A payout kept in it (`isKeptIn`) makes it worth that much
 * more: the gain is in the worth then, and none of it is money put in.
 *
 * The Web Dashboard (apps/web/src/lib/backup/investments.ts) and the assistant's
 * tools (cloud-sync/src/mcp/investments.ts) keep the same walk.
 */
export function holdingPosition(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly PositionEntry[],
  untilDay?: string,
): HoldingPosition {
  let ordered = inOrder.get(entries);
  if (!ordered) {
    ordered = sortInvestmentEntries(entries);
    inOrder.set(entries, ordered);
  }
  return replay(holding, ordered, untilDay);
}

/** What is held at one point of the walk, and the last price known, none of them rounded. */
interface Held {
  quantity: number;
  invested: number;
  price: number;
}

/**
 * `holdingPosition` of entries already in order. `onEntry` is told what was held
 * before each line and what its units are worth after it, so whatever needs
 * every step of a long history walks it once.
 */
function replay<T extends PositionEntry>(
  holding: Pick<InvestmentHolding, 'unit'>,
  ordered: readonly T[],
  untilDay?: string,
  onEntry?: (entry: T, before: Held, worthAfter: number) => void,
): HoldingPosition {
  const byWorth = holding.unit === 'value';
  let quantity = 0;
  let invested = 0;
  let price = 0;
  let priceDate: string | null = null;
  let income = 0;
  let paidOut = 0;
  let incomeHeld = 0;
  let realisedGain = 0;
  let cashDelta = 0;

  // Units that leave take their share of the cost, and of what they paid out.
  // More than is held (a purchase deleted since) takes what there is.
  const release = (units: number) => {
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

  for (const entry of ordered) {
    if (untilDay !== undefined && entry.date > untilDay) break;
    const before = { quantity, invested, price };
    if (entry.type === 'buy') {
      quantity += entry.quantity;
      invested += entry.quantity * entry.price + entry.fee;
    } else if (entry.type === 'sell') {
      const { gone, cost } = release(entry.quantity);
      realisedGain += gone * entry.price - entry.fee - cost;
    } else if (entry.type === 'dividend') {
      income += entry.price;
      if (byWorth && isKeptIn(entry)) {
        quantity += entry.price;
      } else {
        paidOut += entry.price;
        if (quantity > 0) incomeHeld += entry.price;
      }
    } else if (entry.type === 'split') {
      if (entry.quantity > 0 && entry.price > 0) {
        quantity = (quantity * entry.quantity) / entry.price;
        price = (price * entry.price) / entry.quantity;
      }
    } else if (entry.type === 'move') {
      if (entry.quantity < 0) release(-entry.quantity);
      else {
        quantity += entry.quantity;
        invested += entry.quantity * entry.price;
        incomeHeld += entry.moveIncome ?? 0;
      }
    } else if (entry.type === 'price' && byWorth && (quantity > 0 || invested > 0)) {
      // Once it has all been taken out, there is nothing left to be worth that.
      quantity = entry.price;
    }
    // Until a price is known, what the units cost stands in for one.
    if (
      saysPrice(entry) ||
      (priceDate === null && (entry.type === 'buy' || entry.type === 'move'))
    ) {
      price = byWorth ? 1 : entry.price;
      priceDate = entry.date;
    }
    cashDelta += entry.cashAmount ?? 0;
    onEntry?.(entry, before, quantity * price);
  }

  const averageCost = quantity > 0 ? invested / quantity : 0;
  const averageIncome = quantity > 0 ? incomeHeld / quantity : 0;
  const value = normalizeMoneyAmount(quantity * price);
  invested = normalizeMoneyAmount(invested);
  incomeHeld = normalizeMoneyAmount(incomeHeld);
  const gain = normalizeMoneyAmount(value - invested + incomeHeld);
  return {
    quantity,
    invested,
    averageCost,
    averageIncome,
    price,
    priceDate,
    value,
    income: normalizeMoneyAmount(income),
    paidOut: normalizeMoneyAmount(paidOut),
    incomeHeld,
    gain,
    gainRatio: invested > 0 ? gain / invested : null,
    realisedGain: normalizeMoneyAmount(realisedGain),
    cashDelta,
  };
}

/** What one line of a history gained or lost, and as a share of what it cost. */
interface LineGain {
  gain: number;
  ratio: number | null;
}

/**
 * Rounds amounts to the cent one by one so that they still add up to the whole:
 * a hundred gains of half a cent are not a hundred times nothing.
 */
function roundingTogether(): (amount: number) => number {
  let exact = 0;
  let given = 0;
  return (amount) => {
    exact += amount;
    const rounded = normalizeMoneyAmount(normalizeMoneyAmount(exact) - given);
    given += rounded;
    return rounded;
  };
}

/**
 * The gain or loss of each line that made one, by its id. Units bought, or
 * brought from another account, gain on what of them is still held, and a sale
 * is what it made: so the lines add up to the holding's own gain (less what it
 * paid out) and to its realised gain. Something with no unit gains when it is
 * found to be worth more or less, or is given more, so there it is those lines
 * that have one.
 */
export function gainByLine<T extends PositionEntry & { id: string }>(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly T[],
): ReadonlyMap<string, LineGain> {
  const gains = new Map<string, LineGain>();
  const put = (id: string, exact: number, gain: number, cost: number) => {
    if (gain !== 0) gains.set(id, { gain, ratio: cost > 0 ? exact / cost : null });
  };
  const ordered = sortInvestmentEntries(entries);
  if (holding.unit === 'value') {
    replay(holding, ordered, undefined, (entry, before) => {
      const gain =
        entry.type === 'price' && (before.quantity > 0 || before.invested > 0)
          ? entry.price - before.quantity
          : isFreeUnits(entry)
            ? entry.quantity
            : 0;
      const cost = entry.type === 'price' ? before.quantity : 0;
      put(entry.id, gain, normalizeMoneyAmount(gain), cost);
    });
    return gains;
  }

  const realised = roundingTogether();
  let lots: { id: string; units: number; cost: number }[] = [];
  const { quantity, price } = replay(holding, ordered, undefined, (entry, before) => {
    const gone = leaving(entry);
    if (gone > 0) {
      // At average cost, a sale takes the same share of every purchase.
      const share = before.quantity > 0 ? Math.min(1, gone / before.quantity) : 0;
      if (entry.type === 'sell') {
        const cost = before.invested * share;
        const gain = before.quantity * share * entry.price - entry.fee - cost;
        put(entry.id, gain, realised(gain), cost);
      }
      // The same speck of a unit that counts as none is none of any purchase.
      lots =
        before.quantity * (1 - share) < UNIT_EPSILON
          ? []
          : lots.map((lot) => ({
              ...lot,
              units: lot.units * (1 - share),
              cost: lot.cost * (1 - share),
            }));
    } else if (entry.type === 'buy' || entry.type === 'move') {
      const cost = entry.quantity * entry.price + (entry.type === 'buy' ? entry.fee : 0);
      lots.push({ id: entry.id, units: entry.quantity, cost });
    } else if (entry.type === 'split' && entry.quantity > 0 && entry.price > 0) {
      const ratio = entry.quantity / entry.price;
      lots = lots.map((lot) => ({ ...lot, units: lot.units * ratio }));
    }
  });
  const held = roundingTogether();
  if (quantity > 0) {
    for (const lot of lots) {
      const gain = lot.units * price - lot.cost;
      put(lot.id, gain, held(gain), lot.cost);
    }
  }
  return gains;
}

/**
 * How far each typed price is from the one known before it, by its line's id:
 * a split in between is not a change. Something with no unit has `gainByLine`.
 */
export function priceChangeByLine<T extends PositionEntry & { id: string }>(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly T[],
): ReadonlyMap<string, number> {
  const changes = new Map<string, number>();
  if (holding.unit === 'value') return changes;
  replay(holding, sortInvestmentEntries(entries), undefined, (entry, before) => {
    if (entry.type === 'price' && before.price > 0) {
      changes.set(entry.id, entry.price / before.price - 1);
    }
  });
  return changes;
}

/**
 * Its prices by day, oldest first and the last of each day: or, for
 * something with no unit, its worth. Prices from before a split are brought to
 * today's units, or the split would look like a crash.
 */
export function priceHistory(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly PositionEntry[],
): { date: string; price: number }[] {
  const byWorth = holding.unit === 'value';
  const byDay = new Map<string, number>();
  replay(holding, sortInvestmentEntries(entries), undefined, (entry, _before, worthAfter) => {
    if (entry.type === 'split' && entry.quantity > 0 && entry.price > 0) {
      for (const [day, price] of byDay) byDay.set(day, (price * entry.price) / entry.quantity);
    } else if (byWorth && (entry.type !== 'dividend' || isKeptIn(entry))) {
      byDay.set(entry.date, normalizeMoneyAmount(worthAfter));
    } else if (!byWorth && saysPrice(entry)) {
      byDay.set(entry.date, entry.price);
    }
  });
  return [...byDay].map(([date, price]) => ({ date, price }));
}

/**
 * The holding just before one line of its history: what a purchase, a sale or
 * a worth is applied to. A new line goes after everything on its day; one
 * being corrected (`entry`) keeps its place among them, so it is not measured
 * against what was recorded after it. A price moved to another day is that
 * day's last word, as a new one is.
 */
export function positionBefore<T extends PositionEntry & { id: string }>(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly T[],
  date: string,
  entry: T | null,
): HoldingPosition {
  const others = entries.filter(({ id }) => id !== entry?.id);
  if (!entry || (entry.type === 'price' && entry.date !== date)) {
    return holdingPosition(holding, others, date);
  }
  const moved = { ...entry, date };
  const ordered = sortInvestmentEntries([...others, moved]);
  return holdingPosition(holding, ordered.slice(0, ordered.indexOf(moved)));
}

/** A figure typed back from a rounded one can be off by this and still be all of it. */
export function roundingSlack(holding: Pick<InvestmentHolding, 'unit'>, held: number): number {
  return holding.unit === 'value' ? 0.005 : held * 1e-6 + UNIT_EPSILON;
}

/**
 * The units to take out for a figure typed: all of them when it is all a field
 * can show of them, or a speck would stay behind and count as still held.
 */
export function unitsToTake(held: number, typed: number): number {
  return typed > held - (held * 1e-11 + 6e-9) ? held : typed;
}

/**
 * The lines that sell or move out more than there is by then: what is left of a
 * history when a purchase or an arrival it counted on is taken away, or a sale
 * is put in before it.
 */
export function shortLines<T extends PositionEntry>(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly T[],
): T[] {
  const short: T[] = [];
  replay(holding, sortInvestmentEntries(entries), undefined, (entry, { quantity }) => {
    const gone = leaving(entry);
    if (gone > 0 && gone > quantity + roundingSlack(holding, quantity)) short.push(entry);
  });
  return short;
}

/** Whether a history has any `shortLines`. */
export function takesMoreThanHeld(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly PositionEntry[],
): boolean {
  return shortLines(holding, entries).length > 0;
}

/** Whether changing a history leaves a later sale or move short, where it was not before. */
export function breaksHistory(
  holding: Pick<InvestmentHolding, 'unit'>,
  before: readonly PositionEntry[],
  after: readonly PositionEntry[],
): boolean {
  return takesMoreThanHeld(holding, after) && !takesMoreThanHeld(holding, before);
}

/** A history with prices typed for some days added to it, as saving them would. */
export function withTypedPrices(
  entries: readonly PositionEntry[],
  typed: readonly { date: string; price: number }[],
): PositionEntry[] {
  const createdAt = new Date().toISOString();
  const lines = typed.map(({ date, price }) => ({
    type: 'price' as const,
    date,
    quantity: 0,
    price,
    fee: 0,
    cashAmount: null,
    createdAt,
  }));
  return [...entries, ...lines];
}

/** Whether worths typed for some days leave less than what was taken out after them. */
export function worthsTooLow(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly PositionEntry[],
  typed: readonly { date: string; price: number }[],
): boolean {
  if (holding.unit !== 'value') return false;
  return breaksHistory(holding, entries, withTypedPrices(entries, typed));
}

/**
 * What `units` take along when they leave a history as it stands: their cost
 * each, and what they paid out, neither rounded, so moving a holding out bit by
 * bit loses nothing. Null when it does not have them, as when some of its
 * history has yet to arrive from another phone.
 */
export function leavingWith(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly PositionEntry[],
  units: number,
): { cost: number; income: number } | null {
  const { quantity, averageCost, averageIncome } = holdingPosition(holding, entries);
  if (quantity <= 0 || units > quantity + roundingSlack(holding, quantity)) return null;
  return { cost: averageCost, income: averageIncome * Math.min(units, quantity) };
}

const positions = new WeakMap<
  readonly PositionEntry[],
  { unit: InvestmentHolding['unit']; position: HoldingPosition }
>();

/** `holdingPosition` as it stands now, worked out once for a history however many places ask. */
export function currentPosition(
  holding: Pick<InvestmentHolding, 'unit'>,
  entries: readonly PositionEntry[],
): HoldingPosition {
  const known = positions.get(entries);
  if (known?.unit === holding.unit) return known.position;
  const position = holdingPosition(holding, entries);
  positions.set(entries, { unit: holding.unit, position });
  return position;
}

/** Converts between currencies, giving the amount back as it is without a rate. */
export type ConvertAmount = (amount: number, from: string, to: string) => number;

type AccountHolding = Pick<InvestmentHolding, 'id' | 'accountId' | 'currency' | 'unit'>;

/** An investment account's holdings added up, in the account's currency. */
export interface InvestmentTotals {
  /** What the holdings are worth. */
  value: number;
  invested: number;
  /** What is still held is worth, and has paid out, over what it cost. */
  gain: number;
  gainRatio: number | null;
  /** What the trades did to the cash its transactions add up to. */
  cashDelta: number;
}

/**
 * An investment account's balance is the cash its transactions add up to,
 * plus `cashDelta`, plus `value`. Foreign holdings convert at today's rates in
 * every month, as the rest of Asset History does.
 */
export function investmentTotals(
  account: { id: string; currency: string },
  holdings: readonly AccountHolding[],
  entriesByHolding: ReadonlyMap<string, readonly PositionEntry[]>,
  convert: ConvertAmount,
  untilDay?: string,
): InvestmentTotals {
  let value = 0;
  let invested = 0;
  let incomeHeld = 0;
  let cashDelta = 0;
  for (const holding of holdings) {
    if (holding.accountId !== account.id) continue;
    const entries = entriesByHolding.get(holding.id) ?? [];
    const position =
      untilDay === undefined
        ? currentPosition(holding, entries)
        : holdingPosition(holding, entries, untilDay);
    const here = (amount: number) => convert(amount, holding.currency, account.currency);
    value += here(position.value);
    invested += here(position.invested);
    incomeHeld += here(position.incomeHeld);
    cashDelta += position.cashDelta;
  }
  value = normalizeMoneyAmount(value);
  invested = normalizeMoneyAmount(invested);
  const gain = normalizeMoneyAmount(value - invested + incomeHeld);
  return {
    value,
    invested,
    gain,
    gainRatio: invested > 0 ? gain / invested : null,
    cashDelta,
  };
}

const grouped = new WeakMap<object, ReadonlyMap<string, unknown>>();

/** Entries by holding: one answer for each list, so what is worked out from it is shared too. */
export function groupEntriesByHolding<T extends { holdingId: string }>(
  entries: readonly T[],
): ReadonlyMap<string, T[]> {
  const known = grouped.get(entries);
  if (known) return known as ReadonlyMap<string, T[]>;
  const byHolding = new Map<string, T[]>();
  for (const entry of entries) {
    const list = byHolding.get(entry.holdingId);
    if (list) list.push(entry);
    else byHolding.set(entry.holdingId, [entry]);
  }
  grouped.set(entries, byHolding);
  return byHolding;
}

/** What a trade moves in money, in the holding's currency: fees add to a purchase and come off a sale. */
export function tradeTotal(trade: {
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  fee: number;
}): number {
  const gross = trade.quantity * trade.price;
  return normalizeMoneyAmount(trade.type === 'buy' ? gross + trade.fee : gross - trade.fee);
}

/** What a holding comes to at a newly typed price, or at a newly typed worth. */
export function worthAtPrice(
  holding: Pick<InvestmentHolding, 'unit'>,
  position: Pick<HoldingPosition, 'quantity'>,
  price: number,
): number {
  return normalizeMoneyAmount(holding.unit === 'value' ? price : position.quantity * price);
}

/**
 * Month-ends worth filling in, newest first: the last days of finished months
 * with no price recorded in them. Never one in `skip` (already on the form).
 */
export function monthEndsWithoutPrice(
  entries: readonly Pick<
    InvestmentEntry,
    'date' | 'type' | 'price' | 'quantity' | 'transactionId'
  >[],
  today: string,
  count: number,
  skip: readonly string[] = [],
): string[] {
  const priced = new Set(entries.filter(saysPrice).map((entry) => entry.date.slice(0, 7)));
  const taken = new Set(skip.map((day) => day.slice(0, 7)));
  const days: string[] = [];
  let year = Number(today.slice(0, 4));
  let month = Number(today.slice(5, 7));
  // Far enough back for any gap a person would fill in.
  for (let back = 0; back < 600 && days.length < count; back += 1) {
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
    const key = `${year}-${String(month).padStart(2, '0')}`;
    if (priced.has(key) || taken.has(key)) continue;
    days.push(`${key}-${String(new Date(year, month, 0).getDate()).padStart(2, '0')}`);
  }
  return days;
}

export interface AllocationSlice {
  kind: InvestmentKind | 'cash';
  value: number;
  /** Share of the account, 0 to 1. */
  ratio: number;
}

/** How an account splits across kinds, biggest first, cash last. Debts and empty kinds are left out. */
export function allocationOf(
  parts: readonly { kind: InvestmentKind; value: number }[],
  cash: number,
): AllocationSlice[] {
  const byKind = new Map<InvestmentKind, number>();
  for (const { kind, value } of parts) byKind.set(kind, (byKind.get(kind) ?? 0) + value);
  const slices: { kind: AllocationSlice['kind']; value: number }[] = [...byKind]
    .map(([kind, value]) => ({ kind, value }))
    .filter((slice) => slice.value > 0)
    .sort((a, b) => b.value - a.value);
  if (cash > 0) slices.push({ kind: 'cash', value: cash });
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  return slices.map((slice) => ({ ...slice, ratio: slice.value / total }));
}
