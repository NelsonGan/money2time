import { useEffect } from 'react';
import {
  Easing,
  type EasingFunction,
  type EasingFunctionFactory,
  type SharedValue,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { SHEET_MS } from '../story';

/** Quick away, long to settle: how paper and type move everywhere in Wrapped. */
export const SETTLE = Easing.bezier(0.16, 1, 0.3, 1);

/** 0 to 1 once, `delay` after the slide has covered the last one; 1 from the start when still. */
export function useEntrance(
  still: boolean,
  {
    delay = 0,
    duration = 700,
    easing = SETTLE,
  }: { delay?: number; duration?: number; easing?: EasingFunction | EasingFunctionFactory } = {},
): SharedValue<number> {
  const entrance = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) {
      entrance.value = 1;
      return;
    }
    entrance.value = withDelay(SHEET_MS * 0.6 + delay, withTiming(1, { duration, easing }));
    // Once per mount: a slide is mounted anew each time it is shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);
  return entrance;
}
