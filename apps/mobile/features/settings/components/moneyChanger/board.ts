// The arithmetic of the Multi currency page: what a note is worth in round
// figures, how a rate is quoted, and what the flaps of the board show. Pure, so
// it is tested without a screen.

import type { RateTable } from '~/types';
import { resolveRate } from '~/utils/currency';
import { formatCompactNumber } from '~/utils/formatters';

/** About what the note in a wallet is worth, in US dollars. */
const HANDY_DOLLARS = 50;
/** Money at least this many to the dollar is written without cents. */
const NO_CENTS_PER_DOLLAR = 100;
/** A quote is for so many units that it comes to at least half of one. */
const QUOTE_UNITS = [1, 100, 1_000, 10_000, 100_000, 1_000_000];
const QUOTE_LEAST = 0.5;
/** More digits than this would not fit a row. */
const MAX_DIGITS = 9;

const powerOfTen = (value: number) => 10 ** Math.round(Math.log10(value));

/** "1234567.5" to "1,234,567.50", as amounts are written everywhere in the app. */
function grouped(value: number, decimals: number): string {
  const [whole, cents] = value.toFixed(decimals).split('.');
  const thousands = whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return cents ? `${thousands}.${cents}` : thousands;
}

/** A round figure worth a banknote: RM100, ¥10,000 or Rp1,000,000. */
export function handyAmount(code: string, table: RateTable): number {
  const perDollar = resolveRate('USD', code, table);
  if (perDollar === null || !(perDollar > 0)) return 100;
  return Math.max(10, powerOfTen(HANDY_DOLLARS * perDollar));
}

/** The amounts on the keys, each ten times the last, with `handy` among them. */
export function keyAmounts(handy: number): number[] {
  const first = Math.max(1, handy / 100);
  return [first, first * 10, first * 100, first * 1000];
}

/** "1,000", and "100K" once the zeros take more reading than the figure. */
export function keyLabel(amount: number): string {
  return amount < 10_000 ? grouped(amount, 0) : formatCompactNumber(amount);
}

/** `unit` of a currency is `figure` of the main one, the way a money changer writes it. */
export interface Quote {
  unit: number;
  figure: number;
}

/** From a stored rate, which is the other way round: how much one of the main currency buys. */
export function quoteOf(rate: number | null | undefined): Quote | null {
  if (!rate || !Number.isFinite(rate) || rate <= 0) return null;
  const unit = QUOTE_UNITS.find((units) => units / rate >= QUOTE_LEAST) ?? QUOTE_UNITS.at(-1)!;
  return { unit, figure: unit / rate };
}

/** The rate to store for a quote. */
export function rateOfQuote({ unit, figure }: Quote): number {
  return unit / figure;
}

/** "100 JPY = RM2.59". More units than 10,000 are written short, or a row cuts off the figure. */
export function quoteText({ unit, figure }: Quote, code: string, mainSymbol: string): string {
  const units = unit > 10_000 ? formatCompactNumber(unit) : grouped(unit, 0);
  const decimals = figure >= 1000 ? 0 : figure >= 1 ? 2 : 4;
  return `${units} ${code} = ${mainSymbol}${grouped(figure, decimals)}`;
}

function decimalsOf(value: number, hasCents: boolean): number {
  // Next to nothing still shows what it is, not 0.00.
  if (value > 0 && value < 0.1) return Math.min(MAX_DIGITS - 1, Math.ceil(-Math.log10(value)) + 2);
  return hasCents || value < 100 ? 2 : 0;
}

/** An amount as the flaps show it, without its symbol. */
export function boardFigure(value: number, code: string, table: RateTable): string {
  if (!Number.isFinite(value) || value < 0) return '0';
  const perDollar = resolveRate('USD', code, table);
  const hasCents = perDollar === null || perDollar < NO_CENTS_PER_DOLLAR;
  const whole = Math.floor(value).toString().length;
  if (whole > MAX_DIGITS) return formatCompactNumber(value);
  const decimals = value === 0 ? (hasCents ? 2 : 0) : decimalsOf(value, hasCents);
  return grouped(value, whole + decimals > MAX_DIGITS ? 0 : decimals);
}

/** An amount as it is written on a note: round ones without ".00". */
export function noteFigure(value: number): string {
  return grouped(value, Number.isInteger(value) ? 0 : 2);
}

export interface FlapCell {
  /** Counted from the right, so the cents stay the cents as the amount grows. */
  key: string;
  char: string;
  /** A comma or a point, which is printed between the flaps. */
  isMark: boolean;
}

export function flapCells(text: string): FlapCell[] {
  const chars = [...text];
  return chars.map((char, index) => {
    const isMark = char === ',' || char === '.';
    return { key: `${isMark ? 'mark' : 'flap'}-${chars.length - index}`, char, isMark };
  });
}

export interface BoardSlot {
  /** The tracked currency whose place on the board this is. */
  slot: string;
  /** The one shown there. */
  code: string;
}

/**
 * The rows of the board. The currency on the counter is not worth looking up in
 * itself, so its place is lent to the main one: only the row that was tapped
 * changes, and it changes back.
 */
export function boardSlots(
  tracked: readonly string[],
  main: string,
  onCounter: string,
): BoardSlot[] {
  return tracked.map((slot) => ({ slot, code: slot === onCounter ? main : slot }));
}
