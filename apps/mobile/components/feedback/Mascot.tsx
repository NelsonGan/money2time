import { Image } from 'expo-image';
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { runAfterInteractionsCapped } from '~/utils/interactions';
import { whenSplashHidden } from '~/utils/splashState';

/**
 * The coin-purse chick poses in `assets/mascots/`. One file per pose; the art is
 * theme-neutral, so light and dark render the same image.
 *
 * The `*-1` / `*-2` / `*-3` names are the three frames of an animated sequence
 * (see `MASCOT_SEQUENCES`). Each frame also stands on its own as a static pose,
 * and the resting frame of a sequence is the one to reach for: `save-3` is the
 * mascot hugging its piggy bank, `scan-3` is a receipt checked off.
 */
export type MascotName =
  // moods
  | 'happy'
  | 'waving'
  | 'excited'
  | 'love'
  | 'thumbs-up'
  | 'sad'
  | 'shocked'
  | 'confused'
  | 'thinking'
  | 'sleeping'
  | 'cheering'
  | 'celebrating'
  // doing something
  | 'receipt'
  | 'writing'
  | 'searching'
  | 'presenting'
  | 'phone-check'
  | 'cards'
  | 'laptop'
  | 'atm'
  | 'relaxing'
  | 'tax-relief'
  // pro plans
  | 'premium-monthly'
  | 'premium-yearly'
  | 'premium-lifetime'
  // sequence frames
  | 'scan-1'
  | 'scan-2'
  | 'scan-3'
  | 'save-1'
  | 'save-2'
  | 'save-3'
  | 'grow-1'
  | 'grow-2'
  | 'grow-3';

const SOURCES: Record<MascotName, number> = {
  happy: require('../../assets/mascots/happy.png'),
  waving: require('../../assets/mascots/waving.png'),
  excited: require('../../assets/mascots/excited.png'),
  love: require('../../assets/mascots/love.png'),
  'thumbs-up': require('../../assets/mascots/thumbs-up.png'),
  sad: require('../../assets/mascots/sad.png'),
  shocked: require('../../assets/mascots/shocked.png'),
  confused: require('../../assets/mascots/confused.png'),
  thinking: require('../../assets/mascots/thinking.png'),
  sleeping: require('../../assets/mascots/sleeping.png'),
  cheering: require('../../assets/mascots/cheering.png'),
  celebrating: require('../../assets/mascots/celebrating.png'),
  receipt: require('../../assets/mascots/receipt.png'),
  writing: require('../../assets/mascots/writing.png'),
  searching: require('../../assets/mascots/searching.png'),
  presenting: require('../../assets/mascots/presenting.png'),
  'phone-check': require('../../assets/mascots/phone-check.png'),
  cards: require('../../assets/mascots/cards.png'),
  laptop: require('../../assets/mascots/laptop.png'),
  atm: require('../../assets/mascots/atm.png'),
  relaxing: require('../../assets/mascots/relaxing.png'),
  'tax-relief': require('../../assets/mascots/tax-relief.png'),
  'premium-monthly': require('../../assets/mascots/premium-monthly.png'),
  'premium-yearly': require('../../assets/mascots/premium-yearly.png'),
  'premium-lifetime': require('../../assets/mascots/premium-lifetime.png'),
  'scan-1': require('../../assets/mascots/scan-1.png'),
  'scan-2': require('../../assets/mascots/scan-2.png'),
  'scan-3': require('../../assets/mascots/scan-3.png'),
  'save-1': require('../../assets/mascots/save-1.png'),
  'save-2': require('../../assets/mascots/save-2.png'),
  'save-3': require('../../assets/mascots/save-3.png'),
  'grow-1': require('../../assets/mascots/grow-1.png'),
  'grow-2': require('../../assets/mascots/grow-2.png'),
  'grow-3': require('../../assets/mascots/grow-3.png'),
};

/**
 * Three-frame flipbooks. The art is drawn so the last frame is the resting pose,
 * which is why it is held longer than the two that lead into it.
 */
export type MascotSequence = 'scan' | 'save' | 'grow';

const MASCOT_SEQUENCES: Record<MascotSequence, readonly MascotName[]> = {
  /** Snap a receipt, hold it up, get the tick. */
  scan: ['scan-1', 'scan-2', 'scan-3'],
  /** Coin over the piggy bank, coin in, happy hug. */
  save: ['save-1', 'save-2', 'save-3'],
  /** Small bars, the trend takes off, cheer. */
  grow: ['grow-1', 'grow-2', 'grow-3'],
};

/** Frame cadence. The resting frame holds; the two lead-in frames flip quickly. */
const FRAME_MS = 420;
const REST_MS = 1200;

const MOOD_TO_NAME: Record<string, MascotName> = {
  happy: 'happy',
  thinking: 'thinking',
  sleepy: 'sleeping',
  curious: 'searching',
  proud: 'thumbs-up',
};

/**
 * Poses decoded at boot. Deliberately not the whole catalogue: every warmed pose
 * costs a full-size decoded bitmap in memory, so this is only the handful that
 * shows up on the first screens (empty states, onboarding, the error boundary).
 * Everything else loads from the bundle when it is first rendered.
 */
const WARMUP: MascotName[] = [
  'happy',
  'searching',
  'thinking',
  'confused',
  'sleeping',
  'thumbs-up',
  'waving',
  'excited',
  // Not a first-screen pose, but `ImportingOverlay` throws itself up the moment
  // a restore starts; an undecoded pose there is a blank box mid-import.
  'laptop',
];

interface MascotProps {
  size?: number;
  name?: MascotName;
  mood?: string;
  /** Play a three-frame sequence instead of a single pose. Overrides `name`. */
  sequence?: MascotSequence;
  /** Frame playback for a sequence. A single pose is always still. */
  animate?: boolean;
  /** Sequences repeat by default; set false to stop on the resting frame. */
  loop?: boolean;
}

/**
 * Off-screen warmup component — mount once at app boot so expo-image decodes
 * the common mascots into the memory cache. Subsequent renders are instant.
 *
 * The nine `<Image>`s themselves are held back until interactions settle.
 * expo-image resizes/decodes a `priority="high"` source synchronously on the
 * main thread as part of the Fabric commit that mounts it, and this component
 * used to mount alongside the app's very first commit — competing with
 * startup (DB open, migrations, fonts) for the same thread and, on slower or
 * memory-pressured devices, pushing that commit past the 2s app-hang
 * threshold (Sentry MONEY2TIME-2E). Nothing needs the cache warm before the
 * first frame paints, only before the user can reach a screen that uses one
 * of these poses, so deferring costs nothing the feature promises.
 */
export function MascotWarmup() {
  const [ready, setReady] = useState(false);

  // After the splash lifts: before it, these decodes would compete with the
  // launch's data load and first screen, which never shows a mascot.
  useEffect(
    () => whenSplashHidden(() => runAfterInteractionsCapped(() => setReady(true), 2000)),
    [],
  );

  if (!ready) return null;

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' }}
    >
      {WARMUP.map((name) => (
        <Image
          key={name}
          source={SOURCES[name]}
          style={{ width: 1, height: 1 }}
          cachePolicy="memory-disk"
          priority="high"
        />
      ))}
    </View>
  );
}

export function Mascot({
  size = 80,
  name,
  mood,
  sequence,
  animate = true,
  loop = true,
}: MascotProps) {
  const [frame, setFrame] = useState(0);

  const frames = useMemo<readonly MascotName[]>(() => {
    if (sequence) return MASCOT_SEQUENCES[sequence];
    if (name) return [name];
    if (mood && MOOD_TO_NAME[mood]) return [MOOD_TO_NAME[mood]];
    return ['happy'];
  }, [sequence, name, mood]);

  useEffect(() => {
    if (frames.length < 2 || !animate) {
      // A still of a sequence shows the frame it settles on, not the lead-in:
      // `save` frozen on frame 1 is a coin stuck in mid-air.
      setFrame(frames.length - 1);
      return () => undefined;
    }

    setFrame(0);
    let index = 0;
    let timer: ReturnType<typeof setTimeout>;

    const queueNext = () => {
      const resting = index === frames.length - 1;
      if (resting && !loop) return;
      timer = setTimeout(
        () => {
          index = (index + 1) % frames.length;
          setFrame(index);
          queueNext();
        },
        resting ? REST_MS : FRAME_MS,
      );
    };

    queueNext();
    return () => clearTimeout(timer);
  }, [frames, animate, loop]);

  // Frames are stacked and cross-faded by opacity rather than swapped into one
  // <Image>: swapping the source flashes an empty box on the first paint of a
  // pose that is not in the memory cache yet.
  return (
    <View style={{ width: size, height: size }}>
      {frames.map((pose, index) => (
        <Image
          key={pose}
          source={SOURCES[pose]}
          style={
            frames.length > 1
              ? {
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: size,
                  height: size,
                  opacity: index === frame ? 1 : 0,
                }
              : { width: size, height: size }
          }
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={0}
          priority="high"
        />
      ))}
    </View>
  );
}
