import {
  hoursFor,
  minutesPath,
  noteLength,
  paidMinutes,
  slicePath,
  wavesPath,
  worthByPeriod,
} from '~/features/settings/lib/hourlyValue';
import type { MonthlyWageSettings } from '~/types';
import { computeHourlyRates } from '~/utils/formatters';

function wage(overrides: Partial<MonthlyWageSettings> = {}): MonthlyWageSettings {
  const config = {
    wageType: 'monthly' as const,
    wageAmount: 4800,
    hoursWorkedPerWeek: 40,
    workdaysPerWeek: 5,
    commuteMinutesPerWorkday: 40,
    ...overrides,
  };
  const { baseHourlyRate, trueHourlyRate } = computeHourlyRates(config);
  return {
    id: 'wage',
    month: '2026-12',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    deletedAt: null,
    ...config,
    baseHourlyRate,
    trueHourlyRate,
  };
}

describe('what an hour is worth', () => {
  it('is worth the true hour, and the same pay a week, a month and a year', () => {
    const worth = worthByPeriod(wage());
    expect(worth.hour).toBeCloseTo(25.58, 2);
    expect(worth.week).toBeCloseTo(1108.55, 2);
    expect(worth.month).toBe(4800);
    expect(worth.year).toBe(57600);
  });

  it('counts the hours in a period with the extra time that goes into them', () => {
    const { hour, week, year } = worthByPeriod(wage());
    expect(hoursFor(hour, hour)).toBe(1);
    expect(hoursFor(week, hour)).toBeCloseTo(43.33, 2);
    expect(Math.round(hoursFor(year, hour))).toBe(2252);
    expect(hoursFor(100, 0)).toBe(0);
  });

  it('marks the minutes of an hour that are paid', () => {
    expect(paidMinutes(wage())).toBe(55);
    expect(paidMinutes(wage({ commuteMinutesPerWorkday: 0 }))).toBe(60);
    expect(paidMinutes(wage({ commuteMinutesPerWorkday: 480 }))).toBe(30);
  });

  it('never rounds a little extra time, or a little pay, away', () => {
    expect(paidMinutes(wage({ hoursWorkedPerWeek: 168, commuteMinutesPerWorkday: 1 }))).toBe(59);
    expect(
      paidMinutes(
        wage({ hoursWorkedPerWeek: 1, workdaysPerWeek: 7, commuteMinutesPerWorkday: 1440 }),
      ),
    ).toBe(1);
  });

  it('is whole without pay or hours', () => {
    expect(paidMinutes(wage({ wageAmount: 0 }))).toBe(60);
    expect(paidMinutes(wage({ hoursWorkedPerWeek: 0 }))).toBe(60);
  });
});

describe('the notes of the months', () => {
  const frame = { width: 362, least: 260 };

  it('are longer the more they were worth', () => {
    const lengths = [25.58, 22.38, 20.64, 16.63].map((worth) => noteLength(worth, 25.58, frame));
    expect(lengths[0]).toBe(362);
    expect(lengths).toEqual([...lengths].sort((a, b) => b - a));
    expect(new Set(lengths).size).toBe(4);
  });

  it('keep room for their text, and never leave the page', () => {
    expect(noteLength(0.01, 25, frame)).toBe(260);
    expect(noteLength(10, 25, { width: 362, least: 500 })).toBe(362);
    expect(noteLength(0, 0, frame)).toBe(362);
  });
});

describe('their line-work', () => {
  const middle = { x: 21, y: 21 };

  it('marks as many minutes as it is asked for, from twelve', () => {
    const paid = minutesPath(middle, { inner: 16, outer: 19 }, 0, 55);
    expect(paid.match(/M/g)).toHaveLength(55);
    expect(paid.startsWith('M21 5L21 2M')).toBe(true);
    expect(minutesPath(middle, { inner: 16, outer: 19 }, 60, 60)).toBe('');
  });

  it('cuts the unpaid slice out of the end of the hour', () => {
    expect(slicePath({ x: 0, y: 0 }, 40, 45)).toBe('M0 0L-40 0A40 40 0 0 1 0 -40Z');
    // More than half an hour unpaid goes the long way round.
    expect(slicePath({ x: 0, y: 0 }, 40, 15)).toBe('M0 0L40 0A40 40 0 1 1 0 -40Z');
  });

  it('keeps the waves between their top and bottom', () => {
    const path = wavesPath({ width: 362, top: -10, height: 94, lines: 9, swells: 2.5 });
    expect(path.match(/M/g)).toHaveLength(9);
    const values = path.match(/-?[\d.]+/g)!.map(Number);
    const [xs, ys] = [0, 1].map((from) => values.filter((_, i) => i % 2 === from));
    expect(Math.min(...ys!)).toBeGreaterThan(-14);
    expect(Math.max(...ys!)).toBeLessThan(88);
    expect(Math.max(...xs!)).toBeLessThanOrEqual(362);
  });
});
