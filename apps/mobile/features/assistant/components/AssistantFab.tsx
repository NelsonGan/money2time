import { useEffect, useMemo } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ClayIcon } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { ASSISTANT_FAB_SIZE } from '../lib/fabInset';
import { useAssistantPageFor } from '../lib/pages';
import { setAssistantPref, useAssistantPrefs, useAssistantPrefsLoaded } from '../lib/prefs';
import { type AssistantEntryContext, tabPage } from '../lib/suggestions';
import { isAssistantAvailable } from '../services/assistantApi';

export { ASSISTANT_FAB_SIZE };

const TUCK_TIMING = { duration: 220, easing: Easing.out(Easing.cubic) };

interface AssistantFabProps {
  /** The main page the button sits on. */
  tab: string;
  /**
   * Room between the button and the screen's trailing edge, when the button
   * sits against it: only then can it be swiped half off screen.
   */
  edgeInset?: number;
  /** Opens the Assistant about this page; its questions show on the start screen. */
  onOpen: (context: AssistantEntryContext) => void;
}

/**
 * The Assistant's way in from a main page: a small round button. Tapping it
 * opens the Assistant straight away with the page as its context. Swiping it
 * toward the edge tucks it half off screen (remembered); swiping back brings
 * it out. Hidden when the person turned it off in Assistant settings.
 */
export function AssistantFab({ tab, edgeInset, onOpen }: AssistantFabProps) {
  const prefs = useAssistantPrefs();
  const prefsLoaded = useAssistantPrefsLoaded();
  const registered = useAssistantPageFor(tab);
  const page = registered ?? tabPage(tab);
  const canTuck = edgeInset !== undefined;
  const tucked = canTuck && prefs.fabTucked;

  // How far the button has moved toward the edge: 0 out, `tuckDistance` half
  // off screen. The slot shrinks by as much, so a row beside it widens.
  const tuckDistance = ASSISTANT_FAB_SIZE / 2 + (edgeInset ?? 0);
  const offset = useSharedValue(tucked ? tuckDistance : 0);
  const dragStart = useSharedValue(0);
  const pressed = useSharedValue(0);
  useEffect(() => {
    offset.value = withTiming(tucked ? tuckDistance : 0, TUCK_TIMING);
  }, [offset, tuckDistance, tucked]);

  const gesture = useMemo(() => {
    const setTucked = (value: boolean) => {
      void triggerHaptic('selection');
      setAssistantPref('fabTucked', value);
    };
    const open = () => {
      if (!page) return;
      void triggerHaptic('selection');
      onOpen({ ...page.context, questions: page.questions });
    };
    const pan = Gesture.Pan()
      .enabled(canTuck)
      .activeOffsetX([-10, 10])
      .failOffsetY([-12, 12])
      .onBegin(() => {
        dragStart.value = offset.value;
      })
      .onUpdate((event) => {
        offset.value = Math.min(tuckDistance, Math.max(0, dragStart.value + event.translationX));
      })
      .onEnd((event) => {
        const tuck =
          event.velocityX > 400 || (event.velocityX > -400 && offset.value > tuckDistance / 2);
        offset.value = withTiming(tuck ? tuckDistance : 0, TUCK_TIMING);
        scheduleOnRN(setTucked, tuck);
      });
    const tap = Gesture.Tap()
      .maxDistance(10)
      .onBegin(() => {
        pressed.value = withTiming(1, { duration: 90 });
      })
      .onFinalize(() => {
        pressed.value = withTiming(0, { duration: 140 });
      })
      .onEnd(() => {
        scheduleOnRN(open);
      });
    return Gesture.Race(pan, tap);
  }, [canTuck, dragStart, offset, onOpen, page, pressed, tuckDistance]);

  const slotStyle = useAnimatedStyle(() => ({
    width: ASSISTANT_FAB_SIZE - offset.value,
  }));
  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.1 }],
  }));

  if (!prefsLoaded || !prefs.floatingButton || !isAssistantAvailable() || !page) return null;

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
          onAccessibilityTap={() => {
            onOpen({ ...page.context, questions: page.questions });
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
          <ClayIcon name="ui/ask" size={32} flatSize={22} />
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
