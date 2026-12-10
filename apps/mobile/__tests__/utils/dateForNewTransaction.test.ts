import { dateForNewTransaction } from '~/utils/formatters';
import { sortTransactions } from '~/utils/transactionSorting';

describe('dateForNewTransaction', () => {
  const now = new Date(2026, 9, 30, 18, 45, 12, 34);
  const nowStored = '2026-10-30T18:45:12.034';

  it('stores the current clock time for a bare day key of today', () => {
    expect(dateForNewTransaction('2026-10-30', now)).toBe(nowStored);
  });

  it("stores the current clock time for today's local midnight, as older callers send it", () => {
    const midnight = new Date(2026, 9, 30).toISOString();
    expect(dateForNewTransaction(midnight, now)).toBe(nowStored);
  });

  it('keeps another day a day, with no made-up time', () => {
    expect(dateForNewTransaction('2026-10-29', now)).toBe('2026-10-29');
    expect(dateForNewTransaction(new Date(2026, 9, 29).toISOString(), now)).toBe('2026-10-29');
  });

  it('keeps a value that already has a time of day, as the local clock read it', () => {
    const captured = new Date(2026, 9, 30, 9, 15).toISOString();
    expect(dateForNewTransaction(captured, now)).toBe('2026-10-30T09:15:00.000');
    expect(dateForNewTransaction('2026-10-28T22:05:00.000', now)).toBe('2026-10-28T22:05:00.000');
  });

  it('puts the latest manual entry above earlier timed rows on the same day', () => {
    const adjustment = {
      id: 'a',
      amount: 1,
      date: '2026-10-30T12:00:00.000',
      createdAt: new Date(2026, 9, 30, 12, 0).toISOString(),
    };
    const manual = {
      id: 'b',
      amount: 1,
      date: dateForNewTransaction('2026-10-30', now),
      createdAt: now.toISOString(),
    };
    expect(sortTransactions([adjustment, manual], 'date_desc').map((t) => t.id)).toEqual([
      'b',
      'a',
    ]);
  });
});
