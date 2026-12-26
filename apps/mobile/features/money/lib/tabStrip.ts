import { lineEms } from '~/utils/fitFontSize';

/** Where to scroll a row `width` wide so one of its items is in the middle, within its ends. */
export function centeredOffset({
  x,
  itemWidth,
  width,
  contentWidth,
}: {
  x: number;
  itemWidth: number;
  width: number;
  contentWidth: number;
}): number {
  const last = Math.max(0, contentWidth - width);
  return Math.min(last, Math.max(0, x + itemWidth / 2 - width / 2));
}

/** Rough width of a bold character of a label, in ems. */
const LABEL_EM = 0.6;
const SMALLEST_LABEL = 9;
/** Under this, a name of several words goes on two lines instead. */
const SMALLEST_ON_ONE_LINE = 11;

/**
 * How a page's name fits `width`: on one line, or on two when it has several
 * words and would be tiny. Worked out here because Android drops the last word
 * of a text that `adjustsFontSizeToFit` shrinks.
 */
export function pageLabelFit(
  label: string,
  width: number,
  largest: number,
): { fontSize: number; lines: 1 | 2 } {
  const sizeOf = (text: string) => width / Math.max(lineEms(text, LABEL_EM), 1);
  const within = (size: number) => Math.min(largest, Math.max(SMALLEST_LABEL, size));
  const words = label.split(' ');
  if (words.length === 1 || sizeOf(label) >= SMALLEST_ON_ONE_LINE) {
    return { fontSize: within(sizeOf(label)), lines: 1 };
  }
  const splits = words.slice(1).map((_, index) => {
    const end = index + 1;
    return Math.min(sizeOf(words.slice(0, end).join(' ')), sizeOf(words.slice(end).join(' ')));
  });
  return { fontSize: within(Math.max(...splits)), lines: 2 };
}
