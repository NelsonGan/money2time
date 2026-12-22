/** The bird the recap says you are. Each one is a habit, never a verdict. */
export type RecapBirdId =
  | 'nest'
  | 'early'
  | 'owl'
  | 'swan'
  | 'song'
  | 'flock'
  | 'flyer'
  | 'hummingbird';

export interface RecapBird {
  id: RecapBirdId;
  /** The number its line quotes: a percentage or a count. */
  figure: number;
}

/** What the year showed, for picking the bird. Shares are 0..1. */
export interface BirdSignals {
  /** Kept of what came in, or null when nothing came in. */
  savedRatio: number | null;
  /** Typed-in entries that carry a clock time, and how many fell in each window. */
  timedCount: number;
  morningCount: number;
  nightCount: number;
  /** Spending marked as happy, by value. */
  happyShare: number;
  happyCount: number;
  /** Bills shared with friends. */
  splitCount: number;
  /** Currencies used other than the main one. */
  foreignCurrencyCount: number;
  /** Spending of each finished month that had any. */
  monthTotals: readonly number[];
  loggedDays: number;
  elapsedDays: number;
}

const MIN_TIMED_ENTRIES = 40;
const MIN_HAPPY_ENTRIES = 5;
const MIN_SPLIT_BILLS = 5;
const MIN_FOREIGN_CURRENCIES = 2;
const MIN_STEADY_MONTHS = 6;

/** How far months sit from their average, as a share of it (0 is identical months). */
export function monthSpread(totals: readonly number[]): number {
  if (totals.length === 0) return 0;
  const mean = totals.reduce((sum, value) => sum + value, 0) / totals.length;
  if (mean <= 0) return 0;
  const variance = totals.reduce((sum, value) => sum + (value - mean) ** 2, 0) / totals.length;
  return Math.sqrt(variance) / mean;
}

const percent = (share: number) => Math.round(share * 100);

/**
 * Scores every habit on one scale, where 1 is a clear case of it, and takes
 * the strongest. The hummingbird (turning up to log) needs no minimum, so
 * there is always a bird.
 */
export function pickRecapBird(signals: BirdSignals): RecapBird {
  const {
    savedRatio,
    timedCount,
    morningCount,
    nightCount,
    happyShare,
    happyCount,
    splitCount,
    foreignCurrencyCount,
    monthTotals,
    loggedDays,
    elapsedDays,
  } = signals;
  const loggedShare = elapsedDays > 0 ? loggedDays / elapsedDays : 0;
  const morningShare = timedCount >= MIN_TIMED_ENTRIES ? morningCount / timedCount : 0;
  const nightShare = timedCount >= MIN_TIMED_ENTRIES ? nightCount / timedCount : 0;
  const spread = monthSpread(monthTotals);

  const candidates: { bird: RecapBird; score: number }[] = [
    {
      bird: { id: 'nest', figure: percent(savedRatio ?? 0) },
      score: savedRatio !== null && savedRatio >= 0.15 ? savedRatio / 0.3 : 0,
    },
    {
      bird: { id: 'flyer', figure: foreignCurrencyCount },
      score: foreignCurrencyCount >= MIN_FOREIGN_CURRENCIES ? 0.7 + foreignCurrencyCount * 0.1 : 0,
    },
    {
      bird: { id: 'flock', figure: splitCount },
      score: splitCount >= MIN_SPLIT_BILLS ? 0.6 + splitCount / 50 : 0,
    },
    {
      bird: { id: 'song', figure: percent(happyShare) },
      score: happyCount >= MIN_HAPPY_ENTRIES && happyShare >= 0.2 ? happyShare / 0.45 : 0,
    },
    {
      bird: { id: 'early', figure: percent(morningShare) },
      score: morningShare >= 0.4 ? morningShare / 0.55 : 0,
    },
    {
      bird: { id: 'owl', figure: percent(nightShare) },
      score: nightShare >= 0.25 ? nightShare / 0.4 : 0,
    },
    {
      bird: { id: 'swan', figure: percent(spread) },
      score: monthTotals.length >= MIN_STEADY_MONTHS && spread <= 0.18 ? 1.1 - spread * 2.5 : 0,
    },
    { bird: { id: 'hummingbird', figure: loggedDays }, score: 0.05 + loggedShare * 0.85 },
  ];

  // A clear case is capped, so a very strong saver does not always win over
  // an equally clear night owl: ties go to the rarer habit, listed first below.
  const rarity: RecapBirdId[] = [
    'flyer',
    'flock',
    'owl',
    'early',
    'nest',
    'song',
    'swan',
    'hummingbird',
  ];
  return candidates
    .map(({ bird, score }) => ({ bird, score: Math.min(score, 1) }))
    .sort((a, b) => b.score - a.score || rarity.indexOf(a.bird.id) - rarity.indexOf(b.bird.id))[0]
    .bird;
}
