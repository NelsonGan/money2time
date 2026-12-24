/** A bold digit, as a share of its size; punctuation is narrower. */
const CHARACTER_WIDTH = 0.62;

/**
 * The size some text fits one line at, between two sizes. Worked out here
 * because `adjustsFontSizeToFit` can drop the last word on Android.
 */
export function fitFontSize(text: string, width: number, max: number, min: number): number {
  const size = Math.floor(width / (Math.max(text.length, 1) * CHARACTER_WIDTH));
  return Math.min(max, Math.max(min, size));
}
