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
import { Gesture, GestureDetector, type GestureType } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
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
import { markWrappedOpened } from '~/services/wrappedOpened';

import { StoryHeader } from '../components/StoryHeader';
import { SETTLE } from '../hooks/useEntrance';
import { useWrappedTelling } from '../hooks/useWrapped';
import { useWrappedFont } from '../hooks/useWrappedFont';
import { INK } from '../lib/palette';
import { storySlides, WRAPPED_SLIDES, type WrappedSlideId } from '../lib/wrappedSlides';
import type { WrappedUnit } from '../lib/wrappedStats';
import { BiggestSlide } from '../slides/BiggestSlide';
import { CardSlide } from '../slides/CardSlide';
import { CoverSlide } from '../slides/CoverSlide';
import { DaysSlide } from '../slides/DaysSlide';
import { MonthsSlide } from '../slides/MonthsSlide';
import { OftenSlide } from '../slides/OftenSlide';
import { PaidSlide } from '../slides/PaidSlide';
import { SplitSlide } from '../slides/SplitSlide';
import { TotalSlide } from '../slides/TotalSlide';
import { WorthSlide } from '../slides/WorthSlide';
import { SHEET_MS, type WrappedStage, type WrappedStory, WrappedStoryContext } from '../story';

const SLIDES: Record<WrappedSlideId, React.ComponentType> = {
  cover: CoverSlide,
  total: TotalSlide,
  months: MonthsSlide,
  split: SplitSlide,
  often: OftenSlide,
  biggest: BiggestSlide,
  worth: WorthSlide,
  paid: PaidSlide,
  days: DaysSlide,
  card: CardSlide,
};

/** After playing with a slide, the least time left on it. */
const LOOK_MS = 3500;
/** Taps on this share of the left edge go back. */
const BACK_ZONE = 0.3;
const CLAIM_MS = 500;
/** The app lock covers the screen a moment after the app is back. */
const LOCK_MS = 300;
const isAway = (state?: string | null) => state === 'inactive' || state === 'background';
const HEADER_HEIGHT = 36;
const STEP = 52;
/** The sheet the posters were drawn on, and the margin beside their type. */
const SHEET = { width: 393, height: 852, margin: 20 } as const;
/** Windows wider than this set the type in a column of poster proportions. */
const WIDE = 600;

interface Place {
  index: number;
  forward: boolean;
  visit: number;
  under: { index: number; visit: number } | null;
}

function moved(place: Place, index: number, count: number): Place {
  if (index < 0 || index >= count) return place;
  return {
    index,
    forward: index > place.index,
    visit: place.visit + 1,
    under: { index: place.index, visit: place.visit },
  };
}

interface WrappedScreenProps {
  year: number;
  onClose: () => void;
}

/**
 * The year as a set of posters that play by themselves. Tap to move on, tap the left
 * edge to go back, hold to pause, pull down to leave.
 */
export function WrappedScreen({ year, onClose }: WrappedScreenProps) {
  const { settings } = useApp();
  const latest = useWrappedTelling(year);
  // Told from one snapshot: a sync landing mid-story must not change its numbers.
  const [telling] = useState(latest);
  const [slides] = useState(() => storySlides(telling));
  const [unit, setUnit] = useState<WrappedUnit>('money');
  const inHours = unit === 'hours' && telling.hours !== null;
  const stats = (inHours && telling.hours) || telling.money;
  const other = inHours ? telling.money : telling.hours;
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
  const still = useReducedMotion() || reading;

  // `visit` tells two showings of one slide apart, so each plays from the start.
  // `under` is the slide before, which stays put until the new one has covered it.
  const [{ index, forward, visit, under }, setPlace] = useState<Place>({
    index: 0,
    forward: true,
    visit: 0,
    under: null,
  });
  const slide = slides[index];
  const slideMs = WRAPPED_SLIDES[slide].ms;
  const lettered = useWrappedFont();
  const started = readerOn !== null && lettered;

  // The Previous and Next buttons of a screen reader stand under the slide.
  const foot = Math.max(insets.bottom, 16) + 6;
  const stage = useMemo<WrappedStage>(() => {
    const across = width - insets.left - insets.right;
    const wide = across >= WIDE;
    const u = Math.min(
      across / SHEET.width,
      (height - insets.top - insets.bottom) / (SHEET.height - 93),
      1.9,
    );
    const margin = SHEET.margin * u;
    const column = wide ? Math.min(across, SHEET.width * u) : across;
    return {
      width,
      height,
      top: insets.top + 8 + HEADER_HEIGHT + 16 * u,
      bottom: foot + (reading ? STEP + 8 : 0),
      left: insets.left + (across - column) / 2 + margin,
      measure: column - margin * 2,
      u,
    };
  }, [foot, height, insets, reading, width]);

  const go = useCallback(
    (step: 1 | -1) => setPlace((place) => moved(place, place.index + step, slides.length)),
    [slides.length],
  );
  /** Time is up on one showing of a slide. A tap that got there first has already moved on. */
  const endVisit = useCallback(
    (ended: number) =>
      setPlace((place) =>
        place.visit === ended ? moved(place, place.index + 1, slides.length) : place,
      ),
    [slides.length],
  );
  const replay = useCallback(
    () => setPlace((place) => moved(place, 0, slides.length)),
    [slides.length],
  );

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
        {
          duration: slideMs * (1 - from),
          easing: Easing.linear,
          // This is the time to read a slide, not motion: with less motion asked
          // for it would end at once and run through the whole story.
          reduceMotion: ReduceMotion.Never,
        },
        (finished) => {
          if (finished) scheduleOnRN(endVisit, visit);
        },
      );
    },
    [endVisit, progress, reading, slideMs, started, visit],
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
    return () => cancelAnimation(progress);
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
    trackEvent(AnalyticsEvents.YEAR_WRAPPED_OPENED);
  }, []);
  const { appUserId } = settings;
  useEffect(() => markWrappedOpened(appUserId, year), [appUserId, year]);
  const finishedRef = useRef(false);
  useEffect(() => {
    if (slide !== 'card' || finishedRef.current) return;
    finishedRef.current = true;
    trackEvent(AnalyticsEvents.YEAR_WRAPPED_FINISHED);
  }, [slide]);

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
  const holdRef = useRef<GestureType | undefined>(undefined);
  const gesture = useMemo(() => {
    // A screen reader's own taps are not the story's: it has Previous and Next.
    const tap = Gesture.Tap()
      .enabled(!reading)
      .maxDuration(260)
      .maxDistance(14)
      .onEnd((event, success) => {
        if (success) scheduleOnRN(handleTap, event.x);
      });
    // Not on the last slide: it has no clock to stop, and a recognised hold takes
    // the touch away from its buttons.
    const press = Gesture.LongPress()
      .withRef(holdRef)
      .enabled(!reading && slideMs !== null)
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
  }, [close, handleTap, hold, pulled, reading, release, slideMs]);
  const pullStyle = useAnimatedStyle(() => ({
    borderRadius: Math.max(0, Math.min(44, pulled.value * 0.5)),
    transform: [
      { translateY: Math.max(0, pulled.value) * 0.7 },
      { scale: 1 - Math.min(0.12, pulled.value / 2600) },
    ],
  }));

  const story = useMemo<WrappedStory>(
    () => ({
      stats,
      other,
      setUnit,
      settings,
      stage,
      still,
      replay,
      hold,
      release,
      claimTouch,
      holdRef,
      haptic,
    }),
    [claimTouch, haptic, hold, other, release, replay, settings, stage, stats, still],
  );

  useEffect(() => {
    if (under === null) return undefined;
    const timer = setTimeout(
      // Only the one this was set for: a tap may have put another there since.
      () => setPlace((place) => (place.under === under ? { ...place, under: null } : place)),
      still ? 0 : SHEET_MS + 80,
    );
    return () => clearTimeout(timer);
  }, [still, under]);

  // The bar and the status bar change ink as the new sheet passes them.
  const [chromeSlide, setChromeSlide] = useState(slide);
  useEffect(() => {
    const timer = setTimeout(() => setChromeSlide(slide), still ? 0 : forward ? 170 : 20);
    return () => clearTimeout(timer);
  }, [forward, slide, still]);
  const { ink } = WRAPPED_SLIDES[chromeSlide];

  return (
    // Every shape here is the user's money, drawn mostly outside `Text`, so the
    // whole story is painted over in session replays.
    <View {...REPLAY_PRIVATE} style={styles.screen}>
      <StatusBar style={ink === INK.white ? 'light' : 'dark'} animated />
      <Animated.View style={[styles.stage, pullStyle]}>
        <WrappedStoryContext.Provider value={story}>
          <GestureDetector gesture={gesture}>
            <View style={styles.pile} collapsable={false}>
              {[under, { index, visit }].map((sheet) =>
                sheet === null || !started ? null : (
                  <Sheet
                    // A new window size lays the slide out again from the start.
                    key={`${sheet.visit}:${width}x${height}`}
                    slide={slides[sheet.index]}
                    from={
                      still || sheet.visit === 0 || sheet.visit !== visit
                        ? 0
                        : forward
                          ? height
                          : -height
                    }
                    hidden={sheet.visit !== visit}
                  />
                ),
              )}
            </View>
          </GestureDetector>
        </WrappedStoryContext.Provider>
        <StoryHeader
          count={slides.length}
          index={index}
          progress={progress}
          playing={playing}
          waits={slideMs === null || reading}
          ink={ink}
          top={insets.top + 8}
          left={stage.left}
          width={stage.measure}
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
                onPress={() => go(1)}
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

/** One poster, pushed in over the last: up from below, or down from above on the way back. */
function Sheet({ slide, from, hidden }: { slide: WrappedSlideId; from: number; hidden: boolean }) {
  const Slide = SLIDES[slide];
  const offset = useSharedValue(from);
  useEffect(() => {
    if (from !== 0) offset.value = withTiming(0, { duration: SHEET_MS, easing: SETTLE });
    // Once, as it comes in: `from` belongs to the step that brought it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
  return (
    <Animated.View
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      style={[styles.sheet, { backgroundColor: WRAPPED_SLIDES[slide].paper }, style]}
    >
      <Slide />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: INK.black },
  stage: { flex: 1, overflow: 'hidden' },
  pile: { flex: 1, backgroundColor: INK.red },
  sheet: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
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
    backgroundColor: 'rgba(128, 128, 128, 0.3)',
  },
});
