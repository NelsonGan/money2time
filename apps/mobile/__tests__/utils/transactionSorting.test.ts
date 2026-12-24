import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import type { TransactionWithRelations } from '~/types';
import {
  compareText,
  compareTransactionsByDateAsc,
  compareTransactionsByDateDesc,
  editDropsDayOrder,
  insertTransactionsByDateDesc,
  isDaySlot,
  isTieKey,
  mergeTransactionsByDateDesc,
  sortTransactions,
  TIE_KEY_MIN,
} from '~/utils/transactionSorting';

function makeTx(overrides: Partial<TransactionWithRelations>): TransactionWithRelations {
  return {
    id: overrides.id ?? 'tx',
    type: 'expense',
    amount: overrides.amount ?? 0,
    currency: 'USD',
    dayOrder: null,
    instalmentRuleId: null,
    instalmentNumber: null,
    createdBy: null,
    memberId: null,
    albumGroupId: null,
    albumCategory: null,
    albumCategoryName: null,
    albumCategoryIcon: null,
    latitude: null,
    longitude: null,
    placeName: null,
    placeAddress: null,
    placeId: null,
    placeCategory: null,
    reportingCurrency: 'USD',
    reportingAmount: overrides.amount ?? 0,
    fxRate: 1,
    toAmount: null,
    accountAmount: null,
    details: null,
    receiptUri: null,
    extraReceiptUris: [],
    date: overrides.date ?? '2026-05-13T00:00:00.000Z',
    accountId: null,
    fromAccountId: null,
    toAccountId: null,
    categoryId: null,
    note: null,
    recurrencePattern: 'none',
    recurrenceInterval: 1,
    recurrenceEndDate: null,
    recurrenceParentId: null,
    sentiment: 'neutral',
    countsAsExpense: false,
    feeOfId: null,
    ...NO_REIMBURSEMENT,
    createdAt: overrides.createdAt ?? '2026-05-13T00:00:00.000Z',
    updatedAt: overrides.updatedAt ?? overrides.createdAt ?? '2026-05-13T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

describe('compareTransactionsByDateDesc', () => {
  it('orders later dates first', () => {
    const a = makeTx({ id: 'a', date: '2026-05-13T00:00:00.000Z' });
    const b = makeTx({ id: 'b', date: '2026-05-14T00:00:00.000Z' });
    expect(compareTransactionsByDateDesc(a, b)).toBeGreaterThan(0);
    expect(compareTransactionsByDateDesc(b, a)).toBeLessThan(0);
  });

  it('breaks ties by updatedAt, then createdAt, then id', () => {
    const a = makeTx({
      id: 'a',
      date: '2026-05-13T00:00:00.000Z',
      createdAt: '2026-05-13T00:00:00.000Z',
      updatedAt: '2026-05-13T00:00:00.000Z',
    });
    const b = makeTx({
      id: 'b',
      date: '2026-05-13T00:00:00.000Z',
      createdAt: '2026-05-13T00:00:00.000Z',
      updatedAt: '2026-05-13T01:00:00.000Z',
    });
    expect(compareTransactionsByDateDesc(a, b)).toBeGreaterThan(0);
  });

  it('orders different times on the same day by transaction time, even after an edit', () => {
    const morning = makeTx({
      id: 'morning',
      date: '2026-05-13T08:00:00.000Z',
      updatedAt: '2026-05-14T10:00:00.000Z',
    });
    const evening = makeTx({
      id: 'evening',
      date: '2026-05-13T18:00:00.000Z',
      updatedAt: '2026-05-13T18:00:00.000Z',
    });
    expect(sortTransactions([morning, evening], 'date_desc').map((tx) => tx.id)).toEqual([
      'evening',
      'morning',
    ]);
  });
});

describe('compareTransactionsByDateAsc', () => {
  it('orders earlier dates first', () => {
    const a = makeTx({ id: 'a', date: '2026-05-13T00:00:00.000Z' });
    const b = makeTx({ id: 'b', date: '2026-05-14T00:00:00.000Z' });
    expect(compareTransactionsByDateAsc(a, b)).toBeLessThan(0);
  });
});

describe('sortTransactions', () => {
  it('agrees with the full comparator across stored dates and exceptional neighbours', () => {
    const rows = [
      '2026-06-15',
      '2026-06-15T00:00:00.000',
      '2026-06-15T00:00:00.001',
      '2026-06-15T23:59:59.999',
      '2026-06-15T23:59:59.999Z',
      '2026-06-15T17:00:00+02:00',
      '2026-06-15T02:15',
      '2026-06-15 02:30:00.000',
      '2026-06-16',
    ].map((date, index) => makeTx({ id: String(index), date }));
    rows.push(
      makeTx({ id: 'drag', date: '2026-06-15', dayOrder: 100 }),
      makeTx({ id: 'tie', date: '2026-06-15', dayOrder: Date.UTC(2026, 5, 15) }),
      makeTx({ id: 'later', date: '2026-06-15', createdAt: '2026-06-16T14:00:00.000Z' }),
    );
    for (const a of rows) {
      for (const b of rows) {
        const expected = compareTransactionsByDateDesc(a, b) <= 0 ? [a, b] : [b, a];
        expect(sortTransactions([a, b], 'date_desc')).toEqual(expected);
        expect(sortTransactions(expected, 'date_desc')).toBe(expected);
      }
    }
  });

  it('repairs several dragged days without mutating the ledger and falls back across days', () => {
    const rows = Array.from({ length: 120 }, (_, index) => {
      const createdAt = new Date(Date.UTC(2026, 7, 15) - index * 3600000).toISOString();
      return makeTx({
        id: String(index),
        date: createdAt.slice(0, 23),
        createdAt,
        dayOrder: index % 11 === 2 ? -1 : null,
      });
    });
    const original = rows.slice();
    expect(sortTransactions(rows, 'date_desc')).toEqual(
      rows.slice().sort(compareTransactionsByDateDesc),
    );
    expect(rows).toEqual(original);
    // A day out of place after an earlier local repair needs a full sort.
    const mixed = rows.slice();
    mixed.push(...mixed.splice(25, 1));
    expect(sortTransactions(mixed, 'date_desc')).toEqual(
      mixed.slice().sort(compareTransactionsByDateDesc),
    );
  });

  const t1 = makeTx({ id: 't1', amount: 10, date: '2026-05-10T00:00:00.000Z' });
  const t2 = makeTx({ id: 't2', amount: 50, date: '2026-05-12T00:00:00.000Z' });
  const t3 = makeTx({ id: 't3', amount: 25, date: '2026-05-15T00:00:00.000Z' });

  it('returns the original array when fewer than 2 entries', () => {
    expect(sortTransactions([], 'date_desc')).toEqual([]);
    const single = [t1];
    expect(sortTransactions(single, 'date_desc')).toBe(single);
  });

  it('sorts by date descending', () => {
    const result = sortTransactions([t1, t2, t3], 'date_desc');
    expect(result.map((t) => t.id)).toEqual(['t3', 't2', 't1']);
  });

  it('sorts by date ascending', () => {
    const result = sortTransactions([t3, t1, t2], 'date_asc');
    expect(result.map((t) => t.id)).toEqual(['t1', 't2', 't3']);
  });

  it('sorts by amount descending', () => {
    const result = sortTransactions([t1, t2, t3], 'amount_desc');
    expect(result.map((t) => t.id)).toEqual(['t2', 't3', 't1']);
  });

  it('sorts by amount ascending', () => {
    const result = sortTransactions([t3, t2, t1], 'amount_asc');
    expect(result.map((t) => t.id)).toEqual(['t1', 't3', 't2']);
  });

  it('returns the input untouched when already sorted', () => {
    const presorted = [t3, t2, t1];
    expect(sortTransactions(presorted, 'date_desc')).toBe(presorted);
  });

  describe('order within a day', () => {
    const midnight = '2026-05-13T00:00:00.000Z';

    it('orders rows nobody dragged by when they were created', () => {
      const older = makeTx({ id: 'older', date: midnight, createdAt: '2026-05-13T08:00:00.000Z' });
      const newer = makeTx({ id: 'newer', date: midnight, createdAt: '2026-05-13T09:00:00.000Z' });
      expect(sortTransactions([older, newer], 'date_desc').map((t) => t.id)).toEqual([
        'newer',
        'older',
      ]);
    });

    it('does not move a row when it is edited', () => {
      const older = makeTx({ id: 'older', date: midnight, createdAt: '2026-05-13T08:00:00.000Z' });
      const newer = makeTx({ id: 'newer', date: midnight, createdAt: '2026-05-13T09:00:00.000Z' });
      // Editing the older row (or renaming its category) only moves updatedAt.
      const edited = { ...older, updatedAt: '2026-05-13T12:00:00.000Z' };
      expect(sortTransactions([edited, newer], 'date_desc').map((t) => t.id)).toEqual([
        'newer',
        'older',
      ]);
    });

    it('places a dragged row by its key against the others’ creation times', () => {
      const top = makeTx({ id: 'top', date: midnight, createdAt: '2026-05-13T09:00:00.000Z' });
      const bottom = makeTx({
        id: 'bottom',
        date: midnight,
        createdAt: '2026-05-13T07:00:00.000Z',
      });
      const dragged = makeTx({
        id: 'dragged',
        date: midnight,
        // Created last, yet ordered by its key, between the other two.
        createdAt: '2026-05-13T10:00:00.000Z',
        dayOrder: Date.parse('2026-05-13T08:00:00.000Z'),
      });
      expect(sortTransactions([top, dragged, bottom], 'date_desc').map((t) => t.id)).toEqual([
        'top',
        'dragged',
        'bottom',
      ]);
      expect(sortTransactions([top, dragged, bottom], 'date_asc').map((t) => t.id)).toEqual([
        'bottom',
        'dragged',
        'top',
      ]);
    });

    it('puts a record added after a drag above the dragged row', () => {
      const dragged = makeTx({
        id: 'dragged',
        date: midnight,
        dayOrder: Date.parse('2026-05-13T10:00:00.000Z'),
      });
      const added = makeTx({ id: 'added', date: midnight, createdAt: '2026-05-13T10:05:00.000Z' });
      expect(sortTransactions([dragged, added], 'date_desc').map((t) => t.id)).toEqual([
        'added',
        'dragged',
      ]);
    });

    it('still orders by time of day before the key', () => {
      const timed = makeTx({ id: 'timed', date: '2026-05-13T05:00:00.000Z' });
      const dragged = makeTx({ id: 'dragged', date: midnight, dayOrder: Number.MAX_SAFE_INTEGER });
      expect(sortTransactions([dragged, timed], 'date_desc').map((t) => t.id)).toEqual([
        'timed',
        'dragged',
      ]);
    });

    it('places a row with a slot at that slot, keeping its own time', () => {
      const evening = makeTx({ id: 'evening', date: '2026-05-13T20:00:00.000' });
      const morning = makeTx({ id: 'morning', date: '2026-05-13T08:00:00.000' });
      // 23:00, shown at 14:00: between the two, yet its date says 23:00.
      const late = makeTx({
        id: 'late',
        date: '2026-05-13T23:00:00.000',
        dayOrder: 14 * 3_600_000,
      });
      expect(sortTransactions([late, evening, morning], 'date_desc').map((t) => t.id)).toEqual([
        'evening',
        'late',
        'morning',
      ]);
      expect(sortTransactions([late, evening, morning], 'date_asc').map((t) => t.id)).toEqual([
        'morning',
        'late',
        'evening',
      ]);
      expect(late.date).toBe('2026-05-13T23:00:00.000');
    });

    it('puts a row with a negative slot below the rows with no time', () => {
      const plain = makeTx({ id: 'plain', date: '2026-05-13' });
      const timed = makeTx({ id: 'timed', date: '2026-05-13T21:00:00.000', dayOrder: -1 });
      expect(sortTransactions([timed, plain], 'date_desc').map((t) => t.id)).toEqual([
        'plain',
        'timed',
      ]);
    });

    it('keeps a slot to its own day', () => {
      const yesterday = makeTx({ id: 'yesterday', date: '2026-05-12T09:00:00.000', dayOrder: 1e8 });
      const today = makeTx({ id: 'today', date: '2026-05-13' });
      expect(sortTransactions([yesterday, today], 'date_desc').map((t) => t.id)).toEqual([
        'today',
        'yesterday',
      ]);
    });

    it('reads a dayOrder from TIE_KEY_MIN up as a tie key and below it as a slot', () => {
      expect(isTieKey(TIE_KEY_MIN)).toBe(true);
      expect(isDaySlot(TIE_KEY_MIN)).toBe(false);
      expect(isDaySlot(TIE_KEY_MIN - 1)).toBe(true);
      expect(isDaySlot(-5)).toBe(true);
      expect(isDaySlot(null)).toBe(false);
      expect(isTieKey(null)).toBe(false);
      expect(isDaySlot(Number.NaN)).toBe(false);
      expect(isTieKey(Number.NaN)).toBe(false);
    });

    it('orders by the slot, then the tie key, then creation, then id', () => {
      const base = { date: '2026-05-13T10:00:00.000', createdAt: '2026-05-13T10:00:00.000Z' };
      const slotted = makeTx({ ...base, id: 'slotted', dayOrder: 10 * 3_600_000 });
      const keyed = makeTx({ ...base, id: 'keyed', dayOrder: Date.parse('2026-05-12T00:00:00Z') });
      const plainB = makeTx({ ...base, id: 'b' });
      const plainA = makeTx({ ...base, id: 'a' });
      // The slot equals their time, so all four share a position; the key
      // (older than their creation) puts `keyed` last, and the rest tie down
      // to their ids.
      expect(
        sortTransactions([keyed, plainA, slotted, plainB], 'date_desc').map((t) => t.id),
      ).toEqual(['slotted', 'b', 'a', 'keyed']);
    });

    it('orders a date-only row by time, as local midnight, in every timezone', () => {
      const localMidnight = new Date(2026, 4, 13).toISOString();
      const editorRow = makeTx({
        id: 'editor',
        date: localMidnight,
        createdAt: '2026-05-13T08:00:00.000Z',
      });
      const quickRow = makeTx({
        id: 'quick',
        date: '2026-05-13',
        createdAt: '2026-05-13T09:00:00.000Z',
      });
      // Same instant, so the later-created row wins both ways round.
      expect(sortTransactions([editorRow, quickRow], 'date_desc').map((t) => t.id)).toEqual([
        'quick',
        'editor',
      ]);
      const laterEditorRow = { ...editorRow, createdAt: '2026-05-13T10:00:00.000Z' };
      expect(sortTransactions([laterEditorRow, quickRow], 'date_desc').map((t) => t.id)).toEqual([
        'editor',
        'quick',
      ]);
    });
  });
});

// A small deterministic generator, so a failure reproduces.
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

function randomIso(random: () => number) {
  // Spread over a few years, with deliberate collisions on the same instant.
  const ms = Date.UTC(2022, 0, 1) + Math.floor(random() * 40) * 86_400_000 * 30;
  const offset = Math.floor(random() * 4) * 3_600_000;
  return new Date(ms + offset).toISOString();
}

function randomUuid(random: () => number) {
  const hex = () => Math.floor(random() * 16).toString(16);
  const part = (length: number) => Array.from({ length }, hex).join('');
  return `${part(8)}-${part(4)}-4${part(3)}-a${part(3)}-${part(12)}`;
}

describe('compareText', () => {
  it('orders ISO timestamps, day keys and ids the way localeCompare did', () => {
    const random = seededRandom(7);
    const samples: string[] = [];
    for (let index = 0; index < 40; index += 1) {
      const iso = randomIso(random);
      samples.push(iso, iso.slice(0, 10), randomUuid(random));
    }
    for (const a of samples) {
      for (const b of samples) {
        // Only compare like with like, which is all the sort ever does.
        if (a.length !== b.length) continue;
        expect(Math.sign(compareText(a, b))).toBe(Math.sign(a.localeCompare(b)));
      }
    }
  });

  it('returns 0 only for identical strings', () => {
    expect(compareText('2026-05-13', '2026-05-13')).toBe(0);
    expect(compareText('2026-05-13', '2026-05-14')).toBeLessThan(0);
    expect(compareText('2026-05-14', '2026-05-13')).toBeGreaterThan(0);
  });
});

function randomTx(random: () => number, id: string): TransactionWithRelations {
  const iso = randomIso(random);
  const roll = random();
  return makeTx({
    id,
    // Some rows are quick-entry day keys, some carry a dragged order key.
    date: roll < 0.25 ? iso.slice(0, 10) : iso,
    createdAt: randomIso(random),
    dayOrder: roll > 0.85 ? Math.floor(random() * 1_000_000) : null,
  });
}

describe('insertTransactionsByDateDesc', () => {
  it('puts each row exactly where a full sort would', () => {
    const random = seededRandom(42);
    for (let round = 0; round < 40; round += 1) {
      const existing = sortTransactions(
        Array.from({ length: 30 }, (_, index) => randomTx(random, `e${round}-${index}`)),
        'date_desc',
      );
      const added = Array.from({ length: 3 }, (_, index) => randomTx(random, `n${round}-${index}`));
      const expected = sortTransactions([...existing, ...added], 'date_desc');
      expect(insertTransactionsByDateDesc(existing, added).map((tx) => tx.id)).toEqual(
        expected.map((tx) => tx.id),
      );
    }
  });

  it('leaves the list it was given untouched', () => {
    const existing = [makeTx({ id: 'a', date: '2026-05-13T00:00:00.000Z' })];
    const snapshot = [...existing];
    const next = insertTransactionsByDateDesc(existing, [
      makeTx({ id: 'b', date: '2026-05-14T00:00:00.000Z' }),
    ]);
    expect(existing).toEqual(snapshot);
    expect(next.map((tx) => tx.id)).toEqual(['b', 'a']);
  });
});

describe('mergeTransactionsByDateDesc', () => {
  it('merges two newest-first lists as a full sort would', () => {
    const random = seededRandom(7);
    for (let round = 0; round < 40; round += 1) {
      const existing = sortTransactions(
        Array.from({ length: 30 }, (_, index) => randomTx(random, `e${round}-${index}`)),
        'date_desc',
      );
      const added = sortTransactions(
        Array.from({ length: 5 }, (_, index) => randomTx(random, `n${round}-${index}`)),
        'date_desc',
      );
      const expected = sortTransactions([...existing, ...added], 'date_desc');
      expect(mergeTransactionsByDateDesc(existing, added).map((tx) => tx.id)).toEqual(
        expected.map((tx) => tx.id),
      );
    }
  });

  it('gives the same array back when there is nothing to merge', () => {
    const existing = [makeTx({ id: 'a' })];
    expect(mergeTransactionsByDateDesc(existing, [])).toBe(existing);
  });
});

describe('editDropsDayOrder', () => {
  it('drops a drag position when the edit gives the row another time', () => {
    const dragged = { date: '2026-12-11', dayOrder: 56_250_000 };
    expect(editDropsDayOrder(dragged, '2026-12-11T19:26:00.000')).toBe(true);
    const keyed = { date: '2026-12-11T18:30:00.000', dayOrder: TIE_KEY_MIN + 5 };
    expect(editDropsDayOrder(keyed, '2026-12-11T09:00:00.000')).toBe(true);
  });

  it('keeps it when the time stays, on the same day or another', () => {
    const dragged = { date: '2026-12-11T08:12:00.000', dayOrder: 66_600_001 };
    expect(editDropsDayOrder(dragged, '2026-12-11T08:12:00.000')).toBe(false);
    expect(editDropsDayOrder(dragged, '2026-12-09T08:12:00.000')).toBe(false);
    expect(editDropsDayOrder({ date: '2026-12-11', dayOrder: -1 }, '2026-12-10')).toBe(false);
  });

  it('has nothing to drop on a row that was never dragged', () => {
    expect(
      editDropsDayOrder({ date: '2026-12-11', dayOrder: null }, '2026-12-11T10:00:00.000'),
    ).toBe(false);
  });
});
