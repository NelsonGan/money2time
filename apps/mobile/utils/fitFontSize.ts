/** Roughly how wide a line is, in ems. A character of a wide script fills its square. */
export function lineEms(text: string, characterEm: number): number {
  return [...text].reduce((ems, character) => ems + (character > '\u2fff' ? 1 : characterEm), 0);
}

/** How wide a character of the heavy type is, in ems (on the wide side). */
function characterEms(character: string): number {
  // Marks sit on the letter before them (Hindi, Thai).
  if (/\p{M}/u.test(character)) return 0;
  if (/\d/.test(character)) return 0.68;
  if (/\s/.test(character)) return 0.3;
  if (/[.,'’·-]/.test(character)) return 0.36;
  if (/\p{Ll}/u.test(character)) return 0.64;
  // Capitals and currency signs; wide scripts take a full em.
  return character.charCodeAt(0) > 0x2fff ? 1 : 0.85;
}

/**
 * The largest size, up to `largest`, that keeps heavy text on one line:
 * "RM129.90" is short, "Rp 759,000.00" is not. Worked out here because
 * Android's `adjustsFontSizeToFit` can drop the end of the text.
 */
export function fitFontSize(label: string, width: number, largest: number): number {
  const ems = [...label].reduce((total, character) => total + characterEms(character), 0);
  if (width <= 0 || ems <= 0) return largest;
  return Math.min(largest, Math.floor(width / ems));
}
