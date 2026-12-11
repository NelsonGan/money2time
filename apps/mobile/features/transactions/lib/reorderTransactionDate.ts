import type { TransactionWithRelations } from '~/types';
import { dateKeepingTimeOfDay, dayKeyFromIsoLocal } from '~/utils/formatters';
import { timeOfDayOfStoredDate, toStoredDate, withStoredDay } from '~/utils/transactionDate';
import {
  compareTransactionsByDateDesc,
  transactionDayPosition,
  transactionOrderKey,
} from '~/utils/transactionSorting';

export type ReorderRow =
  | { kind: 'day'; id: string; dayKey: string }
  | { kind: 'transaction'; id: string; transaction: TransactionWithRelations };

export interface ReorderUpdate {
  id: string;
  /** A new day only: the clock time stays (a bare day means "keep your time"). */
  date?: string;
  /** `null` clears a drag, so the row goes back to its own time's place. */
  dayOrder?: number | null;
}

type TransactionRow = Extract<ReorderRow, { kind: 'transaction' }>;

/**
 * How far a slot sits beyond its only neighbour at the top or bottom of a
 * day, and the least room a spread leaves each row.
 */
const EDGE_STEP_MS = 1;

/**
 * Save a drag without changing a row's time.
 *
 * A drop says two things: the day the row is on, and where it sits among that
 * day's rows. The day is the only part of the date that changes, and the
 * clock time goes with it. The place is `dayOrder` (see the sorting rules in
 * `utils/transactionSorting.ts`), picked from the first that works:
 *
 * 1. What the row already has, when that already puts it between its new
 *    neighbours (nothing to write but a new day).
 * 2. Nothing (`dayOrder` cleared), when its own time puts it there.
 * 3. A tie key, when its own time is the position of the neighbour it lands
 *    beside: the case of rows with no time, where it keeps them ordered as
 *    the app always has, so a record added later still lands on top.
 * 4. A slot between the neighbours' positions: halfway, or a millisecond
 *    beyond the only neighbour at the top or bottom of the day.
 * 5. When the neighbours share a position, or their slots are too close to
 *    split, the row and the rows tied below it get slots spread evenly under
 *    the row above, widening to the rows around them only when there is not
 *    a millisecond each. Only those rows are written.
 */
export function reorderUpdatesForDrag(
  reorderedRows: readonly ReorderRow[],
  movedId: string,
  now: number = Date.now(),
): ReorderUpdate[] {
  const movedIndex = reorderedRows.findIndex(
    (row) => row.kind === 'transaction' && row.id === movedId,
  );
  if (movedIndex < 0) return [];
  const moved = reorderedRows[movedIndex];
  if (moved.kind !== 'transaction') return [];

  let headerIndex = movedIndex;
  while (headerIndex >= 0 && reorderedRows[headerIndex]?.kind !== 'day') headerIndex -= 1;
  if (headerIndex < 0) {
    headerIndex = reorderedRows.findIndex((row) => row.kind === 'day');
  }
  const header = reorderedRows[headerIndex];
  const targetDay =
    header?.kind === 'day' ? header.dayKey : dayKeyFromIsoLocal(moved.transaction.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDay)) return [];

  const sectionStart = headerIndex < 0 || movedIndex < headerIndex ? 0 : headerIndex + 1;
  let sectionEnd = reorderedRows.length;
  for (
    let index = Math.max(movedIndex + 1, headerIndex + 1);
    index < reorderedRows.length;
    index += 1
  ) {
    if (reorderedRows[index]?.kind === 'day') {
      sectionEnd = index;
      break;
    }
  }
  const section = reorderedRows
    .slice(sectionStart, sectionEnd)
    .filter((row): row is TransactionRow => row.kind === 'transaction')
    .map((row) => row.transaction);
  const position = section.findIndex((transaction) => transaction.id === movedId);
  if (position < 0) return [];
  const before = section[position - 1];
  const after = section[position + 1];

  // The day may change; the clock time never does.
  const stored = toStoredDate(moved.transaction.date);
  const dayChanged = dayKeyFromIsoLocal(moved.transaction.date) !== targetDay;
  const dateUpdate: Pick<ReorderUpdate, 'date'> = dayChanged
    ? { date: withStoredDay(stored, targetDay) }
    : {};
  const onDay = dayChanged
    ? { ...moved.transaction, date: withStoredDay(stored, targetDay) }
    : moved.transaction;

  const fits = (candidate: TransactionWithRelations) =>
    (!before || compareTransactionsByDateDesc(before, candidate) < 0) &&
    (!after || compareTransactionsByDateDesc(candidate, after) < 0);
  const withOrder = (dayOrder: number | null): ReorderUpdate[] => {
    const current = moved.transaction.dayOrder ?? null;
    if (dayOrder === current) return 'date' in dateUpdate ? [{ id: movedId, ...dateUpdate }] : [];
    return [{ id: movedId, ...dateUpdate, dayOrder }];
  };

  // 1–2. Where it already is, or where its own time puts it.
  if (fits(onDay)) return withOrder(onDay.dayOrder ?? null);
  if (onDay.dayOrder != null && fits({ ...onDay, dayOrder: null })) return withOrder(null);

  // 3. A tie key at its own time.
  const ownPosition = timeOfDayOfStoredDate(onDay.date);
  const beforePosition = before ? transactionDayPosition(before) : Infinity;
  const afterPosition = after ? transactionDayPosition(after) : -Infinity;
  if (beforePosition >= ownPosition && afterPosition <= ownPosition) {
    const upper = beforePosition === ownPosition && before ? transactionOrderKey(before) : Infinity;
    const lower = afterPosition === ownPosition && after ? transactionOrderKey(after) : -Infinity;
    let key: number | null = null;
    if (upper === Infinity) key = Math.max(lower + 1, now);
    else if (lower === -Infinity) key = upper - 1;
    else key = (lower + upper) / 2;
    const candidate = { ...onDay, dayOrder: key };
    if (Number.isFinite(key) && fits(candidate)) return withOrder(key);
  }

  // 4. A slot between the neighbours.
  if (beforePosition > afterPosition) {
    const slot =
      beforePosition === Infinity
        ? afterPosition + EDGE_STEP_MS
        : afterPosition === -Infinity
          ? beforePosition - EDGE_STEP_MS
          : (beforePosition + afterPosition) / 2;
    const candidate = { ...onDay, dayOrder: slot };
    if (fits(candidate)) return withOrder(slot);
  }

  // 5. Spread the row and the rows tied below it under the row above, a
  // millisecond or more apart. Where even that does not fit (slots split
  // over and over until no number is left between them), take in a row
  // above and below at a time until it does.
  const rows = section.map((row, index) => (index === position ? onDay : row));
  let top = position;
  let bottom = position;
  while (rows[bottom + 1] && transactionDayPosition(rows[bottom + 1]!) === afterPosition) {
    bottom += 1;
  }
  for (;;) {
    const above = rows[top - 1];
    const below = rows[bottom + 1];
    const room = (bottom - top + 2) * EDGE_STEP_MS;
    let ceiling = above ? transactionDayPosition(above) : null;
    let floor = below ? transactionDayPosition(below) : null;
    if (ceiling == null) ceiling = (floor ?? 0) + room;
    if (floor == null) floor = ceiling - room;
    if (ceiling - floor >= room || (!above && !below)) {
      const spread = rows.slice(top, bottom + 1);
      const step = (ceiling - floor) / (spread.length + 1);
      return spread.flatMap((row, index): ReorderUpdate[] => {
        const slot = ceiling - step * (index + 1);
        if (row.id === movedId) return withOrder(slot);
        return row.dayOrder === slot ? [] : [{ id: row.id, dayOrder: slot }];
      });
    }
    if (above) top -= 1;
    if (below) bottom += 1;
  }
}

/**
 * The transactions as they read once `updates` are saved, for a list that
 * shows a drop before the app-wide update reaches it. A date goes through the
 * same `dateKeepingTimeOfDay` the save applies, so the list and the saved rows
 * agree on the order. Updates apply in order, as saves made one after another
 * would. Unchanged rows keep their identity; nothing is re-sorted.
 */
export function applyReorderUpdates<T extends TransactionWithRelations>(
  transactions: readonly T[],
  updates: readonly ReorderUpdate[],
): T[] {
  const byId = new Map<string, T>();
  for (const update of updates) {
    const current = byId.get(update.id) ?? transactions.find((row) => row.id === update.id);
    if (!current) continue;
    const next = { ...current };
    if (update.date !== undefined) next.date = dateKeepingTimeOfDay(update.date, current.date);
    if (update.dayOrder !== undefined) next.dayOrder = update.dayOrder;
    byId.set(update.id, next);
  }
  return transactions.map((transaction) => byId.get(transaction.id) ?? transaction);
}

/**
 * A drop of a transfer that has a fee (`features/transactions/lib/transferFee.ts`):
 * the fee comes along, right under its transfer. The fee's row is taken from
 * wherever it was and put back under the transfer, the transfer's drop is
 * saved as any other, then the fee's as if it had been dropped there too, so
 * each gets a time and key of its own without crossing a neighbour. One update
 * per row; a later one for the same row (a renumbering) wins field by field.
 */
export function reorderUpdatesKeepingFee(
  reorderedRows: readonly ReorderRow[],
  movedId: string,
  feeIdOf: (transferId: string) => string | undefined,
  now: number = Date.now(),
): ReorderUpdate[] {
  const feeId = feeIdOf(movedId);
  const feeRow = feeId
    ? reorderedRows.find((row) => row.kind === 'transaction' && row.id === feeId)
    : undefined;
  if (!feeId || !feeRow) return reorderUpdatesForDrag(reorderedRows, movedId, now);

  const without = reorderedRows.filter((row) => row !== feeRow);
  const at = without.findIndex((row) => row.kind === 'transaction' && row.id === movedId);
  if (at < 0) return reorderUpdatesForDrag(reorderedRows, movedId, now);
  const rows = [...without.slice(0, at + 1), feeRow, ...without.slice(at + 1)];

  const transferUpdates = reorderUpdatesForDrag(rows, movedId, now);
  const moved = applyReorderUpdates(
    rows
      .map((row) => (row.kind === 'transaction' ? row.transaction : null))
      .filter((transaction): transaction is TransactionWithRelations => transaction !== null),
    transferUpdates,
  );
  const movedById = new Map(moved.map((transaction) => [transaction.id, transaction]));
  const afterTransfer = rows.map((row) =>
    row.kind === 'transaction'
      ? { ...row, transaction: movedById.get(row.id) ?? row.transaction }
      : row,
  );
  const feeUpdates = reorderUpdatesForDrag(afterTransfer, feeId, now);

  const merged = new Map<string, ReorderUpdate>();
  for (const update of [...transferUpdates, ...feeUpdates]) {
    merged.set(update.id, { ...merged.get(update.id), ...update });
  }
  return [...merged.values()];
}
