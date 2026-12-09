import { I18n } from '~/lib/i18n';
import { formatCompactCurrency, formatHoursCompact } from '~/utils/formatters';

import { WEEKDAY_NAMES } from '../engine/data';
import type { Cell, ColumnFormat } from '../engine/types';

/** Money the way answers write it: no cents from 100 up (RM4,812), cents below (RM12.50). */
export function formatMoney(
  value: number,
  symbol: string,
  options: { signed?: boolean } = {},
): string {
  const abs = Math.abs(value);
  const digits = abs >= 100 ? 0 : 2;
  const text = abs.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  const sign = value < 0 ? '−' : options.signed && value > 0 ? '+' : '';
  return `${sign}${symbol}${text}`;
}

/** Short money for axis labels and tight tiles, as Insights writes it: RM4.8K. */
export function formatMoneyShort(value: number, symbol: string): string {
  return `${value < 0 ? '−' : ''}${formatCompactCurrency(Math.abs(value), symbol)}`;
}

export function formatPercent(value: number, options: { signed?: boolean } = {}): string {
  const pct = Math.round(value * 100);
  return `${options.signed && pct > 0 ? '+' : ''}${pct}%`;
}

function locale(): string {
  return I18n.locale || 'en';
}

function dateOf(dayKey: string): Date {
  const [y, m, d] = dayKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** "Nov 2026", or "Nov" when `short`. */
function formatMonthKey(monthKey: string, short = false): string {
  const date = dateOf(`${monthKey}-01`);
  return new Intl.DateTimeFormat(
    locale(),
    short ? { month: 'short' } : { month: 'short', year: 'numeric' },
  ).format(date);
}

/** "3 Nov". */
export function formatDayKey(dayKey: string, withYear = false): string {
  return new Intl.DateTimeFormat(
    locale(),
    withYear
      ? { day: 'numeric', month: 'short', year: 'numeric' }
      : { day: 'numeric', month: 'short' },
  ).format(dateOf(dayKey));
}

/**
 * A tool's date range as a legend reads it: "Nov 2026" for a calendar month,
 * "2026" for a calendar year, else "1 Nov – 8 Nov" (or one day; with the
 * years when `withYear`).
 */
export function formatRange(
  from: Cell | undefined,
  to: Cell | undefined,
  withYear = false,
): string {
  if (typeof from !== 'string' || typeof to !== 'string') return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return '';
  if (from === to) return formatDayKey(from, withYear);
  const [y, m] = to.split('-').map(Number);
  const lastOfMonth = new Date(y, m, 0).getDate();
  if (
    from.slice(0, 7) === to.slice(0, 7) &&
    from.endsWith('-01') &&
    Number(to.slice(8)) === lastOfMonth
  )
    return formatMonthKey(from.slice(0, 7));
  if (from.slice(0, 4) === to.slice(0, 4) && from.endsWith('-01-01') && to.endsWith('-12-31'))
    return from.slice(0, 4);
  return `${formatDayKey(from, withYear)} – ${formatDayKey(to, withYear)}`;
}

/**
 * A comparison's two periods as its legend and table name them: "Nov 2026"
 * and "Oct 2026", with years when both read the same ("1 Dec – 8 Dec" a
 * year apart).
 */
export function comparisonLabels(meta: Record<string, Cell>): {
  period: string;
  baseline: string;
} {
  const period = formatRange(meta.period_from, meta.period_to);
  const baseline = formatRange(meta.baseline_from, meta.baseline_to);
  if (!period || period !== baseline) return { period, baseline };
  return {
    period: formatRange(meta.period_from, meta.period_to, true),
    baseline: formatRange(meta.baseline_from, meta.baseline_to, true),
  };
}

/** A weekday (0 = Sunday) in the app's language: "Mon". */
export function formatWeekdayIndex(index: number, style: 'short' | 'narrow' = 'short'): string {
  // 2023-01-01 was a Sunday.
  return new Intl.DateTimeFormat(locale(), { weekday: style }).format(new Date(2023, 0, 1 + index));
}

/** A tool's English weekday name ("Mon" or "Monday"), in the app's language. */
function formatWeekday(label: string, style: 'short' | 'narrow' = 'short'): string {
  const index = WEEKDAY_NAMES.findIndex((name) => name === label || name.slice(0, 3) === label);
  return index < 0 ? label : formatWeekdayIndex(index, style);
}

/** A row label as the app shows it, by the column's format. */
export function formatLabel(value: Cell, format: ColumnFormat, short = false): string {
  if (value === null || value === undefined) return '';
  const text = String(value);
  switch (format) {
    case 'month':
      return /^\d{4}-\d{2}$/.test(text) ? formatMonthKey(text, short) : text;
    case 'date':
    case 'week':
      return /^\d{4}-\d{2}-\d{2}$/.test(text) ? formatDayKey(text) : text;
    case 'weekday':
      return formatWeekday(text);
    default:
      return toolLabel(text);
  }
}

/**
 * The tools write a few labels in English for the model ("Other (3)",
 * "Uncategorized"): the chart shows them in the app's language.
 */
export function toolLabel(text: string): string {
  if (text === 'Uncategorized') return I18n.t('common.uncategorized');
  const other = /^Other \((\d+)\)$/.exec(text);
  return other ? `${I18n.t('common.other')} (${other[1]})` : text;
}

/** Any cell, formatted for a table. */
export function formatCell(
  value: Cell,
  format: ColumnFormat,
  symbol: string,
  hourSettings?: { workdayDisplayEnabled?: boolean; workingHoursPerDay?: number },
): string {
  if (value === null || value === undefined || value === '') return '–';
  if (typeof value === 'boolean') return value ? '✓' : '–';
  switch (format) {
    case 'money':
      return typeof value === 'number' ? formatMoney(value, symbol) : String(value);
    case 'signed_money':
      return typeof value === 'number'
        ? formatMoney(value, symbol, { signed: true })
        : String(value);
    case 'hours':
      return typeof value === 'number' ? formatHoursCompact(value, hourSettings) : String(value);
    case 'percent':
      return typeof value === 'number' ? formatPercent(value) : String(value);
    case 'count':
      return typeof value === 'number' ? value.toLocaleString(locale()) : String(value);
    default:
      return formatLabel(value, format);
  }
}

/** A stat tile's value, by its unit. */
export function formatStat(
  value: number,
  unit: 'money' | 'hours' | 'count' | 'percent',
  symbol: string,
): string {
  switch (unit) {
    case 'money':
      return formatMoney(value, symbol);
    case 'hours':
      return formatHoursCompact(value);
    case 'percent':
      // A fraction: stat tiles are matched to the tools' fractions (see groundStat).
      return formatPercent(value);
    case 'count':
      return Math.round(value).toLocaleString(locale());
  }
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NUMBER = String.raw`\d(?:[\d,.]*\d)?`;
// Codes (RM, USD), dollars (S$, $) and signs; a lone capital is a word ("Q3").
const CURRENCY_SIGNS = String.raw`(?:[A-Z]{2,3}|[A-Z]?\$|[€£¥₹₩₱฿₫₺₪])`;

/**
 * Splits prose around its figures (money and percentages), so they can be drawn
 * apart from the words: "Home was **RM2,316**, 31%" → words and figures in order.
 */
export function splitFigures(text: string, symbol: string): { text: string; figure: boolean }[] {
  const own = symbol.trim() ? `|${escapeRegExp(symbol.trim())}` : '';
  const pattern = new RegExp(
    String.raw`[+−-]?(?:(?:${CURRENCY_SIGNS}${own})\s?${NUMBER}(?:\s?[kKM]\b)?|${NUMBER}\s?%|${NUMBER}\s?(?:${escapeRegExp(symbol.trim()) || '\\uFFFF'}))`,
    'g',
  );
  const pieces: { text: string; figure: boolean }[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    let start = match.index ?? 0;
    const end = start + match[0].length;
    // A figure starts a word: "MP4" stays a word, and in "RM10-RM20" the dash is not a sign.
    if (start > 0 && /[\p{L}\d]/u.test(text[start - 1])) {
      if (!/[+−-]/.test(match[0][0])) continue;
      start += 1;
    }
    if (start > last) pieces.push({ text: text.slice(last, start), figure: false });
    pieces.push({ text: text.slice(start, end), figure: true });
    last = end;
  }
  if (last < text.length) pieces.push({ text: text.slice(last), figure: false });
  return pieces;
}
