import { MAJOR_CURRENCIES } from '~/constants/appDefaults';
import { latinNumbers, type NumberFormat, readAmount } from '~/utils/typedAmount';

import { extractTags } from '../lib/tags';

export interface ParsedQuickInput {
  amount: number | null;
  note: string;
}

/** What the text alone cannot tell about its amount. */
export interface QuickInputFormat extends NumberFormat {
  /** The entry's currency: some have three decimals. */
  currency?: string;
}

export function parseTaggedQuickInput(raw: string, format: QuickInputFormat = {}) {
  // A pending # opens suggestions. It must not change the note and clear
  // a category the user chose before typing the hashtag.
  const { text, tags } = extractTags(raw.replace(/(?:^|\s)#$/, ''));
  return { ...parseAmountAndNote(text, true, format), tags: tags || null };
}

export function parseQuickInput(raw: string, format: QuickInputFormat = {}): ParsedQuickInput {
  return parseAmountAndNote(raw, false, format);
}

function amountPatterns(spaces: string) {
  // Grouped digits first, else "1,200.50" would stop at "1,200". Commas also
  // group in lakhs (1,20,000). parseNumber decides what the marks mean.
  const grouped = [
    '\\d{1,3}(?:,\\d{3})+(?:[.٫]\\d{1,4})?',
    '\\d{1,2}(?:,\\d{2})+,\\d{3}(?:[.٫]\\d{1,4})?',
    '\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,4})?',
    `\\d{1,3}(?:[${spaces}'’]\\d{3})+(?:[.,٫]\\d{1,4})?`,
  ].join('|');
  const amount = `[+-]?(?:(?:${grouped})(?!\\d)|\\d{1,12}(?:[.,٫]\\d{1,4})?|٫\\d{1,4})`;
  return {
    token: new RegExp(`(?:^|\\s)(${amount})(?=\\s|$)`, 'g'),
    anywhere: new RegExp(`(${amount})`, 'g'),
    outsideHashtags: new RegExp(`(?:^|\\s)#\\S*|(${amount})`, 'g'),
  };
}
// No-break spaces only ever group. An ordinary space also separates "iPhone 15"
// from its price, so it groups only where numbers are written that way.
const NO_BREAK_SPACES = '\\u00a0\\u202f\\u2009';
const PATTERNS = amountPatterns(NO_BREAK_SPACES);
const SPACED_PATTERNS = amountPatterns(` ${NO_BREAK_SPACES}`);

/** The last number that stands alone, else the first one glued to other text. */
function findAmount(raw: string, typed: boolean, format: QuickInputFormat) {
  const text = latinNumbers(raw);
  const patterns = format.groupsWithSpaces ? SPACED_PATTERNS : PATTERNS;
  const standalone = [...text.matchAll(patterns.token)];
  // Never read an amount out of a rejected hashtag such as #trip.2026.
  // Voice entry still reads a number anywhere.
  const match =
    standalone[standalone.length - 1] ??
    [...text.matchAll(typed ? patterns.outsideHashtags : patterns.anywhere)].find(
      (candidate) => candidate[1],
    );
  if (!match) return null;
  const end = (match.index ?? 0) + match[0].length;
  const start = end - match[1].length;
  const token = raw.slice(start, end);
  // Arabic digits that go on past the match, or start with a mark, are not one
  // amount, and a part of one is never read.
  if (
    /[٠-٩۰-۹]/.test(token) &&
    (/^[.,٫'’]?\d/.test(text.slice(end)) ||
      /(?:\d[.,٫'’]?|(?:^|\s)[.,])$/.test(text.slice(0, start)))
  ) {
    return null;
  }
  return { token, start, end };
}

function parseAmountAndNote(
  raw: string,
  typed: boolean,
  format: QuickInputFormat,
): ParsedQuickInput {
  const trimmed = raw.trim();
  const found = findAmount(trimmed, typed, format);
  if (!found) return { amount: null, note: trimmed };
  return {
    amount: readAmount(found.token, format),
    note: (trimmed.slice(0, found.start) + trimmed.slice(found.end)).replace(/\s+/g, ' ').trim(),
  };
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const CURRENCY_SYMBOLS = Array.from(new Set(MAJOR_CURRENCIES.map((c) => c.symbol)));
// Letter-bearing symbols (RM, Rp, HK$, kr …) are stripped only as whole tokens
// so real words survive. Precompiled longest-first so a multi-char symbol is
// tried before any shorter symbol that overlaps it.
const ALPHA_CURRENCY_RES = CURRENCY_SYMBOLS.filter((s) => s.length >= 2 && /[a-z]/i.test(s))
  .sort((a, b) => b.length - a.length)
  .map((s) => new RegExp(`(?:^|\\s)${escapeRegex(s)}(?=\\s|$)`, 'gi'));
// Pure glyphs ($, ¥, €, ₹ …) are safe to remove anywhere, including when the
// speech engine glues them to the amount or note ("¥16", "茶¥").
const PURE_CURRENCY_SYMBOL_RE = new RegExp(
  CURRENCY_SYMBOLS.filter((s) => !/[a-z]/i.test(s))
    .map(escapeRegex)
    .join('|'),
  'g',
);

/**
 * Strip currency symbols that speech recognition prepends to a spoken amount
 * (e.g. "$30", "RM20", "¥16.90"). parseQuickInput removes the number but leaves
 * the currency glyph dangling in the note; voice entry runs the note through
 * this so notes and keyword categorization stay clean. (Reusing the global
 * regexes across calls is safe — String.replace resets lastIndex each time.)
 */
export function stripCurrencyTokens(note: string): string {
  let out = note;
  for (const re of ALPHA_CURRENCY_RES) {
    out = out.replace(re, ' ');
  }
  out = out.replace(PURE_CURRENCY_SYMBOL_RE, ' ');
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Replace just the note portion of `originalText` with `newNote`, preserving
 * the user's amount position. Returns `newNote` if no amount is present.
 */
export function replaceNoteInQuickInput(
  originalText: string,
  newNote: string,
  format: QuickInputFormat = {},
): string {
  const { text, tags } = extractTags(originalText);
  const replaced = replaceNote(text, newNote, format);
  return tags ? `${replaced} ${tags}` : replaced;
}

function replaceNote(trimmed: string, newNote: string, format: QuickInputFormat) {
  const found = findAmount(trimmed, true, format);
  // Where a space groups thousands, "Bus 42" and 150 would read as 42,150.
  // Two spaces never group.
  const gap = format.groupsWithSpaces && /\d$/.test(latinNumbers(newNote)) ? '  ' : ' ';
  // Ready for the amount that is typed next.
  if (!found) return gap === '  ' ? `${newNote}${gap}` : newNote;
  const amountToken = found.token;
  const before = trimmed.slice(0, found.start).trim();

  // amount at start: "20 he" → "20 newNote", unless a number in the note would
  // be taken for the amount
  if (before.length === 0) {
    const amountFirst = `${amountToken} ${newNote}`;
    const read = findAmount(amountFirst, true, format);
    if (read?.start === 0 && read.token === amountToken) return amountFirst;
  }
  // amount at the end or in the middle: "he 20" → "newNote 20"
  return `${newNote}${gap}${amountToken}`;
}
