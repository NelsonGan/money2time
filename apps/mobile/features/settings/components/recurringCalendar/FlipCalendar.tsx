import { makeImageFromView, Skia, type SkImage } from '@shopify/react-native-skia';
import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { triggerHaptic } from '~/services/haptics';

import type { CalendarPaper } from './calendarPaper';
import { CurlCanvas } from './CurlCanvas';
import { PadEdges, pageStyleOf } from './Pad';
import { curlPose, sheetFoot } from './pageCurl';
import { type PageTurn, PageTurnContext } from './pageTurn';

const TURN_MS = 860;
const TURN_EASING = Easing.bezier(0.34, 0.08, 0.5, 0.95);
/** What a let-go page still has to travel, timed by the distance left. */
const RELEASE_MS = 640;
const RELEASE_MIN_MS = 220;
const RELEASE_EASING = Easing.out(Easing.cubic);
const DRAG_START = 12;
/** A drag across this share of the page takes it as far as a finger can. */
const DRAG_SPAN = 0.78;
const DRAG_LIMIT = 0.86;
/** Where a turn starts: the sheet is still flat, about to lift. */
const LIFT_OFF = 0.07;
const COMMIT_PROGRESS = 0.3;
const COMMIT_VELOCITY = 450;
/** Where the sheet hides the headline above, so it can change behind it. */
const REVEAL_FORWARD = 0.72;
const REVEAL_BACK = 0.6;
const ARRIVAL_MS = 900;
/** Hidden pages wait out here rather than at opacity 0, to be photographed whole. */
const OFFSTAGE = 6000;
/** A page mounted only to be turned to needs a moment for its logos to load. */
const FRESH_PAGE_MS = 140;
/** Idle time before the pages a turn could start from are photographed ahead. */
const PHOTO_IDLE_MS = 450;
const PAGE_Z = 1000;

/** What the canvas holds while no page is pictured. Made by the first calendar shown. */
let blankImage: SkImage | null = null;
function blank(): SkImage {
  blankImage ??= Skia.Surface.Make(1, 1)!.makeImageSnapshot();
  return blankImage;
}

export interface FlipCalendarHandle {
  /** Turns to a month, however far; does nothing outside the range. */
  turnTo: (offset: number) => void;
}

interface FlipCalendarProps {
  ref?: React.Ref<FlipCalendarHandle>;
  paper: CalendarPaper;
  width: number;
  pageHeight: number;
  /** Room at each side and above for a turning sheet. */
  bleed: number;
  headroom: number;
  /** The month it opens on; `turnTo` moves it from there. */
  initialOffset: number;
  minOffset: number;
  maxOffset: number;
  touched: PageTurn['touched'];
  renderPage: (offset: number) => React.ReactNode;
  /** The month changes to `offset`: called mid-turn, once the sheet covers the headline. */
  onTurn: (offset: number) => void;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Keeps a page in its place: in view when it is the sheet or lies under it,
 * offstage otherwise. The real sheet stays up through its own turn, cut off
 * where the foot of the picture has got to. The picture covers it exactly, so a
 * picture that reaches the screen a frame late leaves no gap.
 */
function PageSlot({
  offset,
  turn,
  active,
  children,
}: {
  offset: number;
  turn: PageTurn;
  active: boolean;
  children: React.ReactNode;
}) {
  const { sheet, under, progress, imageOf, pageHeight, headroom } = turn;
  const lifted = useDerivedValue(() => {
    if (offset !== sheet.value || imageOf.value !== offset || progress.value === 0) return 0;
    return pageHeight - sheetFoot(curlPose(progress.value, pageHeight, headroom), pageHeight);
  });
  // The window slides up by what has lifted and the page back down in it, so
  // the page is cut from its foot without moving or laying out again.
  const windowStyle = useAnimatedStyle(() => {
    const shown = offset === under.value || offset === sheet.value;
    return { transform: [{ translateX: shown ? 0 : OFFSTAGE }, { translateY: -lifted.value }] };
  });
  const pageStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lifted.value }] }));
  return (
    <Animated.View
      style={[styles.slot, { zIndex: PAGE_Z - offset }, windowStyle]}
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
    >
      <Animated.View style={pageStyle}>{children}</Animated.View>
    </Animated.View>
  );
}

/**
 * A calendar whose pages turn over what binds them: by the arrows on a
 * page (`turnTo`) or under a finger, left for the next month and right for the
 * one before. The page that turns is a picture of the real one, taken as it
 * lifts, so whatever a page shows comes along.
 */
export function FlipCalendar({
  ref,
  paper,
  width,
  pageHeight,
  bleed,
  headroom,
  initialOffset,
  minOffset,
  maxOffset,
  touched,
  renderPage,
  onTurn,
}: FlipCalendarProps) {
  const reduceMotion = useReducedMotion();

  const [current, setCurrent] = useState(initialOffset);
  const [guest, setGuest] = useState<number | null>(null);
  const currentRef = useRef(initialOffset);
  /** The month `onTurn` last named. */
  const announcedRef = useRef(initialOffset);
  const busyRef = useRef(false);
  const queuedRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const pageViews = useRef(new Map<number, React.ComponentRef<typeof View>>());

  const sheet = useSharedValue(initialOffset);
  const under = useSharedValue(initialOffset + 1);
  const progress = useSharedValue(0);
  const forward = useSharedValue(true);
  const imageOf = useSharedValue<number | null>(null);
  const [noImage] = useState(blank);
  const image = useSharedValue<SkImage>(noImage);
  const arrival = useSharedValue(reduceMotion ? 1 : 0);
  /** Where a turn that will complete is going; null while a drag may still go back. */
  const landing = useSharedValue<number | null>(null);
  const dragging = useSharedValue(false);
  const dragProgress = useSharedValue(0);
  /** Which way the finger went: -1 left, for the next month, 1 right; 0 until it moves. */
  const pull = useSharedValue(0);
  const pullFrom = useSharedValue(0);
  /** The finger let go before the picture was ready: 1 turn, -1 go back, 0 still down. */
  const released = useSharedValue(0);

  const turn = useMemo<PageTurn>(
    () => ({
      sheet,
      under,
      progress,
      forward,
      imageOf,
      image,
      arrival,
      touched,
      pageHeight,
      headroom,
    }),
    [arrival, forward, headroom, image, imageOf, pageHeight, progress, sheet, touched, under],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    arrival.value = withTiming(1, { duration: reduceMotion ? 0 : ARRIVAL_MS });
  }, [arrival, reduceMotion]);

  const settled = useCallback(
    (offset: number) => {
      if (!mountedRef.current) return;
      currentRef.current = offset;
      setCurrent(offset);
      setGuest(null);
      busyRef.current = false;
      // A turn that ends in one frame (the app was in the background) never
      // passes the point where the headline changes.
      if (announcedRef.current !== offset) {
        announcedRef.current = offset;
        onTurn(offset);
      }
      const queued = queuedRef.current;
      queuedRef.current = null;
      if (queued !== null && queued !== offset) turnToRef.current(queued);
    },
    [onTurn],
  );

  /** Lays `offset` flat as the current page. */
  const rest = useCallback(
    (offset: number) => {
      'worklet';
      sheet.value = offset;
      under.value = offset + 1;
      progress.value = 0;
      imageOf.value = null;
      image.value = noImage;
      landing.value = null;
      dragging.value = false;
      released.value = 0;
      scheduleOnRN(settled, offset);
    },
    [dragging, image, imageOf, landing, noImage, progress, released, settled, sheet, under],
  );

  /** Plays the sheet on to where it lands, or back to where it came from. */
  const release = useCallback(
    (completes: boolean, timed: boolean) => {
      'worklet';
      dragging.value = false;
      const from = forward.value ? sheet.value : under.value;
      const to = forward.value ? under.value : sheet.value;
      const target = completes === forward.value ? 1 : 0;
      landing.value = completes ? to : null;
      const left = Math.abs(target - progress.value);
      progress.value = withTiming(
        target,
        timed
          ? { duration: TURN_MS, easing: TURN_EASING }
          : { duration: RELEASE_MIN_MS + RELEASE_MS * left, easing: RELEASE_EASING },
        (finished) => {
          if (finished) rest(completes ? to : from);
        },
      );
    },
    [dragging, forward, landing, progress, rest, sheet, under],
  );

  /** Changes whenever a page would look different, which outdates its picture. */
  const look = useMemo(
    () => ({ renderPage, paper, width, pageHeight }),
    [pageHeight, paper, renderPage, width],
  );
  const lookRef = useRef(look);
  lookRef.current = look;
  const pictures = useRef(new Map<number, { image: SkImage; look: object }>());

  const photograph = useCallback(async (offset: number): Promise<SkImage | null> => {
    const ready = pictures.current.get(offset);
    if (ready && ready.look === lookRef.current) return ready.image;
    const view = pageViews.current.get(offset);
    if (!view) return null;
    try {
      return await makeImageFromView({ current: view } as unknown as React.RefObject<number>);
    } catch {
      return null;
    }
  }, []);

  // A picture takes a few frames, which a finger would feel. So this page and
  // the one before it, the two that can become the sheet, are taken while idle.
  const arrivedRef = useRef(false);
  useEffect(() => {
    if (reduceMotion) return undefined;
    const timer = setTimeout(
      async () => {
        arrivedRef.current = true;
        const taken = new Map<number, { image: SkImage; look: object }>();
        for (const offset of [current, current - 1]) {
          if (busyRef.current || !mountedRef.current) return;
          const picture = await photograph(offset);
          if (picture) taken.set(offset, { image: picture, look });
        }
        pictures.current = taken;
        // Drawn once out of sight (see CurlCanvas), so the first turn does not
        // wait for the shader to compile and the picture to reach the GPU.
        const next = taken.get(current)?.image;
        if (next && !busyRef.current) image.value = next;
      },
      arrivedRef.current ? PHOTO_IDLE_MS : ARRIVAL_MS + PHOTO_IDLE_MS,
    );
    return () => clearTimeout(timer);
  }, [current, image, look, photograph, reduceMotion]);

  /** Without a picture (or with reduced motion) the month just changes. */
  const jump = useCallback(
    (offset: number) => {
      announcedRef.current = offset;
      onTurn(offset);
      scheduleOnUI(rest, offset);
    },
    [onTurn, rest],
  );

  const turnTo = useCallback(
    async (offset: number) => {
      const target = Math.min(maxOffset, Math.max(minOffset, offset));
      if (busyRef.current) {
        queuedRef.current = target;
        return;
      }
      const from = currentRef.current;
      if (target === from) return;
      busyRef.current = true;
      void triggerHaptic('light');
      if (reduceMotion) {
        jump(target);
        return;
      }
      const goesOn = target > from;
      const lifting = goesOn ? from : target;
      // A queued turn starts before the pages beside the new month are mounted.
      if (Math.abs(target - from) > 1 || !pageViews.current.has(lifting)) {
        setGuest(target);
        await wait(FRESH_PAGE_MS);
      }
      const picture = await photograph(lifting);
      if (!mountedRef.current) return;
      if (!picture) {
        jump(target);
        return;
      }
      scheduleOnUI(() => {
        'worklet';
        image.value = picture;
        imageOf.value = lifting;
        sheet.value = lifting;
        under.value = goesOn ? target : from;
        forward.value = goesOn;
        progress.value = goesOn ? LIFT_OFF : 1;
        release(true, true);
      });
    },
    [
      forward,
      image,
      imageOf,
      jump,
      maxOffset,
      minOffset,
      photograph,
      progress,
      reduceMotion,
      release,
      sheet,
      under,
    ],
  );
  const turnToRef = useRef(turnTo);
  turnToRef.current = turnTo;
  useImperativeHandle(ref, () => ({ turnTo: (offset) => void turnToRef.current(offset) }), []);

  /** A finger started pulling: fetch the sheet's picture, then hand it over. */
  const startDrag = useCallback(
    async (goesOn: boolean) => {
      const from = currentRef.current;
      const target = from + (goesOn ? 1 : -1);
      if (busyRef.current || target < minOffset || target > maxOffset) return;
      if (reduceMotion) {
        busyRef.current = true;
        jump(target);
        return;
      }
      busyRef.current = true;
      const picture = await photograph(goesOn ? from : target);
      if (!mountedRef.current) return;
      if (!picture) {
        jump(target);
        return;
      }
      scheduleOnUI(() => {
        'worklet';
        image.value = picture;
        imageOf.value = goesOn ? from : target;
        sheet.value = goesOn ? from : target;
        under.value = goesOn ? target : from;
        forward.value = goesOn;
        progress.value = goesOn ? dragProgress.value : 1 - dragProgress.value;
        dragging.value = true;
        if (released.value !== 0) release(released.value === 1, false);
      });
    },
    [
      dragProgress,
      dragging,
      forward,
      image,
      imageOf,
      jump,
      maxOffset,
      minOffset,
      photograph,
      progress,
      reduceMotion,
      release,
      released,
      sheet,
      under,
    ],
  );

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-DRAG_START, DRAG_START])
        .failOffsetY([-DRAG_START, DRAG_START])
        .onStart((event) => {
          if (dragging.value) return;
          released.value = 0;
          dragProgress.value = 0;
          pull.value = 0;
          // iOS counts from the touch, Android from here.
          pullFrom.value = event.translationX;
        })
        .onUpdate((event) => {
          if (pull.value === 0) {
            const moved = event.translationX || event.velocityX;
            if (moved === 0) return;
            pull.value = moved < 0 ? -1 : 1;
            scheduleOnRN(startDrag, moved < 0);
          }
          const pulled = (event.translationX - pullFrom.value) * pull.value;
          dragProgress.value =
            pulled > 0
              ? Math.min(
                  DRAG_LIMIT,
                  LIFT_OFF + (pulled / (width * DRAG_SPAN)) * (DRAG_LIMIT - LIFT_OFF),
                )
              : 0;
          if (dragging.value) {
            progress.value = forward.value ? dragProgress.value : 1 - dragProgress.value;
          }
        })
        .onEnd((event) => {
          const speed = event.velocityX * pull.value;
          const completes =
            speed > -COMMIT_VELOCITY &&
            (dragProgress.value > COMMIT_PROGRESS || speed > COMMIT_VELOCITY);
          released.value = completes ? 1 : -1;
          if (dragging.value) release(completes, false);
        }),
    [
      dragProgress,
      dragging,
      forward,
      progress,
      pull,
      pullFrom,
      release,
      released,
      startDrag,
      width,
    ],
  );

  // The headline and the list change while the sheet is in front of them.
  const announce = useCallback(
    (offset: number) => {
      void triggerHaptic('selection');
      announcedRef.current = offset;
      onTurn(offset);
    },
    [onTurn],
  );
  useAnimatedReaction(
    () => {
      if (landing.value === null) return null;
      const passed = forward.value
        ? progress.value >= REVEAL_FORWARD
        : progress.value <= REVEAL_BACK;
      return passed ? landing.value : null;
    },
    (offset, previous) => {
      if (offset !== null && offset !== previous) scheduleOnRN(announce, offset);
    },
  );

  const offsets = useMemo(() => {
    const wanted = new Set([current - 1, current, current + 1]);
    if (guest !== null) wanted.add(guest);
    return (
      [...wanted]
        // The shown page stays, even when a sync has just moved the range past it.
        .filter((offset) => offset === current || (offset >= minOffset && offset <= maxOffset))
        .sort((a, b) => a - b)
    );
  }, [current, guest, maxOffset, minOffset]);

  const page = { width, height: pageHeight };

  return (
    <PageTurnContext.Provider value={turn}>
      <GestureDetector gesture={pan}>
        <View style={{ width, height: pageHeight }}>
          <PadEdges paper={paper} height={pageHeight} />
          {offsets.map((offset) => (
            <PageSlot key={offset} offset={offset} turn={turn} active={offset === current}>
              <View
                ref={(view) => {
                  if (view) pageViews.current.set(offset, view);
                  else pageViews.current.delete(offset);
                }}
                collapsable={false}
                style={[pageStyleOf(paper), page]}
              >
                {renderPage(offset)}
              </View>
            </PageSlot>
          ))}
          <CurlCanvas turn={turn} width={width} bleed={bleed} paper={paper} />
        </View>
      </GestureDetector>
    </PageTurnContext.Provider>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
});
