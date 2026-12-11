/**
 * @jest-environment ./__tests__/environments/timeZoneEnvironment.js
 */
import {
  dateForNewTransaction,
  dateKeepingTimeOfDay,
  dayKeyFromIsoLocal,
  toRange,
} from '~/utils/formatters';
import { resetLocalDays } from '~/utils/localDate';
import {
  dateOfStoredDate,
  isDayOnlyDate,
  isZonedDate,
  localDateTimeText,
  minutesOfStoredDate,
  storedDateAtMinutes,
  storedDateAtOffset,
  storedDateHasTime,
  storedDateNow,
  timeOfDayOfStoredDate,
  toStoredDate,
  withStoredDay,
} from '~/utils/transactionDate';

/** Set by the time zone environment named at the top of this file. */
declare const setTimeZone: (zone: string | undefined) => void;

/** Runs `task` with the phone in `zone`, dropping the local days cached in the old one. */
function inZone<T>(zone: string, task: () => T): T {
  setTimeZone(zone);
  resetLocalDays();
  try {
    return task();
  } finally {
    setTimeZone(undefined);
    resetLocalDays();
  }
}

const ZONES = ['Asia/Kuala_Lumpur', 'Asia/Ho_Chi_Minh', 'America/Los_Angeles', 'Asia/Kathmandu'];

describe('the stored form', () => {
  it('tells a bare day, a local time and an older instant apart', () => {
    expect(isDayOnlyDate('2026-12-01')).toBe(true);
    expect(isDayOnlyDate('2026-12-01T09:00:00.000')).toBe(false);
    expect(isZonedDate('2026-12-01')).toBe(false);
    expect(isZonedDate('2026-12-01T09:00:00.000')).toBe(false);
    expect(isZonedDate('2026-11-30T16:00:00.000Z')).toBe(true);
    expect(isZonedDate('2026-12-01T00:00:00+08:00')).toBe(true);
    expect(isZonedDate('2026-12-01T00:00:00-0500')).toBe(true);
  });

  it('keeps a day a day and a local time as it is, collapsing an exact midnight', () => {
    expect(toStoredDate('2026-12-01')).toBe('2026-12-01');
    expect(toStoredDate('2026-12-01T09:05:07.120')).toBe('2026-12-01T09:05:07.120');
    expect(toStoredDate('2026-12-01T00:00:00.000')).toBe('2026-12-01');
    expect(toStoredDate('2026-12-01 09:05')).toBe('2026-12-01T09:05:00.000');
    expect(toStoredDate('not a date')).toBe('not a date');
  });

  it('reads an older instant as the clock it shows in the phone’s zone', () => {
    inZone('Asia/Kuala_Lumpur', () => {
      expect(toStoredDate('2026-11-30T16:00:00.000Z')).toBe('2026-12-01');
      expect(toStoredDate('2026-12-01T04:30:00.000Z')).toBe('2026-12-01T12:30:00.000');
    });
  });

  it('sorts as text in day and time order', () => {
    const dates = [
      '2026-12-02',
      '2026-12-01T23:59:00.000',
      '2026-12-01',
      '2026-12-01T08:00:00.000',
    ];
    expect([...dates].sort()).toEqual([
      '2026-12-01',
      '2026-12-01T08:00:00.000',
      '2026-12-01T23:59:00.000',
      '2026-12-02',
    ]);
  });

  it.each(ZONES)('filters a day by the range bounds the app builds, in %s', (zone) => {
    inZone(zone, () => {
      // A date-range filter: local midnight to 23:59:59.999, as instants.
      const range = toRange(new Date(2026, 11, 1), new Date(2026, 11, 1));
      const start = toStoredDate(range.start);
      const end = toStoredDate(range.end);
      expect([start, end]).toEqual(['2026-12-01', '2026-12-01T23:59:59.999']);
      const inside = (date: string) => date >= start && date <= end;
      expect(
        ['2026-12-01', '2026-12-01T00:00:01.000', '2026-12-01T23:59:00.000'].every(inside),
      ).toBe(true);
      expect(['2026-11-30', '2026-11-30T23:59:59.999', '2026-12-02'].some(inside)).toBe(false);
    });
  });

  it('writes a wall clock at a fixed offset, and a midnight as the day', () => {
    const klMidnight = Date.parse('2026-11-30T16:00:00.000Z');
    expect(storedDateAtOffset(klMidnight, 480)).toBe('2026-12-01');
    expect(storedDateAtOffset(klMidnight, 420)).toBe('2026-11-30T23:00:00.000');
    expect(storedDateAtOffset(Date.parse('2026-12-01T04:30:00.000Z'), 330)).toBe(
      '2026-12-01T10:00:00.000',
    );
  });

  it('moves a date to another day, keeping its time', () => {
    expect(withStoredDay('2026-12-01', '2026-12-05')).toBe('2026-12-05');
    expect(withStoredDay('2026-12-01T21:15:00.000', '2026-12-05')).toBe('2026-12-05T21:15:00.000');
  });
});

describe('travelling', () => {
  // Entered at home in Kuala Lumpur: a past day picked in the editor, and
  // something added on the spot at 23:30.
  const picked = '2026-12-01';
  const lateNight = '2026-12-01T23:30:00.000';

  it.each([
    'Asia/Kuala_Lumpur',
    'Asia/Ho_Chi_Minh',
    'Europe/London',
    'America/Los_Angeles',
    'Pacific/Kiritimati',
  ])('shows 1 December on 1 December in %s', (zone) => {
    inZone(zone, () => {
      expect(dayKeyFromIsoLocal(picked)).toBe('2026-12-01');
      expect(dayKeyFromIsoLocal(lateNight)).toBe('2026-12-01');
      const date = dateOfStoredDate(lateNight);
      expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([
        2026, 11, 1, 23,
      ]);
      expect(dateOfStoredDate(picked).getDate()).toBe(1);
    });
  });

  it('is what moved before: an instant reads as the day before in Hanoi', () => {
    // What 1.9.x stored for 1 December picked in Kuala Lumpur.
    const instant = '2026-11-30T16:00:00.000Z';
    expect(inZone('Asia/Kuala_Lumpur', () => dayKeyFromIsoLocal(instant))).toBe('2026-12-01');
    expect(inZone('Asia/Ho_Chi_Minh', () => dayKeyFromIsoLocal(instant))).toBe('2026-11-30');
  });

  it('writes the local clock for something added today, wherever the phone is', () => {
    inZone('Asia/Ho_Chi_Minh', () => {
      const now = new Date(2026, 11, 10, 19, 45, 12, 5);
      expect(storedDateNow(now)).toBe('2026-12-10T19:45:12.005');
      expect(localDateTimeText(now)).toBe('2026-12-10T19:45:12.005');
      expect(dateForNewTransaction('2026-12-10', now)).toBe('2026-12-10T19:45:12.005');
      expect(dateForNewTransaction('2026-12-08', now)).toBe('2026-12-08');
    });
  });

  it('keeps an entry’s clock time when it is moved to another day abroad', () => {
    inZone('Asia/Ho_Chi_Minh', () => {
      expect(dateKeepingTimeOfDay('2026-12-03', lateNight)).toBe('2026-12-03T23:30:00.000');
      expect(dateKeepingTimeOfDay('2026-12-01', lateNight)).toBe(lateNight);
    });
  });
});

describe('time of day', () => {
  it('reads a stored clock time as milliseconds since its day began', () => {
    expect(timeOfDayOfStoredDate('2026-12-01T13:30:05.250')).toBe(
      13 * 3_600_000 + 30 * 60_000 + 5_000 + 250,
    );
    expect(timeOfDayOfStoredDate('2026-12-01 07:05')).toBe(7 * 3_600_000 + 5 * 60_000);
  });

  it('reads a bare day, midnight and text that is not a date as 0', () => {
    expect(timeOfDayOfStoredDate('2026-12-01')).toBe(0);
    expect(timeOfDayOfStoredDate('2026-12-01T00:00:00.000')).toBe(0);
    expect(timeOfDayOfStoredDate('not a date')).toBe(0);
    expect(storedDateHasTime('2026-12-01')).toBe(false);
    expect(storedDateHasTime('2026-12-01T00:00:00.000')).toBe(false);
    expect(storedDateHasTime('2026-12-01T00:00:00.001')).toBe(true);
  });

  it('reads an older instant on the phone’s clock, as its day is read', () => {
    inZone('Asia/Kuala_Lumpur', () => {
      expect(timeOfDayOfStoredDate('2026-11-30T16:30:00.000Z')).toBe(30 * 60_000);
      expect(dayKeyFromIsoLocal('2026-11-30T16:30:00.000Z')).toBe('2026-12-01');
    });
  });

  it('is the same wall clock on a day daylight saving starts', () => {
    inZone('America/New_York', () => {
      expect(timeOfDayOfStoredDate('2026-03-08T04:15:00.000')).toBe(4 * 3_600_000 + 15 * 60_000);
    });
  });
});

describe('picked clock times', () => {
  it('writes a picked time on its day, and reads it back in minutes', () => {
    expect(storedDateAtMinutes('2026-12-11', 18 * 60 + 30)).toBe('2026-12-11T18:30:00.000');
    expect(minutesOfStoredDate('2026-12-11T18:30:00.000')).toBe(18 * 60 + 30);
    expect(storedDateAtMinutes('2026-12-11', 23 * 60 + 59)).toBe('2026-12-11T23:59:00.000');
  });

  it('keeps a picked 12:00 AM a time rather than a bare day', () => {
    const stored = storedDateAtMinutes('2026-12-11', 0);
    expect(storedDateHasTime(stored)).toBe(true);
    expect(minutesOfStoredDate(stored)).toBe(0);
  });

  it('has no minutes for a bare day or an exact midnight', () => {
    expect(minutesOfStoredDate('2026-12-11')).toBeNull();
    expect(minutesOfStoredDate('2026-12-11T00:00:00.000')).toBeNull();
    expect(minutesOfStoredDate('2026-12-11T08:12:45.500')).toBe(8 * 60 + 12);
  });
});
