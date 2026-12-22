import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  AppState,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { whenAppUnlocked } from '~/features/settings/lib/appLockState';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { type HapticKind, triggerHaptic } from '~/services/haptics';

import { SkyCanvas, WIPE_MS } from '../components/SkyCanvas';
import { StoryHeader } from '../components/StoryHeader';
import { useRecapStats } from '../hooks/useRecap';
import { RecapSheetsContext, useRecapSheetsLoader } from '../hooks/useRecapSheets';
import { RECAP_SKIES, skyInk } from '../lib/recapSky';
import { RECAP_SLIDE_MS, type RecapSlideId, recapSlides } from '../lib/recapSlides';
import { BallsSlide } from '../slides/BallsSlide';
import { BirdSlide } from '../slides/BirdSlide';
import { ClockSlide } from '../slides/ClockSlide';
import { CoverSlide } from '../slides/CoverSlide';
import { DaysSlide } from '../slides/DaysSlide';
import { GuessSlide } from '../slides/GuessSlide';
import { HappySlide } from '../slides/HappySlide';
import { KeepSlide } from '../slides/KeepSlide';
import { ShareSlide } from '../slides/ShareSlide';
import { TotalSlide } from '../slides/TotalSlide';
import { type RecapStage, type RecapStory, RecapStoryContext } from '../story';

const SLIDES: Record<RecapSlideId, React.ComponentType> = {
  cover: CoverSlide,
  total: TotalSlide,
  clock: ClockSlide,
  guess: GuessSlide,
  balls: BallsSlide,
  days: DaysSlide,
  happy: HappySlide,
  keep: KeepSlide,
  bird: BirdSlide,
  share: ShareSlide,
};

/** After playing with a slide, the least time left on it. */
const LOOK_MS = 3500;
/** Taps on this share of the left edge go back. */
const BACK_ZONE = 0.3;
const CLAIM_MS = 500;
/** Opened from the invitation, whose sheet is still fading off the sky. */
const INVITE_WAIT_MS = 600;
/** The app lock covers the screen a moment after the app is back. */
const LOCK_MS = 300;
const isAway = (state?: string | null) => state === 'inactive' || state === 'background';
const HEADER_HEIGHT = 36;
const STEP = 52;

export type RecapSource = 'invite' | 'settings' | 'insights';

interface RecapScreenProps {
  year: number;
  source: RecapSource;
  onClose: () => void;
}

/**
 * The yearly recap: a story that plays by itself. Tap to move on, tap the left
 * edge to go back, hold to pause, pull down to leave.
 */
export function RecapScreen({ year, source, onClose }: RecapScreenProps) {
  const { settings } = useApp();
  const latest = useRecapStats(year);
  // Told from one snapshot: a sync landing mid-story must not change its numbers.
  const [stats] = useState(latest);
  const slides = useMemo(() => recapSlides(stats), [stats]);
  const { width, height } = useWindowDimensions();
  const insets = useStableSafeAreaInsets();

  // Screen reader users move on themselves: nothing leaves before it is read, and
  // nothing is kept back for an animation. Null until the phone has said.
  const [readerOn, setReaderOn] = useState<boolean | null>(null);
  useEffect(() => {
    void AccessibilityInfo.isScreenReaderEnabled().then(setReaderOn, () => setReaderOn(false));
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', setReaderOn);
    return () => subscription.remove();
  }, []);
  const reading = readerOn === true;
  const reduceMotion = useReducedMotion() || reading;

  const [{ index, forward }, setPlace] = useState({ index: 0, forward: true });
  const slide = slides[index];
  const Slide = SLIDES[slide];
  const slideMs = RECAP_SLIDE_MS[slide];
  const [uncovered, setUncovered] = useState(source !== 'invite');
  useEffect(() => {
    if (uncovered) return undefined;
    const timer = setTimeout(() => setUncovered(true), INVITE_WAIT_MS);
    return () => clearTimeout(timer);
  }, [uncovered]);
  const sheets = useRecapSheetsLoader();
  const started = uncovered && readerOn !== null && sheets.ready;

  // The Previous and Next buttons of a screen reader stand under the slide.
  const foot = Math.max(insets.bottom, 16) + 10;
  const stage = useMemo<RecapStage>(() => {
    const top = insets.top + 10 + HEADER_HEIGHT + 14;
    const bottom = foot + (reading ? STEP + 8 : 0);
    return {
      width,
      height,
      top,
      bottom,
      // Phone proportions everywhere: a wide or short window gets a narrower column.
      column: Math.min(width, 540, (height - insets.top - insets.bottom) * 0.56),
    };
  }, [foot, height, insets.bottom, insets.top, reading, width]);

  const go = useCallback(
    (step: 1 | -1) => {
      setPlace((place) => {
        const next = place.index + step;
        if (next < 0 || next >= slides.length) return place;
        return { index: next, forward: step > 0 };
      });
    },
    [slides.length],
  );
  const next = useCallback(() => go(1), [go]);
  const replay = useCallback(() => setPlace({ index: 0, forward: false }), []);

  // The clock of the slide on screen, and which slide that is. It stands still
  // while a finger is on the slide and while nobody is watching.
  const progress = useSharedValue(0);
  const playing = useSharedValue(0);
  const touchesRef = useRef(0);
  const pressingRef = useRef(false);
  const pullingRef = useRef(false);
  const watchedRef = useRef(!isAway(AppState.currentState));
  const run = useCallback(
    (from: number) => {
      if (slideMs === null || reading || !started) return;
      if (touchesRef.current > 0 || !watchedRef.current) return;
      progress.value = from;
      progress.value = withTiming(
        1,
        { duration: slideMs * (1 - from), easing: Easing.linear },
        (finished) => {
          if (finished) scheduleOnRN(next);
        },
      );
    },
    [next, progress, reading, slideMs, started],
  );
  const runRef = useRef(run);
  runRef.current = run;
  const slideMsRef = useRef(slideMs);
  slideMsRef.current = slideMs;

  // From the start on every slide, and again when a new window size lays it out
  // afresh. A touch on something in the last one ended with it.
  useEffect(() => {
    touchesRef.current = Number(pressingRef.current) + Number(pullingRef.current);
    cancelAnimation(progress);
    progress.value = 0;
    playing.value = index;
    run(0);
  }, [height, index, playing, progress, run, width]);

  const resume = useCallback(() => {
    const ms = slideMsRef.current;
    if (ms !== null) runRef.current(Math.min(progress.value, Math.max(0, 1 - LOOK_MS / ms)));
  }, [progress]);
  const hold = useCallback(() => {
    touchesRef.current += 1;
    cancelAnimation(progress);
  }, [progress]);
  const release = useCallback(() => {
    touchesRef.current = Math.max(0, touchesRef.current - 1);
    resume();
  }, [resume]);

  // Away, or behind the app lock. The lock's own sheet sends the app away and back
  // again, so only the last way back starts the clock.
  useEffect(() => {
    let trip = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const subscription = AppState.addEventListener('change', (state) => {
      trip += 1;
      clearTimeout(timer);
      if (isAway(state)) {
        watchedRef.current = false;
        cancelAnimation(progress);
        return;
      }
      const thisTrip = trip;
      timer = setTimeout(() => {
        void whenAppUnlocked().then(() => {
          if (thisTrip !== trip) return;
          watchedRef.current = true;
          resume();
        });
      }, LOCK_MS);
    });
    return () => {
      trip += 1;
      clearTimeout(timer);
      subscription.remove();
    };
  }, [progress, resume]);
  const haptic = useCallback((kind: HapticKind) => {
    if (watchedRef.current) void triggerHaptic(kind);
  }, []);

  useEffect(() => {
    trackEvent(AnalyticsEvents.YEAR_RECAP_OPENED, { source });
  }, [source]);
  const finishedRef = useRef(false);
  useEffect(() => {
    if (slide !== 'share' || finishedRef.current) return;
    finishedRef.current = true;
    trackEvent(AnalyticsEvents.YEAR_RECAP_FINISHED, { source });
  }, [slide, source]);

  // A control inside a slide takes the touch before the story sees the tap.
  const claimedUntilRef = useRef(0);
  const claimTouch = useCallback(() => {
    claimedUntilRef.current = Date.now() + CLAIM_MS;
  }, []);
  const handleTap = useCallback(
    (x: number) => {
      if (Date.now() < claimedUntilRef.current) return;
      go(x < width * BACK_ZONE ? -1 : 1);
    },
    [go, width],
  );

  const closedRef = useRef(false);
  const close = useCallback(() => {
    // Once: a second one would close the screen underneath.
    if (closedRef.current) return;
    closedRef.current = true;
    onClose();
  }, [onClose]);

  const pulled = useSharedValue(0);
  const gesture = useMemo(() => {
    const tap = Gesture.Tap()
      .maxDuration(260)
      .maxDistance(14)
      .onEnd((event, success) => {
        if (success) scheduleOnRN(handleTap, event.x);
      });
    const press = Gesture.LongPress()
      .minDuration(260)
      .maxDistance(30)
      .onStart(() => {
        scheduleOnRN(startPress);
      })
      .onFinalize(() => {
        scheduleOnRN(endPress);
      });
    const pull = Gesture.Pan()
      .activeOffsetY(18)
      .failOffsetY(-18)
      .failOffsetX([-24, 24])
      .onStart(() => {
        scheduleOnRN(startPull);
      })
      .onUpdate((event) => {
        pulled.value = Math.max(0, event.translationY);
      })
      .onEnd((event, success) => {
        if (success && (event.translationY > 130 || event.velocityY > 900)) scheduleOnRN(close);
        else pulled.value = withSpring(0, { damping: 26, stiffness: 220, mass: 1 });
      })
      .onFinalize(() => {
        scheduleOnRN(endPull);
      });
    function startPress() {
      if (Date.now() < claimedUntilRef.current) return;
      pressingRef.current = true;
      hold();
    }
    function endPress() {
      if (!pressingRef.current) return;
      pressingRef.current = false;
      release();
    }
    function startPull() {
      pullingRef.current = true;
      hold();
    }
    function endPull() {
      if (!pullingRef.current) return;
      pullingRef.current = false;
      release();
    }
    return Gesture.Race(pull, press, tap);
  }, [close, handleTap, hold, pulled, release]);
  const pullStyle = useAnimatedStyle(() => ({
    borderRadius: Math.max(0, Math.min(44, pulled.value * 0.5)),
    transform: [
      { translateY: Math.max(0, pulled.value) * 0.7 },
      { scale: 1 - Math.min(0.12, pulled.value / 2600) },
    ],
  }));

  const story = useMemo<RecapStory>(
    () => ({
      stats,
      settings,
      stage,
      reduceMotion,
      reading,
      progress,
      next,
      replay,
      hold,
      release,
      claimTouch,
      haptic,
    }),
    [
      claimTouch,
      haptic,
      hold,
      next,
      progress,
      reading,
      reduceMotion,
      release,
      replay,
      settings,
      stage,
      stats,
    ],
  );

  // The bar and the status bar change ink when the hand is halfway round.
  const [chromeSlide, setChromeSlide] = useState(slide);
  useEffect(() => {
    const timer = setTimeout(() => setChromeSlide(slide), reduceMotion ? 0 : WIPE_MS / 2);
    return () => clearTimeout(timer);
  }, [reduceMotion, slide]);
  const ink = skyInk(chromeSlide);

  return (
    // Every pixel here is the user's money, drawn mostly outside `Text`, so the
    // whole story is painted over in session replays.
    <View {...REPLAY_PRIVATE} style={styles.screen}>
      <StatusBar style={RECAP_SKIES[chromeSlide].ink === 'light' ? 'light' : 'dark'} animated />
      <Animated.View style={[styles.stage, pullStyle]}>
        <SkyCanvas
          slide={slide}
          forward={forward}
          width={width}
          height={height}
          reduceMotion={reduceMotion}
        />
        <RecapSheetsContext.Provider value={sheets}>
          <RecapStoryContext.Provider value={story}>
            <GestureDetector gesture={gesture}>
              <View style={StyleSheet.absoluteFill} collapsable={false}>
                {started ? (
                  <Animated.View
                    // A new window size lays the slide out again from the start.
                    key={`${slide}:${width}x${height}`}
                    exiting={FadeOut.duration(140)}
                    style={StyleSheet.absoluteFill}
                  >
                    <Slide />
                  </Animated.View>
                ) : null}
              </View>
            </GestureDetector>
          </RecapStoryContext.Provider>
        </RecapSheetsContext.Provider>
        <StoryHeader
          count={slides.length}
          index={index}
          progress={progress}
          playing={playing}
          waits={slideMs === null || reading}
          ink={ink}
          top={insets.top + 10}
          width={Math.min(width, 560)}
          onClose={close}
        />
        {reading ? (
          <View style={[styles.steps, { bottom: foot }]} pointerEvents="box-none">
            {index > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.previous')}
                onPress={() => go(-1)}
                style={styles.step}
              >
                <ChevronLeft size={26} color={ink} strokeWidth={3} />
              </Pressable>
            ) : (
              <View />
            )}
            {index < slides.length - 1 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.next')}
                onPress={next}
                style={styles.step}
              >
                <ChevronRight size={26} color={ink} strokeWidth={3} />
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#150C3C' },
  stage: { flex: 1, overflow: 'hidden' },
  steps: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  step: {
    width: STEP,
    height: STEP,
    borderRadius: STEP / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
});
