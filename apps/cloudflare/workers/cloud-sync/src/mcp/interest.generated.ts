// Generated from apps/mobile/features/investments/lib/interest.ts by
// `node scripts/sync-interest.mjs` in apps/mobile. Do not edit: change the app file.

// Interest that a deposit, a savings account or a money market fund earns by
// itself. Nothing it adds is ever saved: like the market's prices (autoPrice.ts)
// it is worked out from the holding's own history and joined to it, so a deposit
// back-dated or a rate corrected makes all of it right again, and nothing syncs.
//
// The Web Dashboard imports this very file and the assistant's Worker has a copy
// (`node scripts/sync-interest.mjs`), so it uses nothing of the app's: plain days
// (YYYY-MM-DD) and numbers.

/** How often interest is added to the balance. `maturity` is once, at the end of the term. */
export const INTEREST_SCHEDULES = [
  'daily',
  'weekly',
  'monthly',
  'quarterly',
  'semiannually',
  'yearly',
  'maturity',
] as const;
export type InterestSchedule = (typeof INTEREST_SCHEDULES)[number];

/** What a holding earns, besides its rates: those are `rate` lines of its history. */
export interface InterestTerms {
  every: InterestSchedule;
  /** The rate has compounding in it (APY, AER), rather than being the plain yearly one. */
  effective: boolean;
  /** Percent of the interest that is taxed before it arrives. */
  tax: number;
  /** It is paid elsewhere, rather than staying in and earning too. */
  paidOut: boolean;
  /** The first day of a fixed term, and the day it matures; null for money that can stay. */
  startDate: string | null;
  maturesOn: string | null;
  /** Another term as long starts by itself the day one ends. */
  renews: boolean;
}

/** A line of a history, as far as interest is concerned. In the order it happened. */
export interface InterestEntry {
  type: string;
  date: string;
  quantity: number;
  price: number;
  /** Money paid out that stayed in (`isKeptIn`). */
  keptIn: boolean;
  /** Interest as the bank paid it, in place of what is worked out for its day. */
  standsIn: boolean;
  /** It came with a move. A rate that did brings unpaid interest, and counts only where there was none. */
  moved: boolean;
}

/** `source` of a saved line that stands in for interest worked out, and of the ones joined. */
export const INTEREST_SOURCE = 'interest';

interface InterestPayment {
  date: string;
  /** After tax, to the cent. */
  amount: number;
}

export interface Accrued {
  /** What was added or paid out by the end of the day asked for, oldest first. */
  payments: InterestPayment[];
  /** Earned since the last of them and still to come, after tax. */
  pending: number;
  /** What it is worth, without `pending`. */
  balance: number;
  /** The yearly rate that day, in percent. */
  rate: number;
}

const DAY_MS = 86_400_000;
const DAYS_A_YEAR = 365;
const A_MONDAY = '1970-01-05';
/** No term or history is longer: a date typed as 0206 must not walk two thousand years. */
const MOST_DAYS = 366 * 100;
const MONTHS: Partial<Record<InterestSchedule, number>> = {
  monthly: 1,
  quarterly: 3,
  semiannually: 6,
  yearly: 12,
};

const at = (day: string) => Date.parse(`${day}T00:00:00Z`);
const dayOf = (time: number) => new Date(time).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => Math.round((at(to) - at(from)) / DAY_MS);
const addDays = (day: string, days: number) => dayOf(at(day) + days * DAY_MS);
const cents = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;

const lastDayOf = (year: number, month: number) =>
  new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

/** The same day of the month later, or that month's last when it is shorter. */
export function addMonths(day: string, months: number): string {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  const target = month - 1 + months;
  return dayOf(Date.UTC(year, target, Math.min(date, lastDayOf(year, target))));
}

/** How long a term is: whole months when it ends on the day it began, else days. */
export function termLength(start: string, end: string): { months: number } | { days: number } {
  const [fromYear = 0, fromMonth = 0] = start.split('-').map(Number);
  const [toYear = 0, toMonth = 0] = end.split('-').map(Number);
  const months = (toYear - fromYear) * 12 + toMonth - fromMonth;
  return months > 0 && addMonths(start, months) === end
    ? { months }
    : { days: Math.max(1, daysBetween(start, end)) };
}

/** Whether a term is one that has an end after its start. */
const hasTerm = (
  terms: InterestTerms,
): terms is InterestTerms & { startDate: string; maturesOn: string } =>
  terms.startDate !== null && terms.maturesOn !== null && terms.maturesOn > terms.startDate;

/**
 * The term a day falls in; on the day one ends, the next of one that renews.
 * Null without a fixed term. Terms are counted from the first, so one from the
 * 31st is back on the 31st after a February.
 */
export function termOn(terms: InterestTerms, day: string): { start: string; end: string } | null {
  if (!hasTerm(terms)) return null;
  const { startDate, maturesOn, renews } = terms;
  if (!renews || day < maturesOn) return { start: startDate, end: maturesOn };
  const length = termLength(startDate, maturesOn);
  const nth = (count: number) =>
    'months' in length
      ? addMonths(startDate, length.months * count)
      : addDays(startDate, length.days * count);
  const span = 'months' in length ? length.months * 31 : length.days;
  // Never past it, as no month is longer than 31 days.
  let count = Math.max(1, Math.floor(daysBetween(startDate, day) / span));
  while (nth(count + 1) <= day) count += 1;
  return { start: nth(count), end: nth(count + 1) };
}

/** Whether its term is over and nothing more is earned. */
export function hasMatured(terms: InterestTerms, day: string): boolean {
  return hasTerm(terms) && !terms.renews && day >= terms.maturesOn;
}

/**
 * The next day after `day` that interest is added. In a fixed term that goes by
 * the day it began, and its last day always is one; otherwise by the calendar,
 * as banks do: a Monday, or the last day of the month, quarter, half or year.
 */
export function nextPayment(terms: InterestTerms, day: string): string | null {
  if (hasMatured(terms, day)) return null;
  const term = termOn(terms, day);
  if (terms.every === 'maturity') return term?.end ?? null;
  if (terms.every === 'daily') return addDays(day, 1);
  let next: string;
  const months = MONTHS[terms.every];
  if (months === undefined) {
    const from = term?.start ?? A_MONDAY;
    next = addDays(from, (Math.floor(daysBetween(from, day) / 7) + 1) * 7);
  } else if (term) {
    let count = 1;
    while (addMonths(term.start, months * count) <= day) count += 1;
    next = addMonths(term.start, months * count);
  } else {
    const tomorrow = addDays(day, 1);
    const [year = 0, month = 1] = tomorrow.split('-').map(Number);
    const last = Math.ceil(month / months) * months - 1;
    next = dayOf(Date.UTC(year, last, lastDayOf(year, last)));
  }
  return term && next > term.end ? term.end : next;
}

/** What a night adds to each unit of money, at a yearly rate in percent. */
function nightly(rate: number, effective: boolean): number {
  return effective ? (1 + rate / 100) ** (1 / DAYS_A_YEAR) - 1 : rate / 100 / DAYS_A_YEAR;
}

/**
 * Works out the interest of a holding tracked by its worth, up to the end of
 * `until`. Each night earns on what was there when the day closed, at the rate
 * of that day over 365, as banks count it. What is added goes in first thing on
 * its day, so a worth typed that day, read off the bank's app, has it already.
 *
 * - Cents are rounded on each payment and what that left out is carried on, so
 *   small balances earn too.
 * - Interest recorded as the bank paid it (`standsIn`) takes the place of what is
 *   worked out up to its day; any other, such as a bonus, comes on top.
 * - Taking everything out ends it: what had not been added yet is lost, as it is
 *   when a deposit is broken.
 */
export function accrue(
  terms: InterestTerms,
  /** Oldest first. */
  entries: readonly InterestEntry[],
  until: string,
): Accrued {
  const payments: InterestPayment[] = [];
  const kept = 1 - Math.min(100, Math.max(0, terms.tax)) / 100;
  const rated = entries.find(({ type }) => type === 'rate')?.date;
  // A term begins on its own day, whatever was recorded before it.
  const first =
    rated !== undefined && hasTerm(terms) && terms.startDate > rated ? terms.startDate : rated;
  let balance = 0;
  // Money put in and not taken out: worth nothing for a while, it can be worth something again.
  let funded = false;
  let rate: number | null = null;
  let pending = 0;
  let index = 0;

  const apply = (entry: InterestEntry) => {
    const { type, quantity, price } = entry;
    if (type === 'rate') {
      if (!entry.moved || rate === null) rate = Math.max(0, price);
      // What had built up in the account it was moved from.
      if (quantity > 0 && kept > 0) pending += quantity / kept;
    } else if (type === 'buy' || type === 'move') {
      balance += quantity;
      funded ||= quantity * price > 0;
    } else if (type === 'sell') balance -= quantity;
    else if (type === 'dividend' && entry.keptIn) balance += price;
    else if (type === 'price' && (balance > 0 || funded)) balance = price;
    // Its day need not be one interest is due on: the terms can have changed since.
    if (entry.standsIn) pending = 0;
    if (balance < 0.005 && (type === 'sell' || type === 'move')) {
      balance = 0;
      funded = false;
      pending = 0;
    }
  };
  const applyUntil = (day: string) => {
    for (; index < entries.length && entries[index]!.date <= day; index += 1)
      apply(entries[index]!);
  };

  if (first === undefined || first > until || daysBetween(first, until) > MOST_DAYS) {
    applyUntil(until);
    return { payments, pending: 0, balance: cents(balance), rate: rate ?? 0 };
  }

  const paid = new Set(entries.filter(({ standsIn }) => standsIn).map(({ date }) => date));
  applyUntil(first);
  let due = nextPayment(terms, first);
  let factorOf: number | null = null;
  let factor = 0;
  for (let day = first; day < until; ) {
    const matured = hasMatured(terms, day);
    if (rate !== factorOf) {
      factorOf = rate;
      factor = nightly(rate ?? 0, terms.effective);
    }
    if (!matured && balance > 0) {
      pending += (terms.effective ? balance + pending : balance) * factor;
    }
    day = addDays(day, 1);
    if (day === due) {
      due = nextPayment(terms, day);
      const amount = cents(pending * kept);
      if (paid.has(day)) pending = 0;
      else if (amount > 0) {
        payments.push({ date: day, amount });
        if (!terms.paidOut) balance += amount;
        pending -= amount / kept;
      }
    }
    applyUntil(day);
  }
  return {
    payments,
    pending: Math.max(0, cents(pending * kept)),
    balance: cents(balance),
    rate: rate ?? 0,
  };
}

/** What the bank hands over on the day a term ends: all there is, and the interest paid out that day. */
export function worthAtEnd(terms: InterestTerms, { balance, payments }: Accrued, end: string) {
  const last = payments.at(-1);
  return cents(balance + (terms.paidOut && last?.date === end ? last.amount : 0));
}

/** A row of `investment_holdings` or `investment_entries` as it is saved. */
type SavedRow = Record<string, unknown>;

/**
 * The terms a saved holding has (migration 117); null when it earns nothing by
 * itself, or in a way only a newer app knows. The app reads them in its mappers.
 */
export function savedTerms(row: SavedRow): InterestTerms | null {
  const every = INTEREST_SCHEDULES.find((known) => known === row.interest_every);
  if (!every || row.unit !== 'value') return null;
  const day = (value: unknown) => (typeof value === 'string' && value ? value : null);
  return {
    every,
    effective: !!row.interest_effective,
    tax: Number(row.interest_tax) || 0,
    paidOut: !!row.interest_paid_out,
    startDate: day(row.interest_start_date),
    maturesOn: day(row.interest_matures_on),
    renews: !!row.interest_renews,
  };
}

/** `accrue` of saved entries, oldest first. */
export function accrueSaved(
  terms: InterestTerms,
  entries: readonly SavedRow[],
  until: string,
): Accrued {
  return accrue(
    terms,
    entries.map((row) => {
      const quantity = Number(row.quantity) || 0;
      return {
        type: String(row.type),
        date: String(row.date ?? '').slice(0, 10),
        quantity,
        price: Number(row.price) || 0,
        keptIn: row.type === 'dividend' && quantity > 0 && !row.transaction_id,
        standsIn: row.source === INTEREST_SOURCE,
        moved: row.move_id != null,
      };
    }),
    until,
  );
}
