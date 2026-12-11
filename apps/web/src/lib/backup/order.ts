/**
 * The order of transactions newest first, as the app lists them
 * (utils/transactionSorting.ts): by day, then by where each sits on its day,
 * then by when it was created.
 *
 * Where a row sits on its day is its clock time (a row with no time sits at
 * the start of the day, below the timed ones), unless a drag in the app gave
 * it a `day_order`, which never changes its time. That value is one of two
 * things:
 *
 * - below `TIE_KEY_MIN`, a slot: a time of day in milliseconds the row is
 *   shown at instead of its own;
 * - from `TIE_KEY_MIN` up, a tie key: an epoch time the row is ordered by,
 *   instead of when it was created, among rows at its own time.
 */
export const TIE_KEY_MIN = 1e11;

export type Orderable = {
  date: Date;
  id?: string;
  createdAt?: string | null;
  dayOrder?: number | null;
};

const HOUR_MS = 3_600_000;

function dayNumber(date: Date): number {
  return date.getFullYear() * 10_000 + date.getMonth() * 100 + date.getDate();
}

function position(row: Orderable): number {
  const { dayOrder, date } = row;
  if (dayOrder != null && Number.isFinite(dayOrder) && dayOrder < TIE_KEY_MIN) return dayOrder;
  return date.getHours() * HOUR_MS + date.getMinutes() * 60_000 + date.getSeconds() * 1_000 + date.getMilliseconds();
}

function isTieKey(dayOrder: number | null | undefined): dayOrder is number {
  return dayOrder != null && dayOrder >= TIE_KEY_MIN;
}

function key(row: Orderable): number {
  return isTieKey(row.dayOrder) ? row.dayOrder : Date.parse(row.createdAt ?? "");
}

function compare(a: number, b: number): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Newest first. Rows the app does not store (paybacks) carry no creation
 * stamp: they come after the stored rows at their moment, in the order they
 * came in (the sort is stable).
 */
export function compareNewestFirst(a: Orderable, b: Orderable): number {
  const day = compare(dayNumber(b.date), dayNumber(a.date));
  if (day !== 0) return day;
  const place = compare(position(b), position(a));
  if (place !== 0) return place;
  if (isTieKey(a.dayOrder) || isTieKey(b.dayOrder)) {
    const byKey = compare(key(b), key(a));
    if (byKey !== 0) return byKey;
  }
  if (!a.createdAt || !b.createdAt) return a.createdAt ? -1 : b.createdAt ? 1 : 0;
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  if (!a.id || !b.id || a.id === b.id) return 0;
  return a.id < b.id ? 1 : -1;
}
