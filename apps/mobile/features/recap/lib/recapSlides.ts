import type { RecapCategory, RecapStats } from './recapStats';

export type RecapSlideId =
  | 'cover'
  | 'total'
  | 'clock'
  | 'guess'
  | 'balls'
  | 'days'
  | 'happy'
  | 'keep'
  | 'bird'
  | 'share';

/** How long each slide plays before the next one; null waits for the person. */
export const RECAP_SLIDE_MS: Record<RecapSlideId, number | null> = {
  cover: 6000,
  total: 8500,
  clock: 11000,
  guess: null,
  balls: 11000,
  days: 9500,
  happy: 8000,
  keep: 9500,
  bird: 11000,
  share: null,
};

const MIN_CLOCK_MONTHS = 3;
const MIN_GUESS_CATEGORIES = 3;
const MIN_BALLS = 2;
const GUESS_OPTIONS = 4;

/** The slides this year has something to say on, in order. */
export function recapSlides(stats: RecapStats): RecapSlideId[] {
  const spentMonths = stats.months.filter((value) => value > 0).length;
  const slides: (RecapSlideId | false)[] = [
    'cover',
    'total',
    spentMonths >= MIN_CLOCK_MONTHS && 'clock',
    stats.categories.length >= MIN_GUESS_CATEGORIES && 'guess',
    stats.categories.length >= MIN_BALLS && 'balls',
    'days',
    stats.happy !== null && 'happy',
    stats.keep !== null && 'keep',
    'bird',
    'share',
  ];
  return slides.filter((slide): slide is RecapSlideId => slide !== false);
}

/**
 * The guess: the top category among the next ones, in an order that does not
 * give it away but stays the same on every replay.
 */
export function guessOptions(categories: readonly RecapCategory[], year: number): RecapCategory[] {
  const order = (id: string) => {
    let hash = year;
    for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
    return hash;
  };
  return categories.slice(0, GUESS_OPTIONS).sort((a, b) => order(a.id) - order(b.id));
}
