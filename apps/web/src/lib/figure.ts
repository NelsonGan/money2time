/**
 * Roughly how many ems wide a price, a length of time or a word sets in the
 * site's largest type, erring a little wide: "$62.40" is about three, "62,40 US$"
 * nearer five. A figure can then be set as large as its space allows in every
 * language without measuring it first.
 */
export function figureEms(text: string): number {
  let width = 0;
  for (const char of text) {
    if (/\p{Mn}/u.test(char)) continue; // Sits on the letter before it.
    if (/[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(char))
      width += 1;
    else if (/[MWmwм₩]/.test(char)) width += 0.88;
    else if (/[.,'’\s]/u.test(char)) width += 0.19;
    else if (/[1ijl]/.test(char)) width += 0.3;
    else width += /[0₱\p{Lu}]/u.test(char) ? 0.68 : 0.6;
  }
  return Math.round(width * 100) / 100;
}
