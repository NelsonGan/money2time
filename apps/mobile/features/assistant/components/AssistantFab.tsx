import { ChevronLeft } from 'lucide-react-native';
import { useEffect, useMemo, useRef } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ClayIcon } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { ASSISTANT_FAB_SIZE } from '../lib/fabInset';
import { useAssistantPageFor } from '../lib/pages';
import {
  getAssistantPrefs,
  setAssistantPref,
  useAssistantPrefs,
  useAssistantPrefsLoaded,
} from '../lib/prefs';
import { type AssistantEntryContext, tabPage } from '../lib/suggestions';
import { isAssistantAvailable } from '../services/assistantApi';

export { ASSISTANT_FAB_SIZE };

/** How much of the button stays on screen when it is tucked away: a tab to pull it back. */
const TUCKED_SLIVER = 20;
/** Past either end a drag moves the button this fraction of the finger's travel. */
const RUBBER_BAND = 0.22;
/** Settles like a thrown sheet: quick, with a small overshoot, carrying the swipe's speed. */
const SPRING = { damping: 19, stiffness: 230, mass: 0.9 };

interface AssistantFabProps {
  /** The main page the button sits on. */
  tab: string;
  /**
   * Room between the button and the screen's trailing edge, when the button
   * sits against it: only then can it be swiped off screen.
   */
  edgeInset?: number;
  /** Opens the Assistant about this page; its questions show on the start screen. */
  onOpen: (context: AssistantEntryContext) => void;
  /**
   * Told while a finger is on a button that can be swiped, so a sideways pager
   * around it can hold still instead of taking the swipe.
   */
  onHoldChange?: (held: boolean) => void;
}

/**
 * The Assistant's way in from a main page: a small round button. Tapping it
 * opens the Assistant straight away with the page as its context. Swiping it
 * toward the edge tucks it away, like a stashed picture-in-picture video: it
 * springs off screen, leaving a sliver with a chevron (remembered). Swiping
 * the sliver back or tapping it brings the button out. Hidden when the person
 * turned it off in Assistant settings.
 */
export function AssistantFab({ tab, edgeInset, onOpen, onHoldChange }: AssistantFabProps) {
  const colors = useThemeColors();
  const prefs = useAssistantPrefs();
  const prefsLoaded = useAssistantPrefsLoaded();
  const registered = useAssistantPageFor(tab);
  // Built once per page, so the gesture below is not rebuilt on every render.
  const page = useMemo(() => registered ?? tabPage(tab), [registered, tab]);
  const visible = prefsLoaded && prefs.floatingButton && isAssistantAvailable() && !!page;
  const canTuck = edgeInset !== undefined;
  const tucked = canTuck && prefs.fabTucked;

  // How far the button has moved toward the edge: 0 out, `tuckDistance` with
  // only a sliver left on screen. The slot shrinks by as much, so a row beside
  // it widens. A drag can overshoot either end a little (rubber band).
  const tuckDistance = ASSISTANT_FAB_SIZE - TUCKED_SLIVER + (edgeInset ?? 0);
  const offset = useSharedValue(tucked ? tuckDistance : 0);
  // Where the button is heading, so the saved choice does not restart a throw.
  const target = useSharedValue(tucked ? tuckDistance : 0);
  const dragStart = useSharedValue(0);
  const pressed = useSharedValue(0);
  // Until it first shows (the saved settings still loading), it takes its
  // place without a spring, so a tucked button does not slide away on launch.
  const wasVisible = useRef(visible);
  useEffect(() => {
    const animate = wasVisible.current;
    wasVisible.current = visible;
    const next = tucked ? tuckDistance : 0;
    if (target.value === next) return;
    target.value = next;
    offset.value = animate ? withSpring(next, SPRING) : next;
  }, [offset, target, tuckDistance, tucked, visible]);

  const gesture = useMemo(() => {
    const setTucked = (value: boolean) => {
      // Let go where it was: nothing changes, so no tick.
      if (getAssistantPrefs().fabTucked === value) return;
      void triggerHaptic('light');
      setAssistantPref('fabTucked', value);
    };
    // Tucked, a tap pulls it back out; out, it opens the Assistant.
    const tapped = () => {
      if (tucked) {
        setTucked(false);
        return;
      }
      if (!page) return;
      void triggerHaptic('selection');
      onOpen({ ...page.context, questions: page.questions });
    };
    // A little extra room to grab the thin sliver when it is tucked.
    const hitSlop = { left: 12, top: 6, bottom: 6 };
    const pan = Gesture.Pan()
      .enabled(canTuck)
      .hitSlop(hitSlop)
      .activeOffsetX([-10, 10])
      .failOffsetY([-12, 12])
      .onBegin(() => {
        dragStart.value = offset.value;
        if (onHoldChange) scheduleOnRN(onHoldChange, true);
      })
      .onFinalize(() => {
        if (onHoldChange) scheduleOnRN(onHoldChange, false);
      })
      .onUpdate((event) => {
        const raw = dragStart.value + event.translationX;
        offset.value =
          raw < 0
            ? raw * RUBBER_BAND
            : raw > tuckDistance
              ? tuckDistance + (raw - tuckDistance) * RUBBER_BAND
              : raw;
      })
      .onEnd((event) => {
        // A flick decides; otherwise wherever it is let go, past halfway tucks.
        const tuck =
          event.velocityX > 350 || (event.velocityX > -350 && offset.value > tuckDistance / 2);
        const next = tuck ? tuckDistance : 0;
        target.value = next;
        offset.value = withSpring(next, { ...SPRING, velocity: event.velocityX });
        scheduleOnRN(setTucked, tuck);
      });
    const tap = Gesture.Tap()
      .hitSlop(hitSlop)
      .maxDistance(10)
      .onBegin(() => {
        pressed.value = withTiming(1, { duration: 90 });
      })
      .onFinalize(() => {
        pressed.value = withTiming(0, { duration: 140 });
      })
      .onEnd(() => {
        scheduleOnRN(tapped);
      });
    return Gesture.Race(pan, tap);
  }, [
    canTuck,
    dragStart,
    offset,
    onHoldChange,
    onOpen,
    page,
    pressed,
    target,
    tuckDistance,
    tucked,
  ]);

  // The slot follows the button between its two resting places; an overshoot
  // moves only the button, so a row beside it does not wobble.
  const slotStyle = useAnimatedStyle(() => ({
    width: ASSISTANT_FAB_SIZE - Math.min(tuckDistance, Math.max(0, offset.value)),
  }));
  const buttonStyle = useAnimatedStyle(() => {
    const overshoot = offset.value - Math.min(tuckDistance, Math.max(0, offset.value));
    return {
      transform: [{ translateX: overshoot }, { scale: 1 - pressed.value * 0.08 }],
    };
  });
  // Going away, the icon shrinks and fades; a chevron in the sliver left on
  // screen says it can be pulled back.
  const iconStyle = useAnimatedStyle(() => {
    const progress = interpolate(offset.value, [0, tuckDistance], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: interpolate(progress, [0, 0.6], [1, 0], Extrapolation.CLAMP),
      transform: [{ scale: 1 - progress * 0.35 }],
    };
  });
  const chevronStyle = useAnimatedStyle(() => {
    const progress = interpolate(offset.value, [0, tuckDistance], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: interpolate(progress, [0.55, 1], [0, 1], Extrapolation.CLAMP),
      transform: [{ translateX: interpolate(progress, [0.55, 1], [6, 0], Extrapolation.CLAMP) }],
    };
  });

  if (!visible || !page) return null;
  const openFromAccessibility = () => {
    void triggerHaptic('selection');
    onOpen({ ...page.context, questions: page.questions });
  };

  return (
    <Animated.View
      entering={ZoomIn.duration(180)}
      exiting={ZoomOut.duration(140)}
      style={[{ height: ASSISTANT_FAB_SIZE, overflow: 'visible' }, slotStyle]}
    >
      <GestureDetector gesture={gesture}>
        <Animated.View
          accessible
          accessibilityRole="button"
          accessibilityLabel={I18n.t('assistant.open')}
          // VoiceOver and TalkBack open it directly, tucked or not (the
          // sliver's centre can be off screen, out of reach of a simulated tap).
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'activate') openFromAccessibility();
          }}
          className="items-center justify-center rounded-full border border-border/40 bg-card"
          style={[
            {
              position: 'absolute',
              left: 0,
              top: 0,
              width: ASSISTANT_FAB_SIZE,
              height: ASSISTANT_FAB_SIZE,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.14,
              shadowRadius: 8,
              elevation: 5,
            },
            buttonStyle,
          ]}
        >
          <Animated.View style={iconStyle}>
            <ClayIcon name="ui/ask" size={32} flatSize={22} />
          </Animated.View>
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                left: 0,
                width: TUCKED_SLIVER,
                top: 0,
                bottom: 0,
                alignItems: 'center',
                justifyContent: 'center',
              },
              chevronStyle,
            ]}
          >
            <ChevronLeft size={18} strokeWidth={2.6} color={colors.textMuted} />
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
