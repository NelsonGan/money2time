const MAX_SIZE = 30;
const MIN_SIZE = 15;
/** A digit of the headline face, as a share of its size; punctuation is narrower. */
const CHARACTER_WIDTH = 0.62;

/**
 * The size a page's figure fits one line at. Worked out here because
 * `adjustsFontSizeToFit` can drop the last word on Android.
 */
export function headlineFontSize(value: string, width: number): number {
  const size = Math.floor(width / (Math.max(value.length, 1) * CHARACTER_WIDTH));
  return Math.min(MAX_SIZE, Math.max(MIN_SIZE, size));
}
