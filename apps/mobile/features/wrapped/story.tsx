import { createContext, type RefObject, useContext } from 'react';
import type { GestureType } from 'react-native-gesture-handler';

import type { HapticKind } from '~/services/haptics';
import type { UserSettings } from '~/types';

import type { WrappedStats, WrappedUnit } from './lib/wrappedStats';

/**
 * The sheet a slide is printed on. Colour runs to the edges; lettering keeps to
 * the measure between `left` and `left + measure`.
 */
export interface WrappedStage {
  width: number;
  height: number;
  /** Clear of the progress bar and the close button. */
  top: number;
  /** Clear of the home indicator. */
  bottom: number;
  left: number;
  measure: number;
  /** One point on the 393 × 852 sheet the posters were drawn on. */
  u: number;
}

export interface WrappedStory {
  /** The year in the unit picked on the cover. */
  stats: WrappedStats;
  /** The same year in the other unit; null without an hourly rate. */
  other: WrappedStats | null;
  setUnit: (unit: WrappedUnit) => void;
  settings: UserSettings;
  stage: WrappedStage;
  /** Everything at rest at once: the phone asks for less motion, or a screen reader is on. */
  still: boolean;
  replay: () => void;
  /** Stops the clock while something on the slide is being played with. */
  hold: () => void;
  /** Starts it again, with a few seconds left to look before the next slide. */
  release: () => void;
  /** The touch now on screen belongs to a control, so it is not a tap to move on. */
  claimTouch: () => void;
  /** The story's hold to pause, for a drag that has to work after one. */
  holdRef: RefObject<GestureType | undefined>;
  /** A touch of haptics that goes with the story, silent while nobody is watching. */
  haptic: (kind: HapticKind) => void;
}

export const WrappedStoryContext = createContext<WrappedStory | null>(null);

export function useWrappedStory(): WrappedStory {
  const story = useContext(WrappedStoryContext);
  if (!story) throw new Error('useWrappedStory outside Wrapped');
  return story;
}

/** How long a slide takes to cover the last one: nothing on it starts before. */
export const SHEET_MS = 420;
