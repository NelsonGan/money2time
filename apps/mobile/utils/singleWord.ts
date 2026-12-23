/** Thai, Chinese, Japanese and Korean, which a line or a search may break anywhere. */
export const UNSPACED_SCRIPT =
  /[\u0E00-\u0E7F\u1100-\u11FF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/;

/** One word, which would break in the middle: shrink it to fit a line instead. */
export const isSingleWord = (label: string) => !/\s/.test(label) && !UNSPACED_SCRIPT.test(label);
