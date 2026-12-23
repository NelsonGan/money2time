/** U+0E33 is Thai's sara am: a letter to Unicode, but its ring sits on the consonant before it. */
const MARK = /[\p{M}\u200D\u0E33]/u;
/** The Devanagari virama, which joins the letter after it to the one before. */
const JOINER = /[\u094D\u200D]$/;

/**
 * A text as the letters a reader sees, for moving them one at a time: a letter
 * keeps its accents, vowel signs and tone marks (Hindi, Thai), and a Hindi
 * conjunct stays whole.
 */
export function splitLetters(text: string): string[] {
  const letters: string[] = [];
  for (const char of text) {
    const last = letters.at(-1);
    if (last !== undefined && (MARK.test(char) || (JOINER.test(last) && !/\s/.test(char)))) {
      letters[letters.length - 1] = last + char;
    } else {
      letters.push(char);
    }
  }
  return letters;
}
