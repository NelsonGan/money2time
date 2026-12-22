import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

import type { HapticKind } from '~/services/haptics';
import type { UserSettings } from '~/types';

import type { RecapStats } from './lib/recapStats';

/** Where a slide may draw. Everything is sized from `column`, so one design fits every screen. */
export interface RecapStage {
  width: number;
  height: number;
  /** Clear of the progress bar and the close button. */
  top: number;
  /** Clear of the home indicator. */
  bottom: number;
  /** Width the slide's own content is laid out for. */
  column: number;
}

export interface RecapStory {
  stats: RecapStats;
  settings: UserSettings;
  stage: RecapStage;
  /** Everything at rest at once: the phone asks for less motion, or a screen reader is on. */
  reduceMotion: boolean;
  /** A screen reader is on: only the person moves the story on. */
  reading: boolean;
  /** 0..1 through the current slide. */
  progress: SharedValue<number>;
  next: () => void;
  replay: () => void;
  /** Stops the clock while something on the slide is being played with. */
  hold: () => void;
  /** Starts it again, with a few seconds left to look before the next slide. */
  release: () => void;
  /** The touch now on screen belongs to a control, so it is not a tap to move on. */
  claimTouch: () => void;
  /** A touch of haptics that goes with the story, silent while nobody is watching. */
  haptic: (kind: HapticKind) => void;
}

export const RecapStoryContext = createContext<RecapStory | null>(null);

export function useRecapStory(): RecapStory {
  const story = useContext(RecapStoryContext);
  if (!story) throw new Error('useRecapStory outside the recap');
  return story;
}
