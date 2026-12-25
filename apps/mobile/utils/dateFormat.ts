import { I18n } from '~/lib/i18n';

const formats = new Map<string, Intl.DateTimeFormat>();

/**
 * The formatter for `options`, in the app's language unless another `locale`
 * is given, made once: building one costs far more than using it, most of all
 * on Android (about 3 ms against 0.03 ms on an emulator).
 */
export function dateFormat(
  options: Intl.DateTimeFormatOptions,
  locale: string = I18n.locale,
): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, options);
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
  return dateFormat({ ...options, timeZone: 'UTC' }, locale).format(date);
}
