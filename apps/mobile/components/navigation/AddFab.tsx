import { Mic } from 'lucide-react-native';
import React, { useCallback, useRef } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlusIcon } from '~/components/icons/NavIcons';
import {
  FAB_HEIGHT,
  FAB_PILL,
  getFabWidth,
  getFloatingNavReservedInset,
  getSideRailFootGap,
  SIDE_RAIL_FAB_SLOT,
} from '~/components/navigation/floatingNav';
import { Text } from '~/components/ui/text';
import { spacing } from '~/constants/designSystem';
import { useResolvedTheme } from '~/context/ThemeContext';
import { TABLET_CONTENT_MAX_WIDTH, useDeviceLayout } from '~/hooks/useDeviceLayout';
import { usePressScale } from '~/hooks/usePressScale';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { NavPlacement } from '~/utils/adaptiveLayout';

interface AddFabButtonProps {
  onPress: () => void;
  onLongPress?: () => void;
  onLongPressEnd?: () => void;
  showVoiceHint?: boolean;
  compact?: boolean;
  accessibilityLabel?: string;
}

export const ADD_FAB_RIGHT_MARGIN = spacing.lg;
const FAB_RIGHT_MARGIN = ADD_FAB_RIGHT_MARGIN;

/** Keep both targets equal, including when just one translation is long. */
export function useFabWidth() {
  const { width } = useWindowDimensions();
  return getFabWidth(width, I18n.t('assistant.ask'), I18n.t('add_action.tab_add'));
}

export function AddFabButton({
  onPress,
  onLongPress,
  onLongPressEnd,
  showVoiceHint = false,
  compact = false,
  accessibilityLabel,
}: AddFabButtonProps) {
  const themeColors = useThemeColors();
  const fabWidth = useFabWidth();
  const foreground = useResolvedTheme() === 'dark' ? themeColors.background : '#FFFFFF';
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.92 });
  const longPressActiveRef = useRef(false);
  // Guards against a rapid double-fire of the press — on a cold start the JS
  // thread is busy and a single tap can register twice, opening two editors and
  // buzzing the haptic twice. Ignore a second press within a short window.
  const lastPressAtRef = useRef(0);

  const handlePress = useCallback(() => {
    // If a long-press just fired, suppress the synthetic onPress that
    // Pressable also emits when the finger lifts.
    if (longPressActiveRef.current) {
      longPressActiveRef.current = false;
      return;
    }
    const now = Date.now();
    if (now - lastPressAtRef.current < 500) return;
    lastPressAtRef.current = now;
    void triggerHaptic('medium');
    onPress();
  }, [onPress]);

  const handleLongPress = useCallback(() => {
    if (!onLongPress) return;
    longPressActiveRef.current = true;
    void triggerHaptic('warning');
    onLongPress();
  }, [onLongPress]);

  const handleLongPressEnd = useCallback(() => {
    if (longPressActiveRef.current) {
      // Reset BEFORE invoking onLongPressEnd so a synchronous re-press (or
      // the synthetic onPress that some Pressable variants emit on release)
      // sees a clean state. Leaving this true caused the next short tap to
      // be swallowed by handlePress's "suppress synthetic onPress" branch.
      longPressActiveRef.current = false;
      onLongPressEnd?.();
    }
  }, [onLongPressEnd]);

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        onLongPress={onLongPress ? handleLongPress : undefined}
        delayLongPress={350}
        onPressIn={handlePressIn}
        onPressOut={() => {
          handlePressOut();
          handleLongPressEnd();
        }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        className="flex-row items-center justify-center gap-1.5 px-2"
        style={[
          FAB_PILL,
          { backgroundColor: themeColors.primary, width: compact ? FAB_HEIGHT : fabWidth },
        ]}
      >
        {showVoiceHint ? (
          <Mic size={20} color={foreground} strokeWidth={2.4} />
        ) : (
          <PlusIcon size={compact ? 26 : 20} color={foreground} strokeWidth={2.8} />
        )}
        {!compact ? (
          <Text
            variant="bodyStrong"
            className="shrink"
            style={{ color: foreground }}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {I18n.t('add_action.tab_add')}
          </Text>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

interface AddFabProps extends AddFabButtonProps {
  /**
   * Where a top-aligned rail's pill ends (iPad), measured by the rail. The +
   * waits for it rather than guessing: Liquid Glass draws the pill longer
   * than its items add up to.
   */
  railPillEnd?: number | null;
}

/**
 * Distance from the bottom of the screen to just above the row the + and the
 * Today pill float in, over the tab bar. Home's activity circle sits here so
 * it covers neither. With the side rail it still clears the Today pill's row.
 */
export function getAboveFabRowInset(safeBottom: number, placement: NavPlacement = 'bottom') {
  return getFloatingNavReservedInset(safeBottom, placement) + FAB_HEIGHT + 10;
}

/** Gap between a top-aligned rail's pill and the + slot under it. */
const RAIL_FAB_GAP = 8;

export function AddFab({ railPillEnd, ...props }: AddFabProps) {
  const { bottom: safeBottom } = useSafeAreaInsets();
  const { isTablet, navPlacement, navEdge, navRailInset, navRailAlign } = useDeviceLayout();
  // Side rail: centred in the slot kept at the rail's foot (iPhone Duo) or
  // under its pill (iPad). Otherwise: above the bottom bar, at the content's
  // trailing edge.
  const isRail = navPlacement === 'side';
  const atRailTop = isRail && navRailAlign === 'top';
  if (atRailTop && railPillEnd == null) return null;
  const anchorStyle = isRail
    ? {
        [navEdge]: 0,
        width: navRailInset,
        height: SIDE_RAIL_FAB_SLOT,
        ...(atRailTop
          ? { top: (railPillEnd ?? 0) + RAIL_FAB_GAP }
          : { bottom: getSideRailFootGap(safeBottom) }),
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
      }
    : {
        left: 0,
        right: 0,
        bottom: getFloatingNavReservedInset(safeBottom),
      };

  return (
    <View pointerEvents="box-none" style={[{ position: 'absolute', zIndex: 10 }, anchorStyle]}>
      <View
        pointerEvents="box-none"
        style={[
          !isRail && {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            paddingRight: FAB_RIGHT_MARGIN,
          },
          !isRail &&
            isTablet && {
              maxWidth: TABLET_CONTENT_MAX_WIDTH,
              alignSelf: 'center',
              width: '100%',
            },
        ]}
      >
        <AddFabButton {...props} compact={isRail} />
      </View>
    </View>
  );
}
