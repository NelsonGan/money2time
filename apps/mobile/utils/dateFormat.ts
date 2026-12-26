import { I18n } from '~/lib/i18n';

/** The part of `Intl.DateTimeFormat` that {@link localFormatter} answers. */
export interface LocalFormatter {
  format(date: Date): string;
  formatToParts(date: Date): Intl.DateTimeFormatPart[];
}

/** The phone's own day and time of `date`, as that day and time in UTC. */
function localTimeAsUtc(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
      date.getMinutes(),
      date.getSeconds(),
    ),
  );
}

/**
 * A formatter in the phone's time zone that is safe to keep. An
 * `Intl.DateTimeFormat` stays in the zone it was made in, so one made before a
 * flight east put a day at local midnight on the day before until the app was
 * restarted. This one formats in UTC what the date reads on the phone now.
 */
export function localFormatter(
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
): LocalFormatter {
  const utc = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  return {
    format: (date) => utc.format(localTimeAsUtc(date)),
    formatToParts: (date) => utc.formatToParts(localTimeAsUtc(date)),
  };
}

const formats = new Map<string, LocalFormatter>();
const utcFormats = new Map<string, Intl.DateTimeFormat>();

/**
 * The formatter for `options`, in the app's language unless another `locale`
 * is given, made once: building one costs far more than using it, most of all
 * on Android (about 3 ms against 0.03 ms on an emulator).
 */
export function dateFormat(
  options: Intl.DateTimeFormatOptions,
  locale: string = I18n.locale,
): LocalFormatter {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = formats.get(key);
  if (!format) {
    format = localFormatter(locale, options);
    formats.set(key, format);
  }
  return format;
}

/**
 * A calendar day in words, for a date at midnight UTC. Same text as
 * `date.toLocaleDateString(locale, { ...options, timeZone: 'UTC' })`, which
 * builds a new formatter on every call.
 */
export function utcDayLabel(
  date: Date,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  if (Number.isNaN(date.getTime())) return String(date);
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = utcFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
    utcFormats.set(key, format);
  }
  return format.format(date);
}
