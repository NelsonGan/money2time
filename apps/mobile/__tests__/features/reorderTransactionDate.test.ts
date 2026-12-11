import {
  applyReorderUpdates,
  type ReorderRow,
  type ReorderUpdate,
  reorderUpdatesForDrag,
  reorderUpdatesKeepingFee,
} from '~/features/transactions/lib/reorderTransactionDate';
import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';
import { sortTransactions } from '~/utils/transactionSorting';

const NOW = new Date(2026, 4, 20, 9).getTime();

const HOUR = 3_600_000;

// A small deterministic generator, so a failure reproduces.
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

const may = (dayOfMonth: number) => `2026-05-${String(dayOfMonth).padStart(2, '0')}`;
/** A stored local time of day: no zone, so it reads the same anywhere. */
const at = (dayOfMonth: number, hour: number) =>
  `${may(dayOfMonth)}T${String(hour).padStart(2, '0')}:00:00.000`;

/**
 * A row as the editor saves it: a bare day (most rows), or a local time of day
 * when `hour` is given. `createdAt` staggers so the default
 * order (most recently created first) is `rank` ascending.
 */
function transaction(
  id: string,
  dayOfMonth: number,
  {
    hour = 0,
    rank = 0,
    dayOrder = null,
  }: { hour?: number; rank?: number; dayOrder?: number | null } = {},
): TransactionWithRelations {
  const date = hour === 0 ? may(dayOfMonth) : at(dayOfMonth, hour);
  const updatedAt = new Date(NOW - 60_000 * (rank + 1)).toISOString();
  return {
    id,
    date,
    amount: 1,
    createdAt: updatedAt,
    updatedAt,
    dayOrder,
  } as TransactionWithRelations;
}

function day(dayOfMonth: number): ReorderRow {
  const dayKey = `2026-05-${String(dayOfMonth).padStart(2, '0')}`;
  return { kind: 'day', id: `day-${dayOfMonth}`, dayKey };
}

function row(tx: TransactionWithRelations): ReorderRow {
  return { kind: 'transaction', id: tx.id, transaction: tx };
}

/** Apply the updates the way the repository does (every write bumps updatedAt). */
function applyUpdates(
  rows: ReorderRow[],
  updates: ReorderUpdate[],
  writtenAt = NOW,
): TransactionWithRelations[] {
  const updateById = new Map(updates.map((update) => [update.id, update]));
  return rows.flatMap((entry) => {
    if (entry.kind !== 'transaction') return [];
    const update = updateById.get(entry.id);
    if (!update) return [entry.transaction];
    const { id: _id, ...input } = update;
    return [{ ...entry.transaction, ...input, updatedAt: new Date(writtenAt).toISOString() }];
  });
}

function order(transactions: TransactionWithRelations[]): string[] {
  return sortTransactions(transactions, 'date_desc').map((tx) => tx.id);
}

describe('saving a transaction drag', () => {
  it('reorders date-only rows by key alone, leaving the date untouched', () => {
    const first = transaction('first', 13, { rank: 0 });
    const second = transaction('second', 13, { rank: 1 });
    const third = transaction('third', 13, { rank: 2 });
    const dropped = [day(13), row(third), row(first), row(second)];

    const updates = reorderUpdatesForDrag(dropped, 'third', NOW);

    expect(updates).toEqual([{ id: 'third', dayOrder: NOW }]);
    expect(order(applyUpdates(dropped, updates))).toEqual(['third', 'first', 'second']);
  });

  it('still puts a record added later on top of a row dragged to the top', () => {
    const first = transaction('first', 13, { rank: 0 });
    const second = transaction('second', 13, { rank: 1 });
    const dropped = [day(13), row(second), row(first)];
    const saved = applyUpdates(dropped, reorderUpdatesForDrag(dropped, 'second', NOW));

    // Added a minute later from the editor: local midnight, created now.
    const createdAt = new Date(NOW + 60_000).toISOString();
    const added = { ...transaction('added', 13), createdAt, updatedAt: createdAt };

    expect(order([...saved, added])).toEqual(['added', 'second', 'first']);
  });

  it('slots a row between two date-only neighbours without writing them', () => {
    const first = transaction('first', 13, { rank: 0 });
    const second = transaction('second', 13, { rank: 1 });
    const third = transaction('third', 13, { rank: 2 });
    const dropped = [day(13), row(first), row(third), row(second)];

    const updates = reorderUpdatesForDrag(dropped, 'third', NOW);

    expect(updates).toHaveLength(1);
    expect(updates[0]).toMatchObject({ id: 'third' });
    expect(updates[0]).not.toHaveProperty('date');
    expect(order(applyUpdates(dropped, updates))).toEqual(['first', 'third', 'second']);
  });

  it('moves a date-only row to another day at midnight, not a made-up time', () => {
    const newer = transaction('newer', 14, { rank: 0 });
    const older = transaction('older', 14, { rank: 1 });
    const moved = transaction('moved', 13, { rank: 2 });
    const dropped = [day(14), row(newer), row(moved), row(older), day(13)];

    const updates = reorderUpdatesForDrag(dropped, 'moved', NOW);

    expect(updates).toHaveLength(1);
    expect(updates[0]?.date).toBe(newer.date);
    expect(dayKeyFromIsoLocal(updates[0]!.date!)).toBe('2026-05-14');
    expect(order(applyUpdates(dropped, updates))).toEqual(['newer', 'moved', 'older']);
  });

  it('keeps a timed row’s own time when it already fits between its new neighbours', () => {
    const evening = transaction('evening', 14, { hour: 18 });
    const morning = transaction('morning', 14, { hour: 8 });
    const noon = transaction('noon', 13, { hour: 12 });
    const dropped = [day(14), row(evening), row(noon), row(morning), day(13)];

    const updates = reorderUpdatesForDrag(dropped, 'noon', NOW);

    expect(updates).toEqual([{ id: 'noon', date: at(14, 12) }]);
    expect(order(applyUpdates(dropped, updates))).toEqual(['evening', 'noon', 'morning']);
  });

  it('keeps a timed row’s time when it is dropped below rows with no time', () => {
    const first = transaction('first', 13, { rank: 0 });
    const timed = transaction('timed', 13, { hour: 21 });
    const dropped = [day(13), row(first), row(timed)];

    const updates = reorderUpdatesForDrag(dropped, 'timed', NOW);

    // A slot a millisecond under the row above; 21:00 stays 21:00.
    expect(updates).toEqual([{ id: 'timed', dayOrder: -1 }]);
    expect(order(applyUpdates(dropped, updates))).toEqual(['first', 'timed']);
  });

  it('puts a row with no time above a timed row without giving it a time', () => {
    const timed = transaction('timed', 13, { hour: 14 });
    const plain = transaction('plain', 13, { rank: 0 });
    const dropped = [day(13), row(plain), row(timed)];

    const updates = reorderUpdatesForDrag(dropped, 'plain', NOW);

    expect(updates).toEqual([{ id: 'plain', dayOrder: 14 * HOUR + 1 }]);
    expect(order(applyUpdates(dropped, updates))).toEqual(['plain', 'timed']);
  });

  it('slots a timed row halfway between two timed neighbours', () => {
    const evening = transaction('evening', 13, { hour: 20 });
    const morning = transaction('morning', 13, { hour: 8 });
    const late = transaction('late', 13, { hour: 23 });
    const dropped = [day(13), row(evening), row(late), row(morning)];

    const updates = reorderUpdatesForDrag(dropped, 'late', NOW);

    expect(updates).toEqual([{ id: 'late', dayOrder: 14 * HOUR }]);
    expect(order(applyUpdates(dropped, updates))).toEqual(['evening', 'late', 'morning']);
  });

  it('clears the drag when a row goes back to where its own time puts it', () => {
    const evening = transaction('evening', 13, { hour: 20 });
    const noon = transaction('noon', 13, { hour: 12, dayOrder: 21 * HOUR });
    const morning = transaction('morning', 13, { hour: 8 });
    const dropped = [day(13), row(evening), row(noon), row(morning)];

    const updates = reorderUpdatesForDrag(dropped, 'noon', NOW);

    expect(updates).toEqual([{ id: 'noon', dayOrder: null }]);
    expect(order(applyUpdates(dropped, updates))).toEqual(['evening', 'noon', 'morning']);
  });

  it('spreads the row and the tied rows under it when its neighbours share a place', () => {
    const top = transaction('top', 13, { rank: 0 });
    const bottom = transaction('bottom', 13, { rank: 1 });
    const below = transaction('below', 13, { rank: 2 });
    const timed = transaction('timed', 13, { hour: 21 });
    const dropped = [day(13), row(top), row(timed), row(bottom), row(below)];

    const updates = reorderUpdatesForDrag(dropped, 'timed', NOW);

    // The row above keeps its place; nobody gets a new date.
    expect(updates.map((update) => update.id).sort()).toEqual(['below', 'bottom', 'timed']);
    expect(updates.every((update) => !('date' in update))).toBe(true);
    const saved = applyUpdates(dropped, updates);
    expect(order(saved)).toEqual(['top', 'timed', 'bottom', 'below']);
    // A record with no time added later still lands on top of the day.
    const createdAt = new Date(NOW + 60_000).toISOString();
    const added = { ...transaction('added', 13), createdAt, updatedAt: createdAt };
    expect(order([...saved, added])[0]).toBe('added');
  });

  it('spreads the tied rows when their keys are too close to split', () => {
    // The very next double below NOW: no key fits between the two.
    const top = transaction('top', 13, { rank: 2, dayOrder: NOW });
    const next = transaction('next', 13, { rank: 0, dayOrder: NOW - 2 ** -12 });
    const moved = transaction('moved', 13, { rank: 1 });
    const timed = transaction('timed', 13, { hour: 20 });
    const dropped = [day(13), row(timed), row(top), row(moved), row(next)];

    const updates = reorderUpdatesForDrag(dropped, 'moved', NOW);

    expect(updates.map((update) => update.id).sort()).toEqual(['moved', 'next']);
    expect(order(applyUpdates(dropped, updates))).toEqual(['timed', 'top', 'moved', 'next']);
  });

  it('places a row dropped above the first header at the top of that day', () => {
    const first = transaction('first', 13, { rank: 0 });
    const moved = transaction('moved', 12, { rank: 1 });
    const dropped = [row(moved), day(13), row(first), day(12)];

    const updates = reorderUpdatesForDrag(dropped, 'moved', NOW);

    expect(dayKeyFromIsoLocal(updates[0]!.date!)).toBe('2026-05-13');
    expect(order(applyUpdates(dropped, updates))).toEqual(['moved', 'first']);
  });

  it('does not write a lone row dropped above its own header', () => {
    const moved = transaction('moved', 13, { hour: 12 });

    expect(reorderUpdatesForDrag([row(moved), day(13)], 'moved', NOW)).toEqual([]);
  });

  it('does not rewrite a key that already sits between its neighbours', () => {
    const top = transaction('top', 13, { dayOrder: 3000 });
    const moved = transaction('moved', 13, { dayOrder: 2000 });
    const bottom = transaction('bottom', 13, { dayOrder: 1000 });

    expect(
      reorderUpdatesForDrag([day(13), row(top), row(moved), row(bottom)], 'moved', NOW),
    ).toEqual([]);
  });

  it('ties quick entry’s date-only rows with the editor’s midnight rows', () => {
    // Quick entry saves `YYYY-MM-DD`; the editor saves local midnight as ISO.
    const quick = { ...transaction('quick', 13, { rank: 0 }), date: '2026-05-13' };
    const editor = transaction('editor', 13, { rank: 1 });
    const dropped = [day(13), row(editor), row(quick)];

    const updates = reorderUpdatesForDrag(dropped, 'editor', NOW);

    expect(updates).toEqual([{ id: 'editor', dayOrder: NOW }]);
    expect(order(applyUpdates(dropped, updates))).toEqual(['editor', 'quick']);
  });

  it('keeps a date-only row date-only when it moves to another day', () => {
    const newer = { ...transaction('newer', 14, { rank: 0 }), date: '2026-05-14' };
    const moved = { ...transaction('moved', 13, { rank: 1 }), date: '2026-05-13' };
    const dropped = [day(14), row(moved), row(newer), day(13)];

    const updates = reorderUpdatesForDrag(dropped, 'moved', NOW);

    expect(updates).toEqual([{ id: 'moved', date: '2026-05-14', dayOrder: NOW }]);
  });

  it('moves a timed row to another day at its own time, wherever it lands', () => {
    const plain = transaction('plain', 14, { rank: 0 });
    const moved = transaction('moved', 13, { hour: 21 });
    const dropped = [day(14), row(plain), row(moved), day(13)];

    const updates = reorderUpdatesForDrag(dropped, 'moved', NOW);

    expect(updates).toEqual([{ id: 'moved', date: at(14, 21), dayOrder: -1 }]);
    expect(order(applyUpdates(dropped, updates))).toEqual(['plain', 'moved']);
  });

  it.each([1, 2, 3, 7, 42, 99, 2026])(
    'never changes a time, and saves the order it was dropped in (seed %i)',
    (seed) => {
      // Many drags in a row on a mixed day (rows with and without a time, some
      // sharing one) and the day beside it, each saved before the next.
      const random = seededRandom(seed);
      const hours = [0, 0, 0, 0, 8, 12, 12, 18, 21];
      // Some rows start with a key an older version's drag wrote.
      let rows: TransactionWithRelations[] = Array.from({ length: 12 }, (_, index) =>
        transaction(`r${index}`, index % 3 === 0 ? 14 : 13, {
          hour: hours[Math.floor(random() * hours.length)] ?? 0,
          rank: index,
          dayOrder: random() < 0.25 ? NOW - Math.floor(random() * 1_000_000) : null,
        }),
      );
      const timeOf = new Map(rows.map((tx) => [tx.id, tx.date.slice(10)]));
      for (let drag = 0; drag < 600; drag += 1) {
        const listed = sortTransactions(rows, 'date_desc');
        const items: ReorderRow[] = [];
        let lastDay = '';
        for (const tx of listed) {
          const dayKey = dayKeyFromIsoLocal(tx.date);
          if (dayKey !== lastDay) items.push({ kind: 'day', id: `day-${dayKey}`, dayKey });
          lastDay = dayKey;
          items.push(row(tx));
        }
        const from = items.findIndex((item) => item.id === listed[Math.floor(random() * 12)]!.id);
        const [picked] = items.splice(from, 1);
        // Never above the first header: that is a drop onto the top day.
        const to = 1 + Math.floor(random() * items.length);
        items.splice(to, 0, picked!);

        const updates = reorderUpdatesForDrag(items, picked!.id, NOW + drag);
        rows = applyUpdates(items, updates, NOW + drag);

        // Times never change; only the dragged row can change day.
        for (const tx of rows) expect(tx.date.slice(10)).toBe(timeOf.get(tx.id));
        expect(updates.filter((update) => update.date !== undefined).map((u) => u.id)).toEqual(
          updates.some((update) => update.date !== undefined) ? [picked!.id] : [],
        );
        // The list now reads exactly as it was dropped.
        expect(order(rows)).toEqual(
          items.filter((item) => item.kind === 'transaction').map((item) => item.id),
        );
      }
    },
  );
});

describe('showing a drop before it is saved', () => {
  it('orders the list the way the saved rows will', () => {
    const newer = transaction('newer', 14, { rank: 0 });
    const older = transaction('older', 14, { rank: 1 });
    const moved = transaction('moved', 13, { rank: 2 });
    const timed = transaction('timed', 13, { hour: 21, rank: 3 });
    const before = [newer, older, timed, moved];
    const dropped = [day(14), row(newer), row(moved), row(older), day(13), row(timed)];

    const updates = reorderUpdatesForDrag(dropped, 'moved', NOW);
    const shown = applyReorderUpdates(before, updates);

    expect(order(shown)).toEqual(order(applyUpdates(dropped, updates)));
    expect(order(shown)).toEqual(['newer', 'moved', 'older', 'timed']);
  });

  it('reads a bare day as the row keeping its own time, as the save does', () => {
    const timed = transaction('timed', 13, { hour: 21 });

    const [shown] = applyReorderUpdates([timed], [{ id: 'timed', date: '2026-05-14' }]);

    expect(shown?.date).toBe(at(14, 21));
  });

  it('clears a drag the update clears', () => {
    const noon = transaction('noon', 13, { hour: 12, dayOrder: 21 * HOUR });

    const [shown] = applyReorderUpdates([noon], [{ id: 'noon', dayOrder: null }]);

    expect(shown?.dayOrder).toBeNull();
    expect(shown?.date).toBe(noon.date);
  });

  it('leaves rows the drop did not touch as they were', () => {
    const first = transaction('first', 13, { rank: 0 });
    const second = transaction('second', 13, { rank: 1 });

    const shown = applyReorderUpdates([first, second], [{ id: 'second', dayOrder: NOW }]);

    expect(shown[0]).toBe(first);
    expect(shown[1]).toEqual({ ...second, dayOrder: NOW });
  });
});

describe('dragging a transfer that has a fee', () => {
  const feeIdOf = (id: string) => (id === 'transfer' ? 'fee' : undefined);
  // The fee is created a millisecond before its transfer, so it lists under it.
  function withFee(dayOfMonth: number, options: { hour?: number; rank: number }) {
    const transfer = transaction('transfer', dayOfMonth, options);
    const fee = {
      ...transaction('fee', dayOfMonth, options),
      createdAt: new Date(Date.parse(transfer.createdAt) - 1).toISOString(),
    } as TransactionWithRelations;
    return { transfer, fee };
  }

  it('brings the fee along, right under its transfer', () => {
    const top = transaction('top', 13, { rank: 0 });
    const { transfer, fee } = withFee(13, { rank: 1 });
    const bottom = transaction('bottom', 13, { rank: 3 });
    // Dragged to the top; the fee's row stayed where it was.
    const dropped = [day(13), row(transfer), row(top), row(fee), row(bottom)];

    const updates = reorderUpdatesKeepingFee(dropped, 'transfer', feeIdOf, NOW);

    expect(new Set(updates.map((update) => update.id)).size).toBe(updates.length);
    expect(order(applyUpdates(dropped, updates))).toEqual(['transfer', 'fee', 'top', 'bottom']);
  });

  it('moves the fee to the transfer’s new day and time', () => {
    const evening = transaction('evening', 14, { hour: 18 });
    const morning = transaction('morning', 14, { hour: 8 });
    const { transfer, fee } = withFee(13, { hour: 12, rank: 0 });
    const dropped = [day(14), row(evening), row(transfer), row(morning), day(13), row(fee)];

    const updates = reorderUpdatesKeepingFee(dropped, 'transfer', feeIdOf, NOW);
    const saved = applyUpdates(dropped, updates);

    expect(order(saved)).toEqual(['evening', 'transfer', 'fee', 'morning']);
    const savedFee = saved.find((tx) => tx.id === 'fee')!;
    const savedTransfer = saved.find((tx) => tx.id === 'transfer')!;
    expect(dayKeyFromIsoLocal(savedFee.date)).toBe('2026-05-14');
    expect(savedFee.date).toBe(savedTransfer.date);
  });

  it('saves any other drop exactly as before', () => {
    const first = transaction('first', 13, { rank: 0 });
    const second = transaction('second', 13, { rank: 1 });
    const third = transaction('third', 13, { rank: 2 });
    const dropped = [day(13), row(third), row(first), row(second)];

    expect(reorderUpdatesKeepingFee(dropped, 'third', feeIdOf, NOW)).toEqual(
      reorderUpdatesForDrag(dropped, 'third', NOW),
    );
  });
});
