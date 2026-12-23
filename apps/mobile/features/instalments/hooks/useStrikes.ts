import { useEffect, useState } from 'react';

import { triggerHaptic } from '~/services/haptics';

import type { InstalmentProgress } from '../lib/instalmentPlan';
import {
  DROP_MS,
  isStamped,
  newlyStamped,
  spaceCenter,
  type SpaceLayout,
  type Strike,
  strikeTimes,
} from '../lib/paymentCard';

/** Between two strikes when a payoff stamps several spaces, and the most they take. */
const STEP_MS = 190;
const RUN_MS = 1500;
/** More than this and the rubber stamp skips spaces; their seals land all the same. */
const MAX_HOPS = 12;
/** From the last space to the big PAID across the card. */
const PAID_AFTER_MS = 420;

/** One go of the rubber stamp over a card. */
export interface StampRun {
  /** Goes up with every run; 0 before the first. */
  id: number;
  strikes: Strike[];
  /** When each newly paid space gets its seal, by payment number. */
  landings: ReadonlyMap<number, number>;
  /** When PAID lands on a card just paid off, or null when it was there already. */
  paidAt: number | null;
}

const NO_RUN: StampRun = { id: 0, strikes: [], landings: new Map(), paidAt: null };

function stampedNumbers(plan: InstalmentProgress): number[] {
  return plan.entries.filter(isStamped).map((entry) => entry.number);
}

function startRun(plan: InstalmentProgress, fresh: number[], layout: SpaceLayout, id: number) {
  const times = strikeTimes(fresh.length, STEP_MS, RUN_MS).map((time) => time + DROP_MS);
  const every = Math.ceil(fresh.length / MAX_HOPS);
  return {
    id,
    landings: new Map(fresh.map((number, index) => [number, times[index]!])),
    strikes: fresh.flatMap((number, index) =>
      index % every === 0 || index === fresh.length - 1
        ? [{ ...spaceCenter(layout, number - 1), at: times[index]! }]
        : [],
    ),
    paidAt: plan.complete ? times[times.length - 1]! + PAID_AFTER_MS : null,
  };
}

/**
 * Notices payments made while the card is on screen, whatever made them (the
 * button, the schedule, another phone), and plans the rubber stamp's way over
 * them. Ones made out of sight are simply there the next time.
 */
export function useStrikes(
  plan: InstalmentProgress,
  layout: SpaceLayout,
  isShown: boolean,
): StampRun {
  const numbers = stampedNumbers(plan);
  const key = numbers.join();
  const [seen, setSeen] = useState({ key, numbers, run: NO_RUN });
  if (seen.key !== key) {
    const fresh = isShown ? newlyStamped(new Set(seen.numbers), plan.entries) : [];
    setSeen({
      key,
      numbers,
      run:
        fresh.length > 0
          ? startRun(plan, fresh, layout, seen.run.id + 1)
          : { ...NO_RUN, id: seen.run.id },
    });
  }

  const { run } = seen;
  useEffect(() => {
    const times = run.strikes.map((strike) => strike.at);
    if (run.paidAt !== null) times.push(run.paidAt);
    const timers = times.map((time) => setTimeout(() => void triggerHaptic('medium'), time));
    return () => timers.forEach(clearTimeout);
  }, [run]);

  return run;
}
