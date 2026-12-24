import { I18n } from '~/lib/i18n';
import type { MonthlyWageSettings, WageConfig, WageType } from '~/types';
import {
  computeHourlyRates,
  formatCurrency,
  normalizeMoneyAmount,
  normalizeMonthKey,
} from '~/utils/formatters';

/** The "/hr", "/mo" or "/yr" after a pay amount. */
export const WAGE_SUFFIX_KEY: Record<WageType, string> = {
  hourly: 'settings.hourly_suffix_hourly',
  monthly: 'settings.hourly_suffix_monthly',
  yearly: 'settings.hourly_suffix_yearly',
};

/** "March 2026" for `2026-03`, or the key itself when it is not a month. */
export function formatMonthLabel(monthKey: string, locale: string): string {
  const normalizedMonth = normalizeMonthKey(monthKey);
  const [yearRaw, monthRaw] = normalizedMonth.split('-');
  const year = Number(yearRaw);
  const month = Number(monthRaw);
  if (!Number.isInteger(year) || !Number.isInteger(month)) return normalizedMonth;
  if (month < 1 || month > 12) return normalizedMonth;
  return new Date(year, month - 1, 1).toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
  });
}

/** The twelve months as `01`…`12` with the locale's month names. */
export function buildMonthOptions(locale: string): { value: string; label: string }[] {
  const formatter = new Intl.DateTimeFormat(locale, { month: 'long' });
  return Array.from({ length: 12 }, (_, index) => ({
    value: String(index + 1).padStart(2, '0'),
    label: formatter.format(new Date(2024, index, 1)),
  }));
}

/**
 * The editable part of a saved month. The amount is rounded to cents: a wage
 * read in another currency than it is kept in arrives converted
 * (9015.251158712264) and would fill the field so.
 */
export function wageConfigOf(entry: MonthlyWageSettings): WageConfig {
  return {
    wageType: entry.wageType,
    wageAmount: normalizeMoneyAmount(entry.wageAmount),
    hoursWorkedPerWeek: entry.hoursWorkedPerWeek,
    workdaysPerWeek: entry.workdaysPerWeek,
    commuteMinutesPerWorkday: entry.commuteMinutesPerWorkday,
  };
}

/** Whether a config makes an hourly value, which saving it needs. */
export function hasHourlyRate(config: WageConfig): boolean {
  return computeHourlyRates(config).trueHourlyRate > 0;
}

export function sameWageConfig(a: WageConfig, b: WageConfig): boolean {
  return (
    a.wageType === b.wageType &&
    a.wageAmount === b.wageAmount &&
    a.hoursWorkedPerWeek === b.hoursWorkedPerWeek &&
    a.workdaysPerWeek === b.workdaysPerWeek &&
    a.commuteMinutesPerWorkday === b.commuteMinutesPerWorkday
  );
}

/** The newest month's entry, which a new month starts from. */
export function latestWageEntry(history: MonthlyWageSettings[]): MonthlyWageSettings | undefined {
  return history.reduce<MonthlyWageSettings | undefined>(
    (latest, item) => (!latest || item.month > latest.month ? item : latest),
    undefined,
  );
}

/**
 * Whether new pay starts an entry for `currentMonth` rather than change the
 * one in force. An earlier month keeps its pay, which its amounts are converted at.
 */
export function startsNewMonth(
  inForce: Pick<MonthlyWageSettings, 'month'>,
  currentMonth: string,
): boolean {
  return inForce.month < currentMonth;
}

/** "RM4,800" or "RM4,812.50": the cents only when there are any. */
export function formatPay(amount: number, currencySymbol: string): string {
  return formatCurrency(amount, currencySymbol).replace(/\.00$/, '');
}

/** "37.5h", to two decimals at most. */
export function formatHours(hours: number): string {
  return `${Math.round(hours * 100) / 100}${I18n.t('common.hour_unit')}`;
}

/**
 * The whole-percent change of an hourly value from the month before it, or null
 * when there is nothing to show: no month before, or a change under half a percent.
 */
export function rateChangePercent(rate: number, previousRate: number | undefined): number | null {
  if (!previousRate || previousRate <= 0) return null;
  return Math.round(((rate - previousRate) / previousRate) * 100) || null;
}

/**
 * The wage that applies in a month: its own entry, else the closest earlier
 * one, else the oldest. The same rule dated amounts are converted by.
 * `history` is newest first.
 */
export function wageForMonth(
  history: MonthlyWageSettings[],
  monthKey: string,
): MonthlyWageSettings | null {
  return history.find((item) => item.month <= monthKey) ?? history[history.length - 1] ?? null;
}

/**
 * The same pay a week, month and year. The pay as entered stays exact and a
 * year is twelve months, so the three agree with each other and with it.
 */
export function incomeByPeriod(config: WageConfig): {
  weekly: number;
  monthly: number;
  yearly: number;
} {
  const weekly = computeHourlyRates(config).weeklyIncome;
  const yearly =
    config.wageType === 'yearly'
      ? config.wageAmount
      : config.wageType === 'monthly'
        ? config.wageAmount * 12
        : weekly * 52;
  return { weekly, monthly: yearly / 12, yearly };
}
