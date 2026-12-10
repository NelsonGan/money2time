import { dateKeepingTimeOfDay, dayKeyFromIsoLocal } from '~/utils/formatters';

describe('keeping a transaction’s time when its day is picked', () => {
  const evening = '2026-05-13T21:15:30.250';

  it('leaves the stored value untouched when the day does not change', () => {
    expect(dateKeepingTimeOfDay('2026-05-13', evening)).toBe(evening);
    expect(dateKeepingTimeOfDay('2026-05-13', '2026-05-13')).toBe('2026-05-13');
  });

  it('moves the same clock time onto a new day', () => {
    const moved = dateKeepingTimeOfDay('2026-05-20', evening);
    expect(moved).toBe('2026-05-20T21:15:30.250');
    expect(dayKeyFromIsoLocal(moved)).toBe('2026-05-20');
  });

  it('reads an older instant on the local clock before moving it', () => {
    const legacy = new Date(2026, 4, 13, 21, 15, 30, 250).toISOString();
    expect(dateKeepingTimeOfDay('2026-05-13', legacy)).toBe(evening);
    expect(dateKeepingTimeOfDay('2026-05-20', legacy)).toBe('2026-05-20T21:15:30.250');
    // An older local midnight was a day picked without a time.
    expect(dateKeepingTimeOfDay('2026-05-20', new Date(2026, 4, 13).toISOString())).toBe(
      '2026-05-20',
    );
  });

  it('keeps a date-only row date-only', () => {
    expect(dateKeepingTimeOfDay('2026-05-20', '2026-05-13')).toBe('2026-05-20');
  });

  it('takes a full date and time as given', () => {
    expect(dateKeepingTimeOfDay('2026-05-20T09:00:00.000', evening)).toBe(
      '2026-05-20T09:00:00.000',
    );
    expect(dateKeepingTimeOfDay(new Date(2026, 4, 20, 9).toISOString(), evening)).toBe(
      '2026-05-20T09:00:00.000',
    );
  });
});
