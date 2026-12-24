import type { TransactionFilters, TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';
import { timeOfDayOfStoredDate } from '~/utils/transactionDate';

type SortableTransaction = Pick<TransactionWithRelations, 'id' | 'amount' | 'date' | 'createdAt'> &
  Partial<Pick<TransactionWithRelations, 'dayOrder'>>;

/**
 * Orders two strings by UTF-16 code unit. Every key sorted here (day keys, ISO
 * timestamps, lowercase UUIDs) is fixed-format ASCII, so this is the same order
 * `localeCompare` gave, at a tiny fraction of the cost: on Android, Hermes
 * builds a new ICU collator over JNI for every `localeCompare` call (about
 * 12µs each, against well under 0.1µs here), which made sorting a few thousand
 * transactions take most of a second on launch and on every save.
 */
export function compareText(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/**
 * The order of rows on one day, newest first, never touches their time.
 *
 * A row sits by its **position** on the day, then its **key**:
 *
 * - The position is its time of day (milliseconds since the day began, `0`
 *   for a row with no time), so rows nobody moved read in time order and a
 *   row with no time sits below the timed ones.
 * - The key breaks ties between rows at the same position. It is when the row
 *   was created, so of two rows with no time the newer one is on top, and
 *   editing a row (or renaming its category) never moves it.
 *
 * A drag writes `dayOrder` (`features/transactions/lib/reorderTransactionDate.ts`)
 * and leaves the date alone. Its value says which of the two it replaces:
 *
 * - A **slot** (below `TIE_KEY_MIN`, so a time of day: `0` to 86 400 000,
 *   give or take): the position the row is shown at instead of its time. It
 *   sits as if it had happened then, and its own time still shows.
 * - A **tie key** (an epoch time, from `TIE_KEY_MIN` up): the key instead of
 *   when it was created. The row keeps its own time's position and is ordered
 *   by this among the rows that share it. A drag between rows with no time
 *   writes one of these, as every version before this one did, so a record
 *   added later still lands on top.
 *
 * Earlier versions only ever wrote tie keys, and moved a row's time when a
 * drag needed it elsewhere; those keys still read the same way here.
 */
export const TIE_KEY_MIN = 1e11;

/** A drag's `dayOrder` that places the row at a position of its own. */
export function isDaySlot(dayOrder: number | null | undefined): dayOrder is number {
  return dayOrder != null && Number.isFinite(dayOrder) && dayOrder < TIE_KEY_MIN;
}

/** A drag's `dayOrder` that orders the row among others at its own time. */
export function isTieKey(dayOrder: number | null | undefined): dayOrder is number {
  return dayOrder != null && dayOrder >= TIE_KEY_MIN;
}

/**
 * Whether an edit that saves a row as `nextDate` drops its `dayOrder`: a new
 * clock time (the editor's time wheels) puts the row at that time, so where a
 * drag had left it no longer applies. The same time, on any day, keeps it.
 */
export function editDropsDayOrder(
  current: { date: string; dayOrder: number | null },
  nextDate: string,
): boolean {
  return (
    current.dayOrder != null &&
    timeOfDayOfStoredDate(nextDate) !== timeOfDayOfStoredDate(current.date)
  );
}

/** Where a row sits on its day: its slot, or else its own time of day. */
export function transactionDayPosition(
  transaction: SortableTransaction,
  resolveTimeOfDay: (dateText: string) => number = timeOfDayOfStoredDate,
): number {
  return isDaySlot(transaction.dayOrder)
    ? transaction.dayOrder
    : resolveTimeOfDay(transaction.date);
}

/** What orders a row among others at the same position: its tie key, or its creation. */
export function transactionOrderKey(transaction: SortableTransaction): number {
  return isTieKey(transaction.dayOrder) ? transaction.dayOrder : Date.parse(transaction.createdAt);
}

function compareNumber(a: number, b: number): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Same day: position, then key, then creation, then id. Ascending; negate for newest first. */
function compareWithinDay(
  a: SortableTransaction,
  b: SortableTransaction,
  resolveTimeOfDay: (dateText: string) => number,
): number {
  // The same stored date is the same position; most rows on a day share one.
  const positionDelta =
    a.date === b.date && !isDaySlot(a.dayOrder) && !isDaySlot(b.dayOrder)
      ? 0
      : compareNumber(
          transactionDayPosition(a, resolveTimeOfDay),
          transactionDayPosition(b, resolveTimeOfDay),
        );
  if (positionDelta !== 0) return positionDelta;
  if (isTieKey(a.dayOrder) || isTieKey(b.dayOrder)) {
    const keyDelta = compareNumber(transactionOrderKey(a), transactionOrderKey(b));
    if (keyDelta !== 0) return keyDelta;
  }
  const createdDelta = compareText(a.createdAt, b.createdAt);
  if (createdDelta !== 0) return createdDelta;
  return compareText(a.id, b.id);
}

export function compareTransactionsByDateDesc(
  a: SortableTransaction,
  b: SortableTransaction,
  resolveDayKey: (dateIso: string) => string = dayKeyFromIsoLocal,
  resolveTimeOfDay: (dateText: string) => number = timeOfDayOfStoredDate,
): number {
  const dayDelta = compareText(resolveDayKey(b.date), resolveDayKey(a.date));
  if (dayDelta !== 0) return dayDelta;
  return compareWithinDay(b, a, resolveTimeOfDay);
}

export function compareTransactionsByDateAsc(
  a: SortableTransaction,
  b: SortableTransaction,
  resolveDayKey: (dateIso: string) => string = dayKeyFromIsoLocal,
  resolveTimeOfDay: (dateText: string) => number = timeOfDayOfStoredDate,
): number {
  const dayDelta = compareText(resolveDayKey(a.date), resolveDayKey(b.date));
  if (dayDelta !== 0) return dayDelta;
  return compareWithinDay(a, b, resolveTimeOfDay);
}

// SQLite already returns the ledger by date, creation and id. The two
// formats we write sort as text. Explicit midnight ties with a bare day,
// so let the full comparator handle it, legacy instants and dragged rows.
const STORED_CLOCK = /^\d{4}-\d\d-\d\dT\d\d:[0-5]\d:[0-5]\d\.\d{3}$/;

function sortsAsText(row: SortableTransaction): boolean {
  const date = row.date;
  return (
    row.dayOrder == null &&
    (date.length === 10 ||
      (date.length === 23 && !date.endsWith('T00:00:00.000') && STORED_CLOCK.test(date)))
  );
}

export function sortTransactions<T extends SortableTransaction>(
  transactions: readonly T[],
  sortBy: TransactionFilters['sortBy'],
): T[] {
  if (transactions.length < 2) {
    return transactions as T[];
  }

  const dayKeyByDate = new Map<string, string>();
  const resolveDayKey = (dateIso: string) => {
    const cached = dayKeyByDate.get(dateIso);
    if (cached !== undefined) return cached;
    const next = dayKeyFromIsoLocal(dateIso);
    dayKeyByDate.set(dateIso, next);
    return next;
  };
  const timeOfDayByDate = new Map<string, number>();
  const resolveTimeOfDay = (dateText: string) => {
    const cached = timeOfDayByDate.get(dateText);
    if (cached !== undefined) return cached;
    const next = timeOfDayOfStoredDate(dateText);
    timeOfDayByDate.set(dateText, next);
    return next;
  };
  const compareByDateDesc = (a: T, b: T) =>
    compareTransactionsByDateDesc(a, b, resolveDayKey, resolveTimeOfDay);
  const compareByDateAsc = (a: T, b: T) =>
    compareTransactionsByDateAsc(a, b, resolveDayKey, resolveTimeOfDay);
  const ensureSorted = (comparator: (a: T, b: T) => number): T[] => {
    for (let index = 1; index < transactions.length; index += 1) {
      const previous = transactions[index - 1];
      const current = transactions[index];
      if (!previous || !current) continue;
      if (comparator(previous, current) > 0) {
        const sorted = [...transactions];
        sorted.sort(comparator);
        return sorted;
      }
    }
    return transactions as T[];
  };
  switch (sortBy) {
    case 'date_asc':
      return ensureSorted(compareByDateAsc);
    case 'amount_desc':
      return ensureSorted((a, b) => {
        const amountDelta = b.amount - a.amount;
        if (amountDelta !== 0) return amountDelta;
        return compareByDateDesc(a, b);
      });
    case 'amount_asc':
      return ensureSorted((a, b) => {
        const amountDelta = a.amount - b.amount;
        if (amountDelta !== 0) return amountDelta;
        return compareByDateAsc(a, b);
      });
    case 'date_desc':
    default: {
      // Check adjacent rows once without building day and time maps for
      // every distinct timestamp. Only exceptional pairs need those lookups.
      let repaired: T[] | undefined;
      let previous = transactions[0];
      let previousText = sortsAsText(previous);
      for (let index = 1; index < transactions.length; index += 1) {
        const current = transactions[index];
        const currentText = sortsAsText(current);
        const order =
          previousText && currentText
            ? compareText(current.date, previous.date) ||
              compareText(current.createdAt, previous.createdAt) ||
              compareText(current.id, previous.id)
            : compareByDateDesc(previous, current);
        if (order > 0) {
          // SQLite orders by stored date. A drag or a creation-time tie can
          // disturb a single day without affecting any of its neighbours.
          // Genuinely unsorted input and legacy instants can cross days.
          const day = resolveDayKey(current.date);
          if (resolveDayKey(previous.date) !== day) {
            return transactions.slice().sort(compareByDateDesc);
          }
          let start = index - 1;
          let end = index + 1;
          while (start > 0 && resolveDayKey(transactions[start - 1].date) === day) start -= 1;
          while (end < transactions.length && resolveDayKey(transactions[end].date) === day)
            end += 1;
          const ordered = transactions.slice(start, end).sort(compareByDateDesc);
          repaired ??= transactions.slice();
          for (let i = 0; i < ordered.length; i += 1) repaired[start + i] = ordered[i];
          // The next pair spans two days, so its order is independent of
          // which row ended up last within the day just repaired.
          index = end - 1;
          previous = transactions[index];
          previousText = sortsAsText(previous);
          continue;
        }
        previous = current;
        previousText = currentText;
      }
      return repaired ?? (transactions as T[]);
    }
  }
}

/**
 * Legacy instants can move across a stored local day when the phone changes
 * zones. Even if their relative order holds, a new array makes period lookups
 * and the generated payback rows read the new days.
 */
export function transactionsAfterTimeZoneChange<T extends SortableTransaction>(rows: T[]): T[] {
  const sorted = sortTransactions(rows, 'date_desc');
  return sorted === rows ? rows.slice() : sorted;
}

/**
 * Adds rows to a list already in `date_desc` order, each at the place a full
 * sort would put it. A binary search per row instead of re-sorting the whole
 * list: a save used to re-sort every loaded transaction whenever the new row
 * was not the newest (any future-dated row, such as an upcoming recurring
 * entry, is enough), which on a years-long history cost hundreds of
 * milliseconds right as the entry sheet closed.
 */
export function insertTransactionsByDateDesc<T extends SortableTransaction>(
  transactions: readonly T[],
  rows: readonly T[],
): T[] {
  const next = transactions.slice();
  for (const row of rows) {
    let low = 0;
    let high = next.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (compareTransactionsByDateDesc(next[middle] as T, row) <= 0) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    next.splice(low, 0, row);
  }
  return next;
}

/**
 * `transactions` with `rows` merged in, both newest first, in one pass; the
 * same array back when there is nothing to merge.
 */
export function mergeTransactionsByDateDesc<T extends SortableTransaction>(
  transactions: T[],
  rows: readonly T[],
): T[] {
  if (rows.length === 0) return transactions;
  const merged: T[] = [];
  let i = 0;
  let j = 0;
  while (i < transactions.length && j < rows.length) {
    if (compareTransactionsByDateDesc(transactions[i] as T, rows[j] as T) <= 0) {
      merged.push(transactions[i++] as T);
    } else {
      merged.push(rows[j++] as T);
    }
  }
  while (i < transactions.length) merged.push(transactions[i++] as T);
  while (j < rows.length) merged.push(rows[j++] as T);
  return merged;
}
