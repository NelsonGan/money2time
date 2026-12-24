import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { triggerHaptic } from '~/services/haptics';

import type { InstalmentProgress } from '../lib/instalmentPlan';
import {
  isStamped,
  newlyStamped,
  NO_RUN,
  planRun,
  type SpaceLayout,
  type StampRun,
} from '../lib/paymentCard';

/**
 * Notices payments made while the card is on screen, whatever made them (the
 * button, the schedule, another phone), and plans the rubber stamp's way over
 * them, felt as well as seen. Ones made out of sight are simply there the next
 * time.
 */
export function useStrikes(
  plan: InstalmentProgress,
  layout: SpaceLayout,
  isShown: boolean,
): StampRun {
  const reduceMotion = useReducedMotion();
  const numbers = plan.entries.filter(isStamped).map((entry) => entry.number);
  const key = numbers.join();
  const [seen, setSeen] = useState({ key, numbers, run: NO_RUN });
  if (seen.key !== key) {
    const fresh = isShown ? newlyStamped(new Set(seen.numbers), plan.entries) : [];
    setSeen({
      key,
      numbers,
      run:
        fresh.length > 0
          ? planRun(plan, fresh, layout, seen.run.id + 1)
          : { ...NO_RUN, id: seen.run.id },
    });
  }

  const { run } = seen;
  useEffect(() => {
    if (run.strikes.length === 0) return undefined;
    // Nothing flies in with Reduce Motion on, so one tap says it all.
    const times = reduceMotion ? [0] : run.strikes.map((strike) => strike.at);
    if (run.paidAt !== null && !reduceMotion) times.push(run.paidAt);
    const timers = times.map((time) => setTimeout(() => void triggerHaptic('medium'), time));
    return () => timers.forEach(clearTimeout);
  }, [reduceMotion, run]);

  return run;
}
