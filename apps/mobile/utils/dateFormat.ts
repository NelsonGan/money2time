import { I18n } from '~/lib/i18n';

const formats = new Map<string, Intl.DateTimeFormat>();

/**
 * The app language's formatter for `options`, made once: building one costs
 * far more than using it, most of all on Android.
 */
export function dateFormat(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${I18n.locale}|${JSON.stringify(options)}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(I18n.locale, options);
    formats.set(key, format);
  }
  return format;
}
