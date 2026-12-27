const PLAIN_LETTERS: Record<string, string> = {
  đ: 'd',
  ł: 'l',
  ø: 'o',
  ı: 'i',
  æ: 'ae',
  œ: 'oe',
  ß: 'ss',
};

/**
 * Text as a search compares it: lower case, words apart, and without the
 * accents of Latin, Greek and Cyrillic letters, so "mexico" finds "México".
 */
export const foldText = (text: string) =>
  text
    .normalize('NFD')
    // Not every mark: in Thai or Hindi they are vowels, and tell words apart.
    .replace(/[\u0300-\u036F]/g, '')
    .toLowerCase()
    // Letters of their own, which do not come apart into a base and an accent.
    .replace(/[đłøıæœß]/g, (letter) => PLAIN_LETTERS[letter])
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
    .trim();
