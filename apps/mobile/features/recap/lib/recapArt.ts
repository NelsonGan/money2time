import type { RecapBirdId } from './recapBird';

/**
 * The recap's clay parts (`assets/recap`). Each one has a soft shadow baked
 * into its margin, so a part drawn at `size` needs an image `ART_PAD` times
 * that, centred on the same point.
 */
export const ART_PAD = 1.2;
export const BIRD_PAD = 1.14;

export const RECAP_ART = {
  clock: require('../../../assets/recap/clock.webp') as number,
  coin: require('../../../assets/recap/coin.webp') as number,
  sunflower: require('../../../assets/recap/sunflower.webp') as number,
  sun: require('../../../assets/recap/sun.webp') as number,
  calendar: require('../../../assets/recap/calendar.webp') as number,
  wave: require('../../../assets/recap/bird-wave.webp') as number,
  /** Neutral white clay, tinted where it is drawn. */
  digits: require('../../../assets/recap/digits.webp') as number,
  party: require('../../../assets/recap/party.webp') as number,
} as const;

export const BIRD_ART: Record<RecapBirdId, number> = {
  nest: require('../../../assets/recap/bird-nest.webp') as number,
  early: require('../../../assets/recap/bird-early.webp') as number,
  owl: require('../../../assets/recap/bird-owl.webp') as number,
  swan: require('../../../assets/recap/bird-swan.webp') as number,
  song: require('../../../assets/recap/bird-song.webp') as number,
  flock: require('../../../assets/recap/bird-flock.webp') as number,
  flyer: require('../../../assets/recap/bird-flyer.webp') as number,
  hummingbird: require('../../../assets/recap/bird-hum.webp') as number,
};

/** Each bird's card: two clay colours, top to bottom, and the ink that reads on them. */
export const BIRD_CARD: Record<RecapBirdId, { colors: [string, string]; ink: string }> = {
  nest: { colors: ['#F9BE4C', '#F39A45'], ink: '#4B1430' },
  early: { colors: ['#FFB27A', '#FA8A72'], ink: '#4B1430' },
  owl: { colors: ['#7A66CF', '#3F2F86'], ink: '#FFF3DC' },
  swan: { colors: ['#4FA9BD', '#236F90'], ink: '#FFF3DC' },
  song: { colors: ['#E8658E', '#B8326A'], ink: '#FFF3DC' },
  flock: { colors: ['#F6C858', '#EE9F48'], ink: '#4B1430' },
  flyer: { colors: ['#5C97DE', '#2F55A6'], ink: '#FFF3DC' },
  hummingbird: { colors: ['#4FA672', '#1F7452'], ink: '#FFF3DC' },
};

/** The clay colours, from the app's own icon set. */
export const CLAY = {
  terracotta: '#EA6137',
  mustard: '#FBB81C',
  teal: '#4FB39C',
  plum: '#7A4552',
  cream: '#FFEFD2',
  coral: '#F2647A',
  blue: '#4C82C8',
  sage: '#69AB6B',
  violet: '#8468C9',
  gold: '#FFC93A',
  ink: '#4B1430',
} as const;

/** The digit sheet: a 4-column grid of cells, digits then the comma. */
export const DIGIT_CELL = { width: 392, height: 460, glyphHeight: 400, columns: 4 } as const;

/** Glyph widths in the sheet's pixels, in cell order. */
const GLYPH_WIDTHS = [337, 227, 313, 300, 324, 305, 305, 305, 295, 291, 191] as const;
const COMMA_CELL = 10;

interface DigitGlyph {
  cell: number;
  /** Width over the height of a digit. */
  aspect: number;
}

/** The glyph for a digit or a comma, or null for any other character. */
export function digitGlyph(char: string): DigitGlyph | null {
  const cell = char === ',' ? COMMA_CELL : char >= '0' && char <= '9' ? Number(char) : -1;
  if (cell < 0) return null;
  return { cell, aspect: GLYPH_WIDTHS[cell] / DIGIT_CELL.glyphHeight };
}

/** The party strip: four square cells. */
export const PARTY_CELL = 128;
export const PARTY = { ribbon: 0, sparkle: 1, crescent: 2, bead: 3 } as const;
