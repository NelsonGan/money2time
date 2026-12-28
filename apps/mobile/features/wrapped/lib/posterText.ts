import { DISPLAY_GLYPHS } from './displayGlyphs';

/**
 * Poster lettering is measured here instead of being left to the phone:
 * `adjustsFontSizeToFit` drops words on Android, and the tight leading of a
 * headline needs every line to be a text of its own.
 */

/** The lettering's name once `useWrappedFont` has loaded it. */
export const DISPLAY_FONT = 'SofiaSansXC-Black';

const DISPLAY_WIDTHS = new Map<string, number>();
for (const [width, letters] of DISPLAY_GLYPHS) {
  for (const letter of letters) DISPLAY_WIDTHS.set(letter, width / 100);
}

/**
 * Currency signs the font lacks (₱, ₹, ₩, ฿…). They are borrowed from the phone's
 * heaviest font at `SIGN_SCALE`, so the figure beside them keeps its lettering.
 */
const SIGN = /[\u0e3f\u20a0-\u20bf]/;
export const SIGN_SCALE = 0.9;
const isSign = (char: string) => SIGN.test(char) && !DISPLAY_WIDTHS.has(char);

let displayFontMissing = false;

/** The lettering could not be loaded: from here on all type is measured and set in the phone's font. */
export function setWithoutDisplayFont(): void {
  displayFontMissing = true;
}

/** A line in the pieces that share a font. */
export function signRuns(line: string): { text: string; sign: boolean }[] {
  const runs: { text: string; sign: boolean }[] = [];
  for (const char of line) {
    const sign = isSign(char);
    const last = runs.at(-1);
    if (last && last.sign === sign) last.text += char;
    else runs.push({ text: char, sign });
  }
  return runs;
}

/** Heights of the display face, as shares of the size. */
const DISPLAY_FACE = { display: true, line: 1.2, ascent: 0.9, cap: 0.655, leading: 0.84 };

export interface Face {
  /**
   * Whether the display font has every letter: it covers Latin and Cyrillic, not
   * Vietnamese or Asian scripts. The phone's heaviest font stands in for it.
   */
  display: boolean;
  /** Height of a line's own box. Text is cut off outside it. */
  line: number;
  /** From the top of that box down to the baseline. */
  ascent: number;
  cap: number;
  /** From one baseline to the next. */
  leading: number;
}

export function faceOf(text: string): Face {
  let display = !displayFontMissing;
  for (const char of text) {
    if (!/[\n\u200b]/.test(char) && !DISPLAY_WIDTHS.has(char) && !isSign(char)) display = false;
  }
  // A sign on its own has no lettering to keep.
  if ([...text].every(isSign)) display = false;
  // Accents need a little more room between the lines.
  if (display)
    return /[^\u0000-\u007f]/.test(text) ? { ...DISPLAY_FACE, leading: 0.92 } : DISPLAY_FACE;
  // Devanagari and Thai write above and below their letters.
  return /[\u0900-\u097f\u0e00-\u0e7f]/.test(text)
    ? { display, line: 1.6, ascent: 1.14, cap: 0.78, leading: 1.4 }
    : { display, line: 1.24, ascent: 0.96, cap: 0.76, leading: 1.12 };
}

/** Average widths in the heaviest system faces, for what the display font lacks. */
function systemEms(char: string): number {
  const code = char.codePointAt(0) ?? 0;
  if (/\s/.test(char)) return 0.26;
  if (/[\u200b\u200d\ufe0f]/.test(char)) return 0;
  if (code >= 0x1f3fb && code <= 0x1f3ff) return 0;
  if (code >= 0x1f1e6 && code <= 0x1f1ff) return 0.68;
  if (code >= 0xe0020 && code <= 0xe007f) return 0;
  // Emoji, the older ones (☕ ✈ ⭐) included.
  if (code >= 0x1f000 || (code >= 0x2600 && code <= 0x27bf) || (code >= 0x2b00 && code <= 0x2bff)) {
    return 1.32;
  }
  if (code < 0x0530)
    return /[iljtfrI1.,:;!'’|()-]/.test(char) ? 0.36 : /[mwMW%]/.test(char) ? 0.95 : 0.68;
  if (code >= 0x0900 && code <= 0x097f) {
    if (/[\u0900-\u0903\u093c\u0941-\u0948\u094d]/.test(char)) return 0;
    return /[\u093e-\u0940\u0949-\u094c]/.test(char) ? 0.3 : 0.68;
  }
  if (code >= 0x0e00 && code <= 0x0e7f) {
    return /[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/.test(char) ? 0 : 0.62;
  }
  return code >= 0x2e80 ? 1 : 0.68;
}

export function textEms(text: string, display = faceOf(text).display): number {
  let width = 0;
  let joined = false;
  for (const char of text) {
    // Families, flags and skin tones are several characters drawn as one emoji.
    if (!joined)
      width += display
        ? (DISPLAY_WIDTHS.get(char) ?? (isSign(char) ? (/[₨₩]/.test(char) ? 0.95 : 0.66) : 0))
        : systemEms(char);
    joined = char === '\u200d';
  }
  return width;
}

interface Word {
  text: string;
  spaced: boolean;
}

const CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/;
/** Marks that may not start a line. */
const CLOSING = /^[、。，．！？：；）」』!?:;.,»ー々ッャュョっゃゅょ]/;

/**
 * Pieces a line may break between: spaces, zero-width spaces (the translator's
 * mark for a phrase end in Thai or Japanese), and, where a text has neither,
 * between two Chinese or Japanese letters.
 */
function wordsOf(text: string): Word[] {
  const words: Word[] = [];
  for (const run of text.split(/\s+/).filter(Boolean)) {
    const pieces = run.includes('\u200b')
      ? run.split('\u200b').filter(Boolean)
      : CJK.test(run)
        ? [...run]
        : [run];
    pieces.forEach((piece, index) => {
      const last = words.at(-1);
      const joins =
        index > 0 &&
        last &&
        (CLOSING.test(piece) ||
          (!CJK.test(piece) && !CJK.test(last.text) && !run.includes('\u200b')));
      if (joins) last.text += piece;
      else words.push({ text: piece, spaced: index === 0 && words.length > 0 });
    });
  }
  return words;
}

/** `text` in lines no wider than `ems`, or null when a word is wider than that. */
function breakAt(words: readonly Word[], ems: number, display: boolean): string[] | null {
  const lines: string[] = [];
  let used = 0;
  const space = textEms(' ', display);
  for (const { text, spaced } of words) {
    const wide = textEms(text, display);
    if (wide > ems) return null;
    const next = used + (spaced ? space : 0) + wide;
    if (lines.length === 0 || next > ems) {
      lines.push(text);
      used = wide;
    } else {
      lines[lines.length - 1] += spaced ? ` ${text}` : text;
      used = next;
    }
  }
  return lines;
}

/**
 * Small print broken into lines of about one length, so it never leaves a word
 * alone on the last one. `ems` is the width it has, in sizes of its type.
 */
export function evenLines(text: string, ems: number): string {
  const words = wordsOf(text);
  // Semibold runs narrower than the black these widths were taken from.
  const full = breakAt(words, ems, false);
  return full ? balance(words, ems, full, false).join('\n') : text;
}

/** The narrowest measure that still sets `words` in as many lines as `lines`. */
function balance(words: readonly Word[], ems: number, lines: string[], display: boolean): string[] {
  if (lines.length < 2) return lines;
  let best = lines;
  let low = ems / lines.length;
  let high = ems;
  while (high - low > 0.05) {
    const middle = (low + high) / 2;
    const attempt = breakAt(words, middle, display);
    if (attempt && attempt.length <= lines.length) {
      best = attempt;
      high = middle;
    } else low = middle;
  }
  return best;
}

export interface PosterLayout {
  size: number;
  lines: string[];
  face: Face;
  /** From the top of the first line's capitals to the last baseline. */
  height: number;
}

/** System faces are averages, so their lines keep some slack at the end. */
const slackOf = (face: Face) => (face.display ? 1.01 : 1.08);

/**
 * The biggest lettering up to `max` that sets `text` in at most `lines` lines
 * of `width`. A single word too long even then is shrunk until it fits.
 */
export function layOutPoster(
  text: string,
  { width, max, lines = 1 }: { width: number; max: number; lines?: number },
): PosterLayout {
  const face = faceOf(text);
  const words = wordsOf(text);
  // The system faces are much wider and taller at the same size.
  let size = face.display ? max : max * 0.74;
  let broken: string[] | null = null;
  for (; size > 4; size *= 0.97) {
    broken = breakAt(words, width / slackOf(face) / size, face.display);
    if (broken && broken.length <= lines) break;
    broken = null;
  }
  // A word that long goes on one line, however small that makes it.
  const whole = words.map((w) => (w.spaced ? ` ${w.text}` : w.text)).join('');
  if (!broken && whole) {
    size = Math.min(size, width / slackOf(face) / textEms(whole, face.display));
  }
  const set = broken?.length ? broken : [whole];
  const even = balance(words, width / slackOf(face) / size, set, face.display);
  return { size, lines: even, face, height: heightOf(size, even.length, face) };
}

function heightOf(size: number, count: number, face: Face): number {
  return size * (face.cap + (count - 1) * face.leading);
}
