/**
 * @jest-environment ./__tests__/environments/timeZoneEnvironment.js
 */
import { instalmentScheduleDates } from '~/features/instalments/lib/instalmentPlan';
import { financialMonthKeyForIso } from '~/utils/financialMonth';
import {
  dateForNewTransaction,
  dateKeepingTimeOfDay,
  dayKeyFromIsoLocal,
  monthKeyFromIsoLocal,
  timeFromDateLocal,
  toRange,
} from '~/utils/formatters';
import { resetLocalDays } from '~/utils/localDate';
import { isAfterRecurringEndDate, nextRunAfter, runDayKeyOf } from '~/utils/recurringRules';
import {
  dateOfStoredDate,
  isZonedDate,
  storedDayRange,
  toStoredDate,
} from '~/utils/transactionDate';

// Edge cases of the stored date form (utils/transactionDate.ts) and the code
// that reads it, in the zones where they bite: half-hour and 45-minute
// offsets, both sides of the date line, and daylight saving that starts at
// midnight (that day has no 00:00).

/** Set by the time zone environment named at the top of this file. */
declare const setTimeZone: (zone: string | undefined) => void;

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

const EVERYWHERE = [
  'Asia/Kuala_Lumpur',
  'Asia/Kolkata',
  'Asia/Kathmandu',
  'Pacific/Kiritimati',
  'Pacific/Pago_Pago',
  'America/New_York',
  'America/Santiago',
  'Europe/London',
];

/** 6 September 2026: Chile's clocks jump from 00:00 to 01:00. */
const NO_MIDNIGHT = { zone: 'America/Santiago', day: '2026-09-06' };

describe('reading the forms', () => {
  it('recognises every instant form, and nothing else, as an instant', () => {
    [
      '2026-11-30T16:00:00.000Z',
      '2026-11-30T16:00:00z',
      '2026-12-01T00:00:00+08:00',
      '2026-12-01T05:30:00+0530',
      '2026-11-30T20:30:00-03:30',
    ].forEach((text) => expect([text, isZonedDate(text)]).toEqual([text, true]));
    [
      '2026-12-01',
      '2026-12-01T10:00',
      '2026-12-01T10:00:00',
      '2026-12-01T10:00:00.000',
      '2026-12-01 10:00:00',
      '',
    ].forEach((text) => expect([text, isZonedDate(text)]).toEqual([text, false]));
  });

  it('stores every form the same way, trimming what it does not keep', () => {
    inZone('Asia/Kuala_Lumpur', () => {
      expect(toStoredDate('2026-12-01T05:30:00+05:30')).toBe('2026-12-01T08:00:00.000');
      expect(toStoredDate('2026-12-01T09:05:07.123456')).toBe('2026-12-01T09:05:07.123');
      expect(toStoredDate('2026-12-01T09:05')).toBe('2026-12-01T09:05:00.000');
      expect(toStoredDate('2026-12-01 09:05:07')).toBe('2026-12-01T09:05:07.000');
      expect(toStoredDate('2028-02-29')).toBe('2028-02-29');
      // Not dates: kept as they are, never thrown on.
      expect(toStoredDate('garbageZ')).toBe('garbageZ');
      expect(toStoredDate('')).toBe('');
    });
  });

  it('reads an instant in the phone’s zone, with its half and quarter hours', () => {
    const instant = '2026-11-30T18:15:00.000Z';
    expect(inZone('Asia/Kathmandu', () => toStoredDate(instant))).toBe('2026-12-01');
    expect(inZone('Asia/Kolkata', () => toStoredDate(instant))).toBe('2026-11-30T23:45:00.000');
  });

  it.each(EVERYWHERE)('keeps every day, month and time where it is, in %s', (zone) => {
    inZone(zone, () => {
      expect(dayKeyFromIsoLocal('2026-12-31T23:59:59.999')).toBe('2026-12-31');
      expect(dayKeyFromIsoLocal('2027-01-01')).toBe('2027-01-01');
      expect(monthKeyFromIsoLocal('2026-12-31T23:59:59.999')).toBe('2026-12');
      // A month starting on the 25th is named for the month it starts in.
      expect(financialMonthKeyForIso('2026-12-24T22:00:00.000', 25)).toBe('2026-11');
      expect(financialMonthKeyForIso('2026-12-25', 25)).toBe('2026-12');
      const date = dateOfStoredDate('2026-12-31T23:59:59.999');
      expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([
        2026, 11, 31, 23,
      ]);
      // A bare day sorts at the start of its day, before anything timed on it.
      expect(timeFromDateLocal('2026-12-31')).toBeLessThan(
        timeFromDateLocal('2026-12-31T00:00:01.000'),
      );
    });
  });

  it('reads a day with no midnight as that day', () => {
    inZone(NO_MIDNIGHT.zone, () => {
      const date = dateOfStoredDate(NO_MIDNIGHT.day);
      expect([date.getDate(), date.getHours()]).toEqual([6, 1]);
      expect(dayKeyFromIsoLocal(NO_MIDNIGHT.day)).toBe(NO_MIDNIGHT.day);
    });
  });
});

describe('date range filters', () => {
  it.each(EVERYWHERE)('cover whole days, in %s', (zone) => {
    inZone(zone, () => {
      const range = storedDayRange(toRange(new Date(2026, 11, 1), new Date(2026, 11, 31)));
      expect(range).toEqual({ start: '2026-12-01', end: '2026-12-31T23:59:59.999' });
    });
  });

  it('starts on the day itself where that day has no midnight', () => {
    inZone(NO_MIDNIGHT.zone, () => {
      const day = new Date(2026, 8, 6);
      const range = storedDayRange(toRange(day, day));
      expect(range.start).toBe(NO_MIDNIGHT.day);
      expect(NO_MIDNIGHT.day >= range.start).toBe(true);
    });
  });
});

describe('a new entry’s date', () => {
  it.each(EVERYWHERE)(
    'is now for today and the day otherwise, at the day’s edges, in %s',
    (zone) => {
      inZone(zone, () => {
        const lastMoment = new Date(2026, 11, 31, 23, 59, 59, 999);
        expect(dateForNewTransaction('2026-12-31', lastMoment)).toBe('2026-12-31T23:59:59.999');
        expect(dateForNewTransaction('2027-01-01', lastMoment)).toBe('2027-01-01');
        const firstMoment = new Date(2027, 0, 1, 0, 0, 0, 1);
        expect(dateForNewTransaction('2027-01-01', firstMoment)).toBe('2027-01-01T00:00:00.001');
        // An older caller's local midnight instant is the same picked day.
        expect(dateForNewTransaction(new Date(2027, 0, 1).toISOString(), firstMoment)).toBe(
          '2027-01-01T00:00:00.001',
        );
      });
    },
  );

  it('keeps a captured time, also when it arrives as an instant', () => {
    inZone('Asia/Kuala_Lumpur', () => {
      const now = new Date(2026, 11, 10, 12);
      expect(dateForNewTransaction('2026-12-10T08:15:00.000', now)).toBe('2026-12-10T08:15:00.000');
      expect(dateForNewTransaction('2026-12-10T00:15:00.000Z', now)).toBe(
        '2026-12-10T08:15:00.000',
      );
    });
  });
});

describe('moving an entry to another day', () => {
  it('keeps the time an older instant showed, read where the phone is', () => {
    inZone('Asia/Kuala_Lumpur', () => {
      expect(dateKeepingTimeOfDay('2026-12-03', '2026-12-01T15:42:10.531Z')).toBe(
        '2026-12-03T23:42:10.531',
      );
      // Same day: the row is rewritten in the stored form, its time unchanged.
      expect(dateKeepingTimeOfDay('2026-12-01', '2026-12-01T15:42:10.531Z')).toBe(
        '2026-12-01T23:42:10.531',
      );
      expect(dateKeepingTimeOfDay('2026-12-03', '2026-11-30T16:00:00.000Z')).toBe('2026-12-03');
    });
  });

  it('keeps an evening time across the day that has no midnight', () => {
    inZone(NO_MIDNIGHT.zone, () => {
      expect(dateKeepingTimeOfDay(NO_MIDNIGHT.day, '2026-09-05T23:30:00.000')).toBe(
        '2026-09-06T23:30:00.000',
      );
    });
  });
});

describe('recurring runs', () => {
  it.each(EVERYWHERE)('step on the calendar, month ends and leap days included, in %s', (zone) => {
    inZone(zone, () => {
      expect(nextRunAfter('2026-01-31', 'monthly', 1, 31)).toBe('2026-02-28');
      expect(nextRunAfter('2026-02-28', 'monthly', 1, 31)).toBe('2026-03-31');
      expect(nextRunAfter('2028-02-29', 'yearly', 1, 29)).toBe('2029-02-28');
      expect(nextRunAfter('2026-12-31', 'daily', 1, null)).toBe('2027-01-01');
      expect(nextRunAfter('2026-09-05', 'daily', 1, null)).toBe('2026-09-06');
      expect(nextRunAfter('2026-03-07', 'weekly', 1, null)).toBe('2026-03-14');
      expect(nextRunAfter('2026-10-31', 'weekly', 1, null)).toBe('2026-11-07');
    });
  });

  it('end on their end day, inclusive, in either form', () => {
    expect(isAfterRecurringEndDate('2026-12-31', '2026-12-31')).toBe(false);
    expect(isAfterRecurringEndDate('2027-01-01', '2026-12-31')).toBe(true);
    // An end older versions stored, after migration 105: the day's last moment.
    expect(isAfterRecurringEndDate('2026-12-31', '2026-12-31T23:59:59.999')).toBe(false);
    expect(isAfterRecurringEndDate('2027-01-01', '2026-12-31T23:59:59.999')).toBe(true);
  });

  it('read a day key an older version stepped in UTC as that day, west of UTC too', () => {
    inZone('America/New_York', () => {
      expect(runDayKeyOf('2026-12-01T00:00:00.000Z')).toBe('2026-12-01');
      // Local midnight an hour off (stepped across daylight saving).
      expect(runDayKeyOf('2026-11-02T04:00:00.000Z')).toBe('2026-11-02');
    });
  });
});

describe('instalment schedules', () => {
  it.each(EVERYWHERE)('fall on the picked day of each month, in %s', (zone) => {
    inZone(zone, () => {
      expect(instalmentScheduleDates('2026-01-31', 'monthly', 1, 4)).toEqual([
        '2026-01-31',
        '2026-02-28',
        '2026-03-31',
        '2026-04-30',
      ]);
      expect(instalmentScheduleDates('2026-08-30', 'weekly', 1, 2)).toEqual([
        '2026-08-30',
        '2026-09-06',
      ]);
    });
  });

  it('start on the day an older instant showed, and refuse a non-date', () => {
    inZone('Asia/Kuala_Lumpur', () => {
      expect(instalmentScheduleDates('2026-11-30T16:00:00.000Z', 'monthly', 1, 2)).toEqual([
        '2026-12-01',
        '2027-01-01',
      ]);
      expect(instalmentScheduleDates('soon', 'monthly', 1, 2)).toEqual([]);
    });
  });
});
