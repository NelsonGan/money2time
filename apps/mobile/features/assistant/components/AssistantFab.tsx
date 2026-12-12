import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { History } from 'lucide-react-native';
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Image,
  Keyboard,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  type TextInputInstance,
  useWindowDimensions,
  View,
  type ViewInstance,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  Easing,
  Extrapolation,
  FadeIn,
  interpolate,
  ReduceMotion,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { SideStripSafeArea } from '~/components/layout/AdaptiveFrames';
import { ClayIcon, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useIsFlatIcons } from '~/context/ThemeContext';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

import type { ChatAttachment } from '../lib/attachmentRules';
import { ASSISTANT_FAB_ROW_GAP, ASSISTANT_FAB_SIZE, useAssistantFabEnabled } from '../lib/fabInset';
import { type AssistantPage, useAssistantPageFor } from '../lib/pages';
import { getAssistantPrefs, setAssistantPref, useAssistantPrefs } from '../lib/prefs';
import { type AssistantEntryContext, tabPage } from '../lib/suggestions';
import { usePageQuestions } from '../lib/suggestionStore';
import { Composer, MAX_QUESTION } from './Composer';
import { QuestionList } from './QuestionList';

/** How much of the button stays on screen when it is tucked away: a tab to pull it back. */
const TUCKED_SLIVER = 30;
/** The Ask pill's width before it is first laid out (English, clay). */
const ESTIMATED_WIDTH = 92;
/** The clay pill's art, in three slices so it stretches to any label's width. */
const CLAY_PILL = {
  left: require('~/assets/assistant/ask-pill-left.png'),
  middle: require('~/assets/assistant/ask-pill-middle.png'),
  right: require('~/assets/assistant/ask-pill-right.png'),
};
/** The slices' pill body is 150 px tall: px to points at the button's height. */
const CLAY_PX = ASSISTANT_FAB_SIZE / 150;
/** Each cap: the pill's round end (half its height) and a sliver of its straight side. */
const CLAY_CAP_WIDTH = 80 * CLAY_PX;
/** The slices are 159 px tall: 2 px of margin above the body and its baked shadow below. */
const CLAY_ART_HEIGHT = 159 * CLAY_PX;
/** Where the art sits so its clay body exactly fills the button. */
const CLAY_ART_FRAME = {
  top: -2 * CLAY_PX,
  left: -2 * CLAY_PX,
  right: -2 * CLAY_PX,
  height: CLAY_ART_HEIGHT,
};
/** The label on cream clay, in both themes: the clay is not tinted, so neither is its text. */
const CLAY_LABEL_COLOR = '#4A3424';
/** Past either end a drag moves the button this fraction of the finger's travel. */
const RUBBER_BAND = 0.22;
/** Settles like a thrown sheet: quick, with a small overshoot, carrying the swipe's speed. */
const SPRING = { damping: 19, stiffness: 230, mass: 0.9 };
/** Room kept between the highest the button can be dragged and the safe area: the page's header. */
const TOP_CLEARANCE = 72;
/** Let go this close to its place above the tab bar, it settles back there. */
const LIFT_SNAP = 16;
/** How far a vertical flick carries the button, per point per second of speed. */
const LIFT_MOMENTUM = 0.08;
/** How far a finger moves on the button before it is a drag, not a tap. */
const DRAG_START = 10;

interface AssistantFabProps {
  /** The main page the button sits on. */
  tab: string;
  /**
   * Room between the button and the screen's left edge, when the button sits
   * against it: only then can it be swiped off screen.
   */
  edgeInset?: number;
  /**
   * Told while a finger is on a button that can be swiped, so a sideways pager
   * around it can hold still instead of taking the swipe.
   */
  onHoldChange?: (held: boolean) => void;
  /**
   * On a page outside the tab shell (an account's page): it shows with the
   * side rail too, which is not on screen there.
   */
  standalone?: boolean;
}

/**
 * The Assistant's way in from a main page: an "Ask" pill in the bottom-left
 * corner, as tall as the + across from it (soft clay, or a flat card with the
 * flat icon style). Tapping it opens a sheet with questions about what the
 * page shows and a box to ask something else about it, already focused with
 * the keyboard up; either opens the Assistant with the page as its context.
 * It can be dragged like a picture-in-picture video: up or down to any height
 * between the tab bar and the page's header, where it stays, and toward the
 * left edge to tuck it away, where it springs off screen leaving a tab with
 * the sparkle. Swiping the
 * sliver back or tapping it brings the button out. Both are remembered across
 * pages and launches. Hidden when the person turned it off in Assistant
 * settings, and with the side rail, which has the Assistant as an item.
 */
export function AssistantFab({ tab, edgeInset, onHoldChange, standalone }: AssistantFabProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const prefs = useAssistantPrefs();
  const { navPlacement } = useDeviceLayout();
  const visible = useAssistantFabEnabled() && (standalone || navPlacement !== 'side');
  const isFlat = useIsFlatIcons();
  const canTuck = edgeInset !== undefined;
  const tucked = canTuck && prefs.fabTucked;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const openSheet = useCallback(() => {
    void triggerHaptic('selection');
    navigation.navigate('Assistant', { sheetTab: tab });
  }, [navigation, tab]);

  // How far the button has moved toward the left edge: 0 out, `tuckDistance`
  // with only a sliver left on screen. The slot shrinks by as much, so a row
  // beside it widens. A drag can overshoot either end a little (rubber band).
  // The pill is as wide as its label, so it is measured once laid out.
  const [width, setWidth] = useState(ESTIMATED_WIDTH);
  const tuckDistance = width - TUCKED_SLIVER + (edgeInset ?? 0);
  const offset = useSharedValue(tucked ? tuckDistance : 0);
  // Where the button is heading, so the saved choice does not restart a throw.
  const target = useSharedValue(tucked ? tuckDistance : 0);
  const onButtonLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const next = Math.round(event.nativeEvent.layout.width);
      if (next === width) return;
      // Tucked, it moves to its new tuck at once: a new width is not a swipe.
      if (target.value > 0) {
        const nextTuck = next - TUCKED_SLIVER + (edgeInset ?? 0);
        target.value = nextTuck;
        offset.value = nextTuck;
      }
      setWidth(next);
    },
    [edgeInset, offset, target, width],
  );
  const dragStart = useSharedValue(0);
  // How far the button has been dragged up from its place in the row, and the
  // most it can go (measured once the row is laid out).
  const savedLift = Math.max(0, prefs.fabLift);
  const lift = useSharedValue(savedLift);
  const liftTarget = useSharedValue(savedLift);
  const liftStart = useSharedValue(0);
  const maxLift = useSharedValue(Number.MAX_SAFE_INTEGER);
  const slotRef = useRef<ViewInstance | null>(null);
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
  // Dragged on another page (or before a restart): go to the same height.
  useEffect(() => {
    const next = Math.min(savedLift, maxLift.value);
    if (liftTarget.value === next) return;
    liftTarget.value = next;
    lift.value = withSpring(next, SPRING);
  }, [lift, liftTarget, maxLift, savedLift]);
  const measureMaxLift = useCallback(() => {
    slotRef.current?.measureInWindow((_x, y) => {
      if (!y) return;
      maxLift.value = Math.max(0, y - insets.top - TOP_CLEARANCE);
      // A smaller screen or a higher row than where it was dragged: keep it below the header.
      if (lift.value > maxLift.value) {
        liftTarget.value = maxLift.value;
        lift.value = maxLift.value;
      }
    });
  }, [insets.top, lift, liftTarget, maxLift]);
  // The row moves without a new layout when the page beside it changes.
  useEffect(() => {
    const frame = requestAnimationFrame(measureMaxLift);
    return () => cancelAnimationFrame(frame);
  }, [measureMaxLift]);

  const gesture = useMemo(() => {
    const setLift = (value: number) => setAssistantPref('fabLift', value);
    const setTucked = (value: boolean) => {
      // Let go where it was: nothing changes, so no tick.
      if (getAssistantPrefs().fabTucked === value) return;
      void triggerHaptic('light');
      setAssistantPref('fabTucked', value);
    };
    // Tucked, a tap pulls it back out; out, it opens the sheet.
    const tapped = () => {
      if (tucked) {
        setTucked(false);
        return;
      }
      openSheet();
    };
    // A little extra room to grab the thin sliver when it is tucked.
    const hitSlop = { right: 12, top: 6, bottom: 6 };
    const pan = Gesture.Pan()
      .hitSlop(hitSlop)
      .activeOffsetY([-DRAG_START, DRAG_START])
      .onBegin(() => {
        dragStart.value = offset.value;
        liftStart.value = lift.value;
        if (onHoldChange) scheduleOnRN(onHoldChange, true);
      })
      .onFinalize(() => {
        if (onHoldChange) scheduleOnRN(onHoldChange, false);
      })
      .onUpdate((event) => {
        // Up is a higher lift, with a rubber band past the tab bar and the header.
        const rawLift = liftStart.value - event.translationY;
        lift.value =
          rawLift < 0
            ? rawLift * RUBBER_BAND
            : rawLift > maxLift.value
              ? maxLift.value + (rawLift - maxLift.value) * RUBBER_BAND
              : rawLift;
        if (!canTuck) return;
        // Toward the left edge is toward tucked.
        const raw = dragStart.value - event.translationX;
        offset.value =
          raw < 0
            ? raw * RUBBER_BAND
            : raw > tuckDistance
              ? tuckDistance + (raw - tuckDistance) * RUBBER_BAND
              : raw;
      })
      .onEnd((event) => {
        if (Math.abs(event.translationY) < DRAG_START) {
          // A sideways swipe: the height stays as it was.
          lift.value = withSpring(liftTarget.value, SPRING);
        } else {
          // It stays at the height it was let go at, carried a little by a
          // flick; close to its place in the row, it settles back there.
          const liftVelocity = -event.velocityY;
          const thrown = lift.value + liftVelocity * LIFT_MOMENTUM;
          const settled = Math.round(Math.min(maxLift.value, Math.max(0, thrown)));
          const nextLift = settled < LIFT_SNAP ? 0 : settled;
          liftTarget.value = nextLift;
          lift.value = withSpring(nextLift, { ...SPRING, velocity: liftVelocity });
          scheduleOnRN(setLift, nextLift);
        }
        if (!canTuck) return;
        // Sideways a flick decides; otherwise wherever it is let go, past halfway tucks.
        const velocity = -event.velocityX;
        const tuck = velocity > 350 || (velocity > -350 && offset.value > tuckDistance / 2);
        const next = tuck ? tuckDistance : 0;
        target.value = next;
        offset.value = withSpring(next, { ...SPRING, velocity });
        scheduleOnRN(setTucked, tuck);
      });
    // Where it cannot be tucked, a sideways swipe is left to the page (a pager).
    if (canTuck) pan.activeOffsetX([-DRAG_START, DRAG_START]);
    else pan.failOffsetX([-DRAG_START, DRAG_START]);
    const tap = Gesture.Tap()
      .hitSlop(hitSlop)
      .maxDistance(DRAG_START)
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
    lift,
    liftStart,
    liftTarget,
    maxLift,
    offset,
    onHoldChange,
    openSheet,
    pressed,
    target,
    tuckDistance,
    tucked,
  ]);

  // The slot follows the button between its two resting places, and gives
  // its room (and the gap after it) to the row once the button is lifted out
  // of it. An overshoot moves only the button, so the row does not wobble.
  const slotStyle = useAnimatedStyle(() => {
    const out = width - Math.min(tuckDistance, Math.max(0, offset.value));
    const lifted = interpolate(lift.value, [0, ASSISTANT_FAB_SIZE], [0, 1], Extrapolation.CLAMP);
    return { width: out * (1 - lifted), marginRight: -ASSISTANT_FAB_ROW_GAP * lifted };
  });
  const buttonStyle = useAnimatedStyle(() => {
    const out = width - Math.min(tuckDistance, Math.max(0, offset.value));
    const overshoot = offset.value - Math.min(tuckDistance, Math.max(0, offset.value));
    const lifted = interpolate(lift.value, [0, ASSISTANT_FAB_SIZE], [0, 1], Extrapolation.CLAMP);
    return {
      transform: [
        // Held where it was as the slot under it narrows.
        { translateX: out * lifted - overshoot },
        { translateY: -lift.value },
        { scale: 1 - pressed.value * 0.08 },
      ],
    };
  });
  // Going away, the label fades and slides off with the pill; the sparkle
  // settles into the round end left on screen, a tab to pull it back by.
  const labelStyle = useAnimatedStyle(() => {
    const progress = interpolate(offset.value, [0, tuckDistance], [0, 1], Extrapolation.CLAMP);
    return { opacity: interpolate(progress, [0, 0.5], [1, 0], Extrapolation.CLAMP) };
  });
  const tabStyle = useAnimatedStyle(() => {
    const progress = interpolate(offset.value, [0, tuckDistance], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: interpolate(progress, [0.6, 1], [0, 1], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(progress, [0.6, 1], [0.6, 1], Extrapolation.CLAMP) }],
    };
  });

  if (!visible) return null;
  return (
    <Animated.View
      ref={slotRef}
      onLayout={measureMaxLift}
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
            if (event.nativeEvent.actionName === 'activate') openSheet();
          }}
          onLayout={onButtonLayout}
          style={[
            {
              position: 'absolute',
              right: 0,
              top: 0,
              height: ASSISTANT_FAB_SIZE,
              borderRadius: ASSISTANT_FAB_SIZE / 2,
            },
            // Clay carries its own depth and baked shadow (a view shadow on
            // iOS would trace the art's square bounds); flat needs a card.
            isFlat
              ? {
                  backgroundColor: colors.card,
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: withColorAlpha(colors.border, 0.9),
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.12,
                  shadowRadius: 8,
                  elevation: 4,
                }
              : null,
            buttonStyle,
          ]}
        >
          {isFlat ? null : <ClayPill />}
          <Animated.View
            className="h-full flex-row items-center gap-1.5 pl-3.5 pr-[18px]"
            style={labelStyle}
          >
            <ClayIcon name="ui/sparkle" size={24} flatSize={19} />
            <Text
              variant="bodyStrong"
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={{ color: isFlat ? colors.text : CLAY_LABEL_COLOR }}
            >
              {I18n.t('assistant.button')}
            </Text>
          </Animated.View>
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                right: 2,
                width: TUCKED_SLIVER,
                top: 0,
                bottom: 0,
                alignItems: 'center',
                justifyContent: 'center',
              },
              tabStyle,
            ]}
          >
            <ClayIcon name="ui/sparkle" size={22} flatSize={18} />
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

/**
 * The Ask pill's soft-clay body: two round ends and a middle stretched between
 * them. The middle reaches a point under each end's straight inner edge, so
 * the ends' fractional widths leave no hairline seam between the slices.
 */
function ClayPill() {
  return (
    <View pointerEvents="none" style={[styles.clayPill, CLAY_ART_FRAME]}>
      <Image source={CLAY_PILL.left} style={styles.clayCap} />
      <Image source={CLAY_PILL.middle} resizeMode="stretch" style={styles.clayMiddle} />
      <Image source={CLAY_PILL.right} style={styles.clayCap} />
    </View>
  );
}

const styles = StyleSheet.create({
  clayPill: { position: 'absolute', flexDirection: 'row' },
  clayCap: { width: CLAY_CAP_WIDTH, height: CLAY_ART_HEIGHT },
  clayMiddle: { flex: 1, height: CLAY_ART_HEIGHT, marginHorizontal: -1 },
});

/** The page the questions are about, as a reply quote: "Breakdown · December 2026". */
function PageQuote({ context }: { context: AssistantEntryContext }) {
  const colors = useThemeColors();
  const title = [context.label, context.period].filter(Boolean).join(' · ');
  if (!title) return null;
  return (
    <View className="flex-row gap-3 rounded-2xl border border-border/45 bg-card py-3 pl-3 pr-4">
      <View
        className="w-[3px] self-stretch rounded-full"
        style={{ backgroundColor: colors.primary }}
      />
      <View className="min-w-0 shrink gap-0.5">
        <Text variant="bodyStrong" numberOfLines={1}>
          {title}
        </Text>
        {context.detail ? (
          <Text variant="body" tone="muted" numberOfLines={1} {...REPLAY_PRIVATE}>
            {context.detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** When the sheet focuses its box (if it is not focused yet): once it has slid in. */
const REFOCUS_MS = 350;
/** iOS can focus the box on mount. Android waits until the sheet is up. */
const FOCUS_ON_MOUNT = Platform.OS === 'ios';

/** The dim left between the status bar and the sheet at its tallest: a place to tap it closed. */
const SHEET_TOP_GAP = 44;

/** A small caps heading over a part of the sheet. */
function SectionLabel({ children }: { children: string }) {
  return (
    <Text variant="label" tone="muted" className="px-1">
      {children}
    </Text>
  );
}

/** What `tab` says it shows, else its tab's general questions, else just its name. */
function usePageFor(tab: string): AssistantPage {
  const registered = useAssistantPageFor(tab);
  return useMemo(
    () => registered ?? tabPage(tab) ?? { id: tab, context: { source: tab } },
    [registered, tab],
  );
}

const SHEET_EASING = Easing.bezier(0.32, 0.72, 0, 1);
const SHEET_RADIUS = 28;

/**
 * The transparent route is the sheet. Keep its bottom edge anchored as the
 * keyboard leaves, and grow from the last measured prompt to the full window.
 */
export function AssistantPageSheet({
  tab,
  expanded,
  renderChat,
}: {
  tab: string;
  expanded: boolean;
  renderChat: (close: () => void) => ReactNode;
}) {
  const { goBack } = useNavigation();
  const insets = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const column = useSheetColumnStyle();
  const keyboard = useReanimatedKeyboardAnimation();
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const expansion = useSharedValue(0);
  const promptSize = useSharedValue({ height, width });

  useEffect(() => {
    progress.set(
      withTiming(1, { duration: 320, easing: SHEET_EASING, reduceMotion: ReduceMotion.Never }),
    );
  }, [progress]);
  useEffect(() => {
    if (expanded) expansion.set(withTiming(1, { duration: 340, easing: Easing.out(Easing.cubic) }));
  }, [expanded, expansion]);

  const close = useCallback(() => {
    Keyboard.dismiss();
    progress.set(
      withTiming(
        0,
        { duration: 240, easing: SHEET_EASING, reduceMotion: ReduceMotion.Never },
        (finished) => {
          if (finished) scheduleOnRN(goBack);
        },
      ),
    );
  }, [goBack, progress]);
  useFocusEffect(
    useCallback(() => {
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        close();
        return true;
      });
      return () => back.remove();
    }, [close]),
  );

  const dim = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const panel = useAnimatedStyle(() => {
    const radius = SHEET_RADIUS * (1 - expansion.get());
    const distance = expanded ? height : promptSize.get().height;
    return {
      borderTopLeftRadius: radius,
      borderTopRightRadius: radius,
      opacity: reducedMotion ? progress.get() : 1,
      transform: [{ translateY: reducedMotion ? 0 : (1 - progress.get()) * distance }],
    };
  });
  const keyboardPad = useAnimatedStyle(() => ({
    paddingBottom: Math.max(
      insets.bottom + 16,
      -keyboard.height.value + 16 * keyboard.progress.value,
    ),
  }));

  return (
    <View className="flex-1 justify-end">
      <Animated.View style={[StyleSheet.absoluteFill, dim]}>
        <Pressable accessible={false} className="flex-1 bg-black/40" onPress={close} />
      </Animated.View>
      <Animated.View
        className="overflow-hidden bg-background"
        onLayout={
          expanded
            ? undefined
            : ({ nativeEvent: { layout } }) => {
                promptSize.set({ height: layout.height, width: layout.width });
              }
        }
        style={[
          expanded
            ? { alignSelf: 'center' }
            : [column, { maxHeight: height - insets.top - SHEET_TOP_GAP }],
          panel,
        ]}
      >
        {expanded ? (
          <ExpandingChat promptSize={promptSize} expansion={expansion}>
            {renderChat(close)}
          </ExpandingChat>
        ) : (
          <Animated.View className="shrink" style={keyboardPad}>
            <AssistantPrompt tab={tab} />
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

// Mount at the sheet's measured size. Applying the size after the chat has
// filled the window would flash a full page for one frame on Android.
function ExpandingChat({
  promptSize,
  expansion,
  children,
}: {
  promptSize: SharedValue<{ width: number; height: number }>;
  expansion: SharedValue<number>;
  children: ReactNode;
}) {
  const { width, height } = useWindowDimensions();
  const size = useAnimatedStyle(() => {
    const start = promptSize.get();
    const remaining = 1 - expansion.get();
    return {
      width: width - (width - start.width) * remaining,
      height: height - (height - start.height) * remaining,
    };
  });
  return (
    <Animated.View style={size} entering={FadeIn.duration(220)}>
      <SideStripSafeArea>{children}</SideStripSafeArea>
    </Animated.View>
  );
}

function AssistantPrompt({ tab }: { tab: string }) {
  const page = usePageFor(tab);
  // Checked for newer questions each time the sheet opens (at most every 15 minutes).
  // Page questions all wear the Assistant's icon, as they do on its screen.
  const catalogQuestions = usePageQuestions(page);
  const questions = useMemo(
    () => catalogQuestions.slice(0, 3).map((item) => ({ ...item, icon: 'ui/ask' as const })),
    [catalogQuestions],
  );
  const colors = useThemeColors();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'Assistant'>>();
  // Focus again if presenting the sheet interrupted the initial focus.
  const inputRef = useRef<TextInputInstance | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), REFOCUS_MS);
    return () => clearTimeout(timer);
  }, []);
  const ask = (question?: string, attachments?: ChatAttachment[]) => {
    void triggerHaptic('selection');
    Keyboard.dismiss();
    navigation.setParams({
      context: { ...page.context, questions: questions.map((item) => item.question) },
      question: question?.trim().slice(0, MAX_QUESTION) || undefined,
      attachments: attachments?.length ? attachments : undefined,
      // Each tap asks once, also in a chat that is already open.
      askedAt: Date.now(),
    });
  };
  const hasQuote = Boolean(page.context.label || page.context.period);
  const hasSuggestions = hasQuote || questions.length > 0;

  return (
    <>
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <View className="flex-row items-center gap-2.5 px-5 pb-3.5 pt-3">
        <ClayIcon name="settings/assistant" size={26} flatSize={20} />
        <Text variant="subheading" className="flex-1" accessibilityRole="header">
          {I18n.t('assistant.title')}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void triggerHaptic('selection');
            Keyboard.dismiss();
            navigation.replace('AssistantChats');
          }}
          hitSlop={8}
          className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5 active:opacity-60"
          style={{ backgroundColor: withColorAlpha(colors.text, 0.06) }}
        >
          <History size={15} color={colors.text} />
          <Text variant="caption" style={{ color: colors.text }}>
            {I18n.t('assistant.chats')}
          </Text>
        </Pressable>
      </View>
      <View
        className="mx-5"
        style={{
          height: StyleSheet.hairlineWidth,
          backgroundColor: withColorAlpha(colors.border, 0.9),
        }}
      />
      {hasSuggestions ? (
        <ScrollView
          style={{ flexShrink: 1 }}
          contentContainerClassName="gap-5 px-5 pt-4"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          alwaysBounceVertical={false}
        >
          {hasQuote ? (
            <View className="gap-2">
              <SectionLabel>{I18n.t('assistant.from_this_page')}</SectionLabel>
              <PageQuote context={page.context} />
            </View>
          ) : null}
          {questions.length ? (
            <View className="gap-2">
              <SectionLabel>{I18n.t('assistant.try_asking')}</SectionLabel>
              <QuestionList suggestions={questions} onPress={(question) => ask(question)} />
            </View>
          ) : null}
        </ScrollView>
      ) : null}
      <View className={hasSuggestions ? 'px-5 pt-5' : 'px-5 pt-4'}>
        {/* Ready to type: opening the sheet brings the keyboard up with it. */}
        <Composer
          autoFocus={FOCUS_ON_MOUNT}
          inputRef={inputRef}
          placeholder={I18n.t('assistant.page_placeholder')}
          onSend={(question, attachments) => {
            if (!question.trim() && !attachments.length) return false;
            ask(question, attachments);
            return true;
          }}
        />
      </View>
    </>
  );
}
