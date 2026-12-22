import { useEffect, useRef } from 'react';

import type { HapticKind } from '~/services/haptics';

import { useRecapStory } from '../story';

/** A moment in a slide's choreography: a touch of haptics, or something to run. */
type Beat = [at: number, act: HapticKind | (() => void)];

/** Plays `beats` once, in milliseconds from when the slide appears. */
export function useBeats(beats: readonly Beat[]) {
  const { haptic } = useRecapStory();
  const beatsRef = useRef(beats);
  useEffect(() => {
    const timers = beatsRef.current.map(([at, act]) =>
      setTimeout(() => {
        if (typeof act === 'function') act();
        else haptic(act);
      }, at),
    );
    return () => timers.forEach(clearTimeout);
  }, [haptic]);
}
