import { INK } from './palette';
import type { WrappedStats, WrappedYear } from './wrappedStats';

export type WrappedSlideId =
  | 'cover'
  | 'total'
  | 'months'
  | 'split'
  | 'often'
  | 'biggest'
  | 'worth'
  | 'paid'
  | 'days'
  | 'card';

interface WrappedSlide {
  /** How long it plays before the next one; null waits for the person. */
  ms: number | null;
  paper: string;
  ink: string;
}

export const WRAPPED_SLIDES: Record<WrappedSlideId, WrappedSlide> = {
  cover: { ms: 7000, paper: INK.red, ink: INK.white },
  total: { ms: 7500, paper: INK.blue, ink: INK.white },
  months: { ms: 7500, paper: INK.pink, ink: INK.black },
  split: { ms: 7500, paper: INK.green, ink: INK.white },
  often: { ms: 6500, paper: INK.yellow, ink: INK.black },
  biggest: { ms: 6500, paper: INK.green, ink: INK.white },
  worth: { ms: 6500, paper: INK.white, ink: INK.black },
  paid: { ms: 8000, paper: INK.sky, ink: INK.black },
  days: { ms: 7000, paper: INK.red, ink: INK.white },
  card: { ms: null, paper: INK.blue, ink: INK.white },
};

const MIN_MONTHS = 3;
const MIN_CATEGORIES = 2;
/** The slides this year has something to say on, in order. */
export function wrappedSlides(stats: WrappedStats): WrappedSlideId[] {
  const slides: (WrappedSlideId | false)[] = [
    'cover',
    'total',
    stats.months.filter((value) => value > 0).length >= MIN_MONTHS && 'months',
    stats.categories.length >= MIN_CATEGORIES && 'split',
    stats.often !== null && 'often',
    stats.biggest !== null && 'biggest',
    stats.happy !== null && 'worth',
    stats.keep !== null && 'paid',
    'days',
    'card',
  ];
  return slides.filter((slide): slide is WrappedSlideId => slide !== false);
}

/** The slides both tellings have, so switching units never lands on an empty one. */
export function storySlides({ money, hours }: WrappedYear): WrappedSlideId[] {
  const slides = wrappedSlides(money);
  if (hours === null) return slides;
  const inHours = new Set(wrappedSlides(hours));
  return slides.filter((slide) => inHours.has(slide));
}
