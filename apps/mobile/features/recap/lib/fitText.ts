/**
 * How wide a character of the recap's heavy text is, in ems: averages measured
 * in SF Rounded Black and Work Sans Black. Enough to pick a size and to break
 * a headline into even lines, which are then laid out as they were broken.
 */
function glyphEms(char: string): number {
  const code = char.codePointAt(0) ?? 0;
  if (char === ' ' || char === '\u00a0') return SPACE;
  if (code < 0x0370) {
    if (/[iljtfrI1.,:;!'’|()-]/.test(char)) return 0.36;
    if (/[mwMW—%]/.test(char)) return 0.94;
    return /[A-ZÀ-Þ0-9€]/.test(char) ? 0.69 : 0.61;
  }
  if (code >= 0x0400 && code <= 0x052f) {
    if (/[іїІЇ]/.test(char)) return 0.31;
    if (/[ЖШЩЮМФЫ]/.test(char)) return 1;
    if (/[жшщыюмф]/.test(char)) return 0.87;
    return char === char.toLowerCase() ? 0.63 : 0.72;
  }
  if (code >= 0x0900 && code <= 0x097f) {
    // Vowel signs beside the letter, then the ones above and below it.
    if (/[\u093e-\u0940\u0949-\u094c]/.test(char)) return 0.29;
    return /[\u0900-\u0903\u093c\u0941-\u0948\u094d]/.test(char) ? 0 : 0.66;
  }
  if (code >= 0x0e00 && code <= 0x0e7f) {
    if (/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/.test(char)) return 0;
    return /[\u0e30\u0e32\u0e33\u0e40-\u0e45]/.test(char) ? 0.48 : 0.62;
  }
  if (code >= 0xac00 && code <= 0xd7af) return 0.87;
  return code >= 0x2e80 ? 1 : 0.65;
}

/** A space between two words. */
export const SPACE = 0.26;

/** Line height for Latin, Cyrillic and East Asian letters, as a share of the size. */
export const LEADING = 1.17;

/**
 * The line height `text` needs. Text is cut off at its line, and Devanagari and
 * Thai stack signs above and below their letters.
 */
export function leadingOf(text: string): number {
  return /[\u0900-\u097f\u0e00-\u0e7f]/.test(text) ? 1.55 : LEADING;
}

export function textEms(text: string): number {
  let width = 0;
  for (const char of text) width += glyphEms(char);
  return width;
}

/** A piece of a headline that stays whole. */
export interface Word {
  text: string;
  /** Whether a space parts it from the word before. */
  spaced: boolean;
}

/**
 * The pieces a line can break between: at spaces, and at the zero-width spaces
 * that mark where a phrase ends in scripts written without any.
 */
export function wordsOf(text: string): Word[] {
  const words: Word[] = [];
  let spaced = false;
  for (const part of text.split(/([ \n]+|\u200b)/)) {
    if (part === '' || part === '\u200b') continue;
    if (/^[ \n]/.test(part)) {
      spaced = words.length > 0;
      continue;
    }
    const before = words.at(-1);
    // French puts a space before these, which must not start a line.
    if (before && /^[?!:;»]+$/.test(part)) before.text += `\u00a0${part}`;
    else words.push({ text: part, spaced });
    spaced = false;
  }
  return words;
}

function joinWords(words: readonly Word[]): string {
  return words.map(({ text, spaced }, index) => (spaced && index > 0 ? ` ${text}` : text)).join('');
}

/** The text without its marks for where a line may break. */
export function plainText(text: string): string {
  return joinWords(wordsOf(text));
}

/** `text` in lines of at most `width` at `size`, or null when a word does not fit. */
export function breakLines(text: string, size: number, width: number): Word[][] | null {
  const lines: Word[][] = [];
  let used = 0;
  for (const word of wordsOf(text)) {
    const wide = textEms(word.text) * size;
    if (wide > width) return null;
    const next = used + (word.spaced ? SPACE * size : 0) + wide;
    if (lines.length === 0 || next > width) {
      lines.push([word]);
      used = wide;
    } else {
      lines[lines.length - 1].push(word);
      used = next;
    }
  }
  return lines;
}

/** How many lines `text` takes at `size`, or Infinity when a word does not fit. */
function countLines(text: string, size: number, width: number): number {
  return breakLines(text, size, width)?.length ?? Infinity;
}

/** The largest size from `max` down to `min` at which `text` fits in `lines` lines. */
export function fitTextSize(
  text: string,
  width: number,
  { max, min, lines }: { max: number; min: number; lines: number },
): number {
  for (let size = max; size > min; size -= 1) {
    if (countLines(text, size, width) <= lines) return size;
  }
  return min;
}

/**
 * The narrowest width that keeps `text` on as many lines as it takes at
 * `width`, so a two-line headline breaks into even halves instead of leaving
 * one word behind.
 */
function balancedWidth(text: string, size: number, width: number): number {
  const lines = countLines(text, size, width);
  if (lines < 2 || !Number.isFinite(lines)) return width;
  let low = width / lines;
  let high = width;
  while (high - low > 2) {
    const middle = (low + high) / 2;
    if (countLines(text, size, middle) <= lines) high = middle;
    else low = middle;
  }
  return high;
}

interface HeadlineLayout {
  size: number;
  /** The words of each line, or null when one is too long for any. */
  rows: Word[][] | null;
}

/** A headline in even lines: `lines` of them, or one more before the text gets small. */
export function layOutHeadline(
  text: string,
  width: number,
  { max, lines }: { max: number; lines: number },
): HeadlineLayout {
  // One more line reads better than shrinking a long translation to small print.
  const atLines = fitTextSize(text, width, { max, min: max * 0.72, lines });
  const fits = countLines(text, atLines, width) <= lines;
  const size = fits ? atLines : fitTextSize(text, width, { max, min: 20, lines: lines + 1 });
  return { size, rows: breakLines(text, size, balancedWidth(text, size, width)) };
}

/** The widths are averages: some slack keeps the end of a line from being cut off. */
const SLACK = 1.07;

/** `size`, or what it has to come down to for `text` to fit `lines` lines of `width`. */
export function sizeToFit(text: string, size: number, width: number, lines = 1): number {
  for (let scale = 1; scale > 0.5; scale -= 0.03) {
    if (countLines(text, size * scale, width / SLACK) <= lines) return size * scale;
  }
  return size * 0.5;
}

/** Running text broken into even lines, where it takes more than one but not over `lines`. */
export function breakEvenly(text: string, size: number, width: number, lines: number): string {
  const count = countLines(text, size, width);
  if (count < 2 || count > lines) return plainText(text);
  const rows = breakLines(text, size, balancedWidth(text, size, width));
  return rows ? rows.map(joinWords).join('\n') : plainText(text);
}
