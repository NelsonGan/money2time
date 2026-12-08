import { createContext, useContext, useMemo, useRef } from 'react';
import { PanResponder } from 'react-native';

import { triggerHaptic } from '~/services/haptics';

/**
 * Lets a chart stop the chat from scrolling while a finger scrubs across it,
 * and give the scroll back when it lets go. The Assistant screen provides it.
 */
export interface ChartScrollLock {
  lock: () => void;
  unlock: () => void;
}

const NO_LOCK: ChartScrollLock = { lock: () => {}, unlock: () => {} };
export const ChartScrollLockContext = createContext<ChartScrollLock>(NO_LOCK);

export function useChartScrollLock(): ChartScrollLock {
  return useContext(ChartScrollLockContext);
}

/** How far a finger moves sideways before a touch becomes a scrub. */
const SCRUB_START_DISTANCE = 6;

/**
 * Picks the bucket under a finger, as Insights' trend chart does: a tap picks
 * one, a sideways drag scrubs from bucket to bucket with a haptic tick, and a
 * vertical drag that starts on the chart scrolls the chat instead. The chat
 * stops scrolling only once a scrub has started.
 */
export function useScrub({
  count,
  plotWidth,
  selected,
  onSelect,
}: {
  count: number;
  plotWidth: number;
  /** The bucket picked now (-1 for none), so a scrub ticks only on a change. */
  selected: number;
  onSelect: (index: number) => void;
}) {
  const scroll = useChartScrollLock();
  const latest = useRef({ count, plotWidth, onSelect, scroll, selected });
  latest.current = { count, plotWidth, onSelect, scroll, selected };
  return useMemo(() => {
    const selectAt = (x: number) => {
      const current = latest.current;
      if (current.count <= 0 || current.plotWidth <= 0) return;
      const index = Math.max(
        0,
        Math.min(current.count - 1, Math.floor((x / current.plotWidth) * current.count)),
      );
      if (index === current.selected) return;
      current.selected = index;
      void triggerHaptic('selection');
      current.onSelect(index);
    };
    let scrubbing = false;
    const end = () => {
      if (scrubbing) latest.current.scroll.unlock();
      scrubbing = false;
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => !scrubbing,
      onPanResponderGrant: () => {
        scrubbing = false;
      },
      onPanResponderMove: (event, state) => {
        if (!scrubbing) {
          if (Math.abs(state.dx) < SCRUB_START_DISTANCE) return;
          if (Math.abs(state.dy) > Math.abs(state.dx)) return;
          scrubbing = true;
          latest.current.scroll.lock();
        }
        selectAt(event.nativeEvent.locationX);
      },
      onPanResponderRelease: (event, state) => {
        if (
          !scrubbing &&
          Math.abs(state.dx) < SCRUB_START_DISTANCE &&
          Math.abs(state.dy) < SCRUB_START_DISTANCE
        ) {
          selectAt(event.nativeEvent.locationX);
        }
        end();
      },
      onPanResponderTerminate: end,
    });
  }, []);
}
