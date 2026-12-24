import type { InvestmentEntry, InvestmentHolding } from '~/types';

import {
  accrue,
  hasMatured,
  INTEREST_SOURCE,
  type InterestEntry,
  type InterestTerms,
  nextPayment,
  termOn,
  worthAtEnd,
} from './interest';
import { groupEntriesByHolding, isKeptIn, sortInvestmentEntries } from './investmentMath';

// Joins the interest a holding earns by itself (interest.ts) to its history, as
// autoPrice.ts joins the market's prices: nothing of it is saved.

const JOINED_ID = 'interest:';
/** Before anything recorded that day: a balance read off the bank has it already. */
const FIRST_OF_ITS_DAY = '';

/** Whether a line is interest worked out, rather than one of the holding's own. */
export function isJoinedInterest(entry: Pick<InvestmentEntry, 'id'>): boolean {
  return entry.id.startsWith(JOINED_ID);
}

export type Earning = InvestmentHolding & { interest: InterestTerms };

/** Whether it has terms to earn by. */
export function earnsInterest(holding: InvestmentHolding): holding is Earning {
  return holding.interest != null && holding.unit === 'value';
}

/** A holding that earns interest by itself, or null: terms with no rate yet earn nothing. */
export function earningOf(
  holding: InvestmentHolding,
  entries: readonly InvestmentEntry[],
): Earning | null {
  return earnsInterest(holding) && entries.some(({ type }) => type === 'rate') ? holding : null;
}

/** A rate line that only brought unpaid interest along, to something that had a rate of its own. */
export function onlyCarries(entry: InvestmentEntry, entries: readonly InvestmentEntry[]): boolean {
  return (
    entry.type === 'rate' &&
    entry.moveId !== null &&
    entries.some(({ type, moveId, date }) => type === 'rate' && !moveId && date <= entry.date)
  );
}

/** The yearly rate on a day, in percent. */
export function rateOn(entries: readonly InvestmentEntry[], day: string): number {
  const rates = entries.filter(
    (entry) => entry.type === 'rate' && entry.date <= day && !onlyCarries(entry, entries),
  );
  return sortInvestmentEntries(rates).at(-1)?.price ?? 0;
}

/** A holding's own history as interest is worked out from it. */
function ownHistory(entries: readonly InvestmentEntry[]): InterestEntry[] {
  return sortInvestmentEntries(entries.filter((entry) => !isJoinedInterest(entry))).map(
    ({ type, date, quantity, price, transactionId, source, moveId }) => ({
      type,
      date,
      quantity,
      price,
      keptIn: isKeptIn({ type, quantity, transactionId }),
      standsIn: source === INTEREST_SOURCE,
      moved: moveId !== null,
    }),
  );
}

/** The lines last worked out for each holding: years of them are not again for a change elsewhere. */
const lastJoined = new Map<string, { key: string; lines: InvestmentEntry[] }>();

function interestOf(
  holding: Earning,
  entries: readonly InvestmentEntry[],
  today: string,
): InvestmentEntry[] {
  const own = ownHistory(entries);
  const key = JSON.stringify([holding.interest, today, own]);
  const last = lastJoined.get(holding.id);
  if (last?.key === key) return last.lines;
  const lines = accrue(holding.interest, own, today).payments.map(
    ({ date, amount }): InvestmentEntry => ({
      id: `${JOINED_ID}${holding.id}:${date}`,
      holdingId: holding.id,
      type: 'dividend',
      date,
      quantity: holding.interest.paidOut ? 0 : amount,
      price: amount,
      fee: 0,
      cashAmount: null,
      transactionId: null,
      moveId: null,
      moveIncome: null,
      source: INTEREST_SOURCE,
      createdAt: FIRST_OF_ITS_DAY,
      updatedAt: FIRST_OF_ITS_DAY,
      deletedAt: null,
    }),
  );
  lastJoined.set(holding.id, { key, lines });
  return lines;
}

/** The history of every holding, with the interest joined that each earned by the end of `today`. */
export function withInterest(
  holdings: readonly InvestmentHolding[],
  entries: InvestmentEntry[],
  today: string,
): InvestmentEntry[] {
  const earning = holdings.filter(earnsInterest);
  if (earning.length === 0) return entries;
  const byHolding = groupEntriesByHolding(entries);
  const joined = earning.flatMap((holding) =>
    interestOf(holding, byHolding.get(holding.id) ?? [], today),
  );
  return joined.length > 0 ? [...entries, ...joined] : entries;
}

/** The interest of a month told as one line: every day's of it would bury what the user did. */
export function interestByMonth(
  entries: readonly InvestmentEntry[],
): { date: string; amount: number; payments: number }[] {
  const months = new Map<string, { date: string; amount: number; payments: number }>();
  for (const entry of entries) {
    if (!isJoinedInterest(entry)) continue;
    const key = entry.date.slice(0, 7);
    const month = months.get(key) ?? { date: entry.date, amount: 0, payments: 0 };
    months.set(key, {
      date: entry.date > month.date ? entry.date : month.date,
      amount: month.amount + entry.price,
      payments: month.payments + 1,
    });
  }
  return [...months.values()];
}

/** Whether something is left of a holding's own history without a line: a rate says nothing of what is held. */
export function canDeleteEntry(
  entries: readonly InvestmentEntry[],
  entry: Pick<InvestmentEntry, 'id'>,
): boolean {
  return entries.some(
    ({ id, type }) => id !== entry.id && type !== 'rate' && !id.startsWith(JOINED_ID),
  );
}

/** Where a holding's interest stands today. */
interface InterestNow {
  /** The yearly rate, in percent. */
  rate: number;
  /** Earned and still to be added, after tax. */
  pending: number;
  /** When interest is added next, and how much if nothing changes; null once matured, or with nothing to come. */
  next: { date: string; amount: number } | null;
  /** The fixed term it is in, or was last in. */
  term: { start: string; end: string } | null;
  matured: boolean;
  /** What there is at the end of the term, with the interest paid that day. */
  atMaturity: number | null;
}

/**
 * The interest earned and not paid yet that leaves with a line of a history (in
 * order), which it only does when nothing is left behind.
 */
export function interestLeft(
  holding: InvestmentHolding,
  history: readonly InvestmentEntry[],
  line: InvestmentEntry,
): number {
  if (!earnsInterest(holding)) return 0;
  const before = ownHistory(history.slice(0, history.indexOf(line)));
  const { balance, pending } = accrue(holding.interest, before, line.date);
  return balance + line.quantity < 0.005 ? pending : 0;
}

export function interestNow(
  { interest }: Earning,
  entries: readonly InvestmentEntry[],
  today: string,
): InterestNow {
  const own = ownHistory(entries);
  const { balance, pending, rate } = accrue(interest, own, today);
  const term = termOn(interest, today);
  const matured = hasMatured(interest, today);
  const next = balance > 0 ? nextPayment(interest, today) : null;
  const byNext = next === null ? null : accrue(interest, own, next);
  const coming = byNext?.payments.at(-1);
  const byEnd =
    !term || matured || balance <= 0
      ? null
      : next === term.end
        ? byNext
        : accrue(interest, own, term.end);
  return {
    rate,
    pending,
    next: coming && coming.date === next ? coming : null,
    term,
    matured,
    atMaturity: byEnd && worthAtEnd(interest, byEnd, term!.end),
  };
}
