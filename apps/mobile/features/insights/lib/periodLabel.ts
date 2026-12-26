import { I18n } from '~/lib/i18n';
import { type LocalFormatter, localFormatter } from '~/utils/dateFormat';

export type InsightsPeriodPreset = 'week' | 'month' | 'year' | 'custom' | 'lifetime';

const MONTH_YEAR_FORMATTERS = new Map<string, LocalFormatter>();
const YEAR_FORMATTERS = new Map<string, LocalFormatter>();
const MONTH_DAY_FORMATTERS = new Map<string, LocalFormatter>();

function cachedFormatter(
  cache: Map<string, LocalFormatter>,
  locale: string,
  options: Intl.DateTimeFormatOptions,
) {
  let formatter = cache.get(locale);
  if (!formatter) {
    try {
      formatter = localFormatter(locale, options);
    } catch {
      // A malformed locale tag (from an old backup, say) throws: use the default.
      formatter = localFormatter(undefined, options);
    }
    cache.set(locale, formatter);
  }
  return formatter;
}

/**
 * The period an Insights page shows, as its header names it ("December 2026",
 * "Dec 7 - Dec 13"). It never throws: an empty or invalid range (a locked Pro
 * trend's page data has none) gives '', and a malformed locale falls back to
 * the default one.
 */
export function periodLabel(
  preset: InsightsPeriodPreset,
  range: { start: string; end: string },
  locale: string,
) {
  const start = new Date(range.start);
  const end = new Date(range.end);
  if (preset === 'lifetime') {
    return I18n.t('insights.period.all_time');
  }
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '';
  if (preset === 'month') {
    return cachedFormatter(MONTH_YEAR_FORMATTERS, locale, {
      month: 'long',
      year: 'numeric',
    }).format(start);
  }
  if (preset === 'year') {
    return cachedFormatter(YEAR_FORMATTERS, locale, { year: 'numeric' }).format(start);
  }
  const formatter = cachedFormatter(MONTH_DAY_FORMATTERS, locale, {
    month: 'short',
    day: 'numeric',
  });
  return `${formatter.format(start)} - ${formatter.format(end)}`;
}
