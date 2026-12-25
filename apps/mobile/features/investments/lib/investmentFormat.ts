import { I18n } from '~/lib/i18n';
import { INVESTMENT_KINDS, type InvestmentHolding, type InvestmentKind } from '~/types';
import { currencySymbolForCode } from '~/utils/currency';
import {
  dayKeyFromDateLocal,
  formatRelativeDate,
  formatShortDate,
  formatTimeOfDay,
} from '~/utils/formatters';
import { parseTypedAmount, parseTypedDecimal } from '~/utils/typedAmount';

import type { InterestSchedule } from './interest';

const QUANTITY = new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 });

const numberFormats = new Map<string, Intl.NumberFormat>();

/** Made once, on first use: building one costs over 100 times using it on Android. */
function numberFormat(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = JSON.stringify(options);
  let format = numberFormats.get(key);
  if (!format) {
    format = new Intl.NumberFormat('en-US', options);
    numberFormats.set(key, format);
  }
  return format;
}

/**
 * A unit's price. Money reads to the cent, but a coin worth a fraction of one
 * needs the digits that tell it from zero. Never shown as hours: it is what
 * the market asks, not what the user has.
 */
export function formatUnitPrice(price: number, currency: string): string {
  const number = numberFormat(
    price > 0 && price < 1
      ? { maximumSignificantDigits: 4 }
      : { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  ).format(price);
  return `${currencySymbolForCode(currency)}${number}`;
}

/** Units with what they are counted in, where that is a sign everyone reads: `15 g`, `0.02 BTC`, `25`. */
export function formatQuantity(
  quantity: number,
  holding: Pick<InvestmentHolding, 'unit' | 'symbol'>,
): string {
  const number = QUANTITY.format(quantity);
  if (holding.unit === 'gram') return `${number} g`;
  if (holding.unit === 'ounce') return `${number} oz`;
  if (holding.unit === 'coin' && holding.symbol) return `${number} ${holding.symbol}`;
  return number;
}

/** `+18.2%`; past a thousand the decimals say nothing. */
export function formatGainRatio(ratio: number): string {
  const percent = ratio * 100;
  const sign = percent > 0 ? '+' : percent < 0 ? '-' : '';
  const size = Math.abs(percent);
  return `${sign}${size >= 1000 ? QUANTITY.format(Math.round(size)) : size.toFixed(1)}%`;
}

/** A yearly rate as banks print it: `3.55%`. */
export function formatRate(rate: number): string {
  return `${numberFormat({ maximumFractionDigits: 3 }).format(rate)}%`;
}

/** How often interest is paid. */
export function scheduleLabel(every: InterestSchedule): string {
  return String(
    I18n.t(
      every === 'maturity' ? 'investments.interest.at_maturity' : `transactions.editor.${every}`,
    ),
  );
}

/** `+RM658.50 · 23.3%`: the amount carries the sign for both. */
export function formatGain(amount: string, ratio: number | null): string {
  return ratio === null ? amount : `${amount} · ${formatGainRatio(ratio).replace(/^[+-]/, '')}`;
}

/** Money typed in; `saved` itself while the text it filled the field with is untouched. */
export function typedMoney(text: string, currency: string, saved?: number | null): number | null {
  return isUntouched(text, saved) ? saved : parseTypedAmount(text, currency);
}

/** A price or a number of units typed in; `saved` itself while its text is untouched. */
export function typedNumber(text: string, saved?: number | null): number | null {
  return isUntouched(text, saved) ? saved : parseTypedDecimal(text);
}

function isUntouched(text: string, saved?: number | null): saved is number {
  return saved != null && text === decimalInputValue(saved);
}

/**
 * A typed price, or for something tracked by its worth, that worth; null when
 * it is neither. A share can become worthless, so its price may be zero.
 */
export function typedPrice(
  holding: Pick<InvestmentHolding, 'unit'>,
  text: string,
  currency: string,
): number | null {
  const typed = holding.unit === 'value' ? typedMoney(text, currency) : typedNumber(text);
  return typed === null || typed < 0 || (typed === 0 && holding.unit === 'value') ? null : typed;
}

/** A day gone by: "Today", "Oct 31", or with its year when that is an earlier one. */
export function formatPastDay(day: string, locale: string): string {
  return day.slice(0, 4) === dayKeyFromDateLocal(new Date()).slice(0, 4)
    ? formatRelativeDate(day, locale)
    : formatShortDate(day, locale);
}

/** When a price is from: the time today, else the day. */
export function formatPriceTime(iso: string, locale: string): string {
  const at = new Date(iso);
  const day = dayKeyFromDateLocal(at);
  return day === dayKeyFromDateLocal(new Date())
    ? formatTimeOfDay(at.getHours(), at.getMinutes())
    : formatPastDay(day, locale);
}

/** A number back into a field, without float noise or an exponent. */
export function decimalInputValue(value: number): string {
  return value === 0
    ? '0'
    : value.toLocaleString('en-US', {
        useGrouping: false,
        maximumSignificantDigits: 12,
      });
}

/** Calm, distinct fills for the allocation bar; the same kind keeps its colour everywhere. */
export const ALLOCATION_COLORS: Record<InvestmentKind | 'cash', string> = {
  stock: '#7FB69E',
  etf: '#8FB3DB',
  crypto: '#A99BDB',
  metal: '#E3BE6E',
  savings: '#86C99B',
  fund: '#E39A7B',
  retirement: '#7FC1C4',
  bond: '#B7A58E',
  property: '#D58FA6',
  other: '#9FA6B2',
  cash: '#C9CDC4',
};

/** What an account splits into: every kind, and cash last. */
export const ALLOCATION_KINDS = [...INVESTMENT_KINDS, 'cash'] as const;

export function allocationLabel(kind: InvestmentKind | 'cash'): string {
  return String(I18n.t(kind === 'cash' ? 'investments.cash' : `investments.kind.${kind}`));
}
