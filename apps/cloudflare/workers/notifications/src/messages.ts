// A notification's words, written in each phone's language from the app's
// own strings (messages.generated.ts, copied from the app by
// `pnpm run sync:push-messages`). A sender says what to write (`PushLine`:
// a string's key and its values), never the words themselves, so one send
// reaches every phone in its language. Names and titles people chose go in
// as values, filled in once and never read as placeholders.

import { CURRENCY_SYMBOLS, PUSH_KEYS, PUSH_TEXTS, type PushKey } from './messages.generated';

export { PUSH_KEYS, type PushKey };

/** A value a line is filled with. */
export type PushValue =
  /** Text as it is: a name, a title. */
  | string
  /** A count. */
  | number
  /** Money, shown as the app shows it ("RM30.00"). */
  | { money: number; currency: string };

/** One line of a notification: one of the app's strings, filled in. */
export interface PushLine {
  key: PushKey;
  values?: Record<string, PushValue>;
}

/** The longest value put in a line, and the longest line kept. */
const MAX_VALUE = 80;
const MAX_LINE = 240;

const LOCALES = Object.keys(PUSH_TEXTS);

/** One of the app's languages for a phone's: exact, else its language, else English. */
export function pushLocale(value: unknown): string {
  if (typeof value !== 'string' || !value) return 'en';
  if (Object.hasOwn(PUSH_TEXTS, value)) return value;
  const lower = value.toLowerCase();
  // Traditional Chinese however a phone writes it (zh-TW, zh-HK, zh-Hant-TW…).
  if (/^zh[-_](hant|tw|hk|mo)/.test(lower)) return 'zh-Hant';
  const language = lower.split(/[-_]/)[0];
  if (language === 'tl') return 'fil';
  if (language === 'no' || language === 'nn') return 'nb';
  return LOCALES.find((locale) => locale.toLowerCase() === language) ?? 'en';
}

export function isPushKey(value: unknown): value is PushKey {
  return typeof value === 'string' && (PUSH_KEYS as readonly string[]).includes(value);
}

/** Money as the app writes it: the currency's symbol, grouped thousands, two decimals. */
export function formatMoney(amount: number, currency: string): string {
  const [whole, cents] = Math.abs(amount).toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${CURRENCY_SYMBOLS[currency] ?? currency}${grouped}.${cents}`;
}

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/**
 * At most `length` UTF-16 units, ending on a whole character: never half an
 * emoji, a flag, a skin tone or a joined family.
 */
export function cutText(text: string, length: number): string {
  if (text.length <= length) return text;
  let end = 0;
  for (const { index, segment } of graphemes.segment(text)) {
    if (index + segment.length > length) break;
    end = index + segment.length;
  }
  return text.slice(0, end);
}

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${cutText(clean, max - 1)}…` : clean;
}

function valueText(value: PushValue | undefined): string {
  if (typeof value === 'string') return clip(value, MAX_VALUE);
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  if (value && typeof value === 'object') {
    if (typeof value.money === 'number' && typeof value.currency === 'string') {
      return formatMoney(value.money, value.currency.slice(0, 10));
    }
  }
  return '';
}

/**
 * A line in a language. Placeholders are the app's (`{{name}}`, or i18n-js's
 * `%{name}`); one with no value is left empty rather than shown raw.
 */
export function renderLine(line: PushLine, locale: string): string {
  const texts = PUSH_TEXTS[locale] ?? PUSH_TEXTS.en;
  const template = texts[line.key] ?? PUSH_TEXTS.en[line.key] ?? '';
  const filled = template.replace(/(?:\{\{|%\{)([\w.]+)\}\}?/g, (_, name: string) =>
    valueText(line.values?.[name]),
  );
  return clip(filled, MAX_LINE);
}

/** A notification's body: its lines in a language, one under the other. */
export function renderBody(lines: readonly PushLine[], locale: string): string {
  return lines
    .map((line) => renderLine(line, locale))
    .filter(Boolean)
    .join('\n');
}
