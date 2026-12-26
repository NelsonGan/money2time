import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/** Goes round `count` steps, or stays on the first with Reduce Motion on. */
export function useRound(count: number, everyMs: number): number {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduceMotion) return undefined;
    const timer = setInterval(() => setStep((now) => (now + 1) % count), everyMs);
    return () => clearInterval(timer);
  }, [count, everyMs, reduceMotion]);
  return step;
}
