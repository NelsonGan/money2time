import { useEffect, useRef } from 'react';

import type { HapticKind } from '~/services/haptics';

import { useWrappedStory } from '../story';

/** A touch of haptics in a slide's choreography. */
type Beat = [at: number, kind: HapticKind];

/** Plays `beats` once, in milliseconds from when the slide appears. None on a slide at rest. */
export function useBeats(beats: readonly Beat[]) {
  const { haptic, still } = useWrappedStory();
  const beatsRef = useRef(beats);
  useEffect(() => {
    if (still) return undefined;
    const timers = beatsRef.current.map(([at, kind]) => setTimeout(() => haptic(kind), at));
    return () => timers.forEach(clearTimeout);
  }, [haptic, still]);
}
