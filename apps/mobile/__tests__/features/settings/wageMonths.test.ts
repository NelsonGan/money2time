import {
  formatPay,
  hasHourlyRate,
  incomeByPeriod,
  latestWageEntry,
  rateChangePercent,
  sameWageConfig,
  startsNewMonth,
  wageConfigOf,
  wageForMonth,
} from '~/features/settings/lib/wageMonths';
import type { MonthlyWageSettings } from '~/types';

function entry(overrides: Partial<MonthlyWageSettings>): MonthlyWageSettings {
  return {
    id: 'wage',
    month: '2026-01',
    wageType: 'monthly',
    wageAmount: 4000,
    hoursWorkedPerWeek: 40,
    workdaysPerWeek: 5,
    commuteMinutesPerWorkday: 0,
    baseHourlyRate: 23.09,
    trueHourlyRate: 23.09,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

describe('wageMonths', () => {
  it('starts a new month from the latest one', () => {
    const history = [
      entry({ id: 'march', month: '2026-03' }),
      entry({ id: 'may', month: '2026-05' }),
      entry({ id: 'april', month: '2026-04' }),
    ];
    expect(latestWageEntry(history)?.id).toBe('may');
    expect(latestWageEntry([])).toBeUndefined();
  });

  it('reads the editable config, rounding a converted amount to cents', () => {
    expect(
      wageConfigOf(
        entry({ wageType: 'yearly', wageAmount: 9015.251158712264, commuteMinutesPerWorkday: 45 }),
      ),
    ).toEqual({
      wageType: 'yearly',
      wageAmount: 9015.25,
      hoursWorkedPerWeek: 40,
      workdaysPerWeek: 5,
      commuteMinutesPerWorkday: 45,
    });
  });

  it('keeps the pay of an earlier month when it changes now', () => {
    const march = entry({ month: '2026-03' });
    expect(startsNewMonth(march, '2026-12')).toBe(true);
    expect(startsNewMonth(march, '2026-03')).toBe(false);
    // Pay entered ahead of time is still this entry's to change.
    expect(startsNewMonth(march, '2026-02')).toBe(false);
    expect(startsNewMonth(entry({ month: '2025-12' }), '2026-01')).toBe(true);
  });

  it('writes pay without empty cents', () => {
    expect(formatPay(4800, 'RM')).toBe('RM4,800');
    expect(formatPay(4812.5, 'RM')).toBe('RM4,812.50');
    expect(formatPay(28500000, 'Rp')).toBe('Rp28,500,000');
  });

  it('needs pay and hours for an hourly value', () => {
    const config = wageConfigOf(entry({}));
    expect(hasHourlyRate(config)).toBe(true);
    expect(hasHourlyRate({ ...config, wageAmount: 0 })).toBe(false);
    expect(hasHourlyRate({ ...config, hoursWorkedPerWeek: 0 })).toBe(false);
  });

  it('tells an untouched config from an edited one', () => {
    const config = wageConfigOf(entry({ commuteMinutesPerWorkday: 30 }));
    expect(sameWageConfig(config, { ...config })).toBe(true);
    expect(sameWageConfig(config, { ...config, workdaysPerWeek: 4 })).toBe(false);
    expect(sameWageConfig(config, { ...config, wageType: 'yearly' })).toBe(false);
  });

  it('shows a change only against an earlier month, and only when it rounds to a percent', () => {
    expect(rateChangePercent(22, 20)).toBe(10);
    expect(rateChangePercent(18, 20)).toBe(-10);
    expect(rateChangePercent(21.57, 21.64)).toBeNull();
    expect(rateChangePercent(20, undefined)).toBeNull();
    expect(rateChangePercent(20, 0)).toBeNull();
  });

  it('applies the closest earlier month, never a future one while there is a past one', () => {
    const history = [
      entry({ id: 'january', month: '2027-01' }),
      entry({ id: 'august', month: '2026-08' }),
      entry({ id: 'march', month: '2026-03' }),
    ];
    expect(wageForMonth(history, '2027-01')?.id).toBe('january');
    expect(wageForMonth(history, '2026-12')?.id).toBe('august');
    expect(wageForMonth(history, '2026-01')?.id).toBe('march');
    expect(wageForMonth([], '2026-12')).toBeNull();
  });

  it('keeps the pay as entered, with a year of twelve months', () => {
    expect(incomeByPeriod(entry({ wageType: 'monthly', wageAmount: 5000 }))).toMatchObject({
      monthly: 5000,
      yearly: 60000,
    });
    expect(incomeByPeriod(entry({ wageType: 'yearly', wageAmount: 66000 }))).toMatchObject({
      monthly: 5500,
      yearly: 66000,
    });
    const hourly = incomeByPeriod(entry({ wageType: 'hourly', wageAmount: 30 }));
    expect(hourly.weekly).toBe(1200);
    expect(hourly.monthly * 12).toBeCloseTo(hourly.yearly);
  });
});
