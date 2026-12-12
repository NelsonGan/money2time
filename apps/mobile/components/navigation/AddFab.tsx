import { Mic } from 'lucide-react-native';
import React, { useCallback, useRef } from 'react';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlusIcon } from '~/components/icons/NavIcons';
import {
  getFloatingNavReservedInset,
  getSideRailFootGap,
  SIDE_RAIL_FAB_SLOT,
} from '~/components/navigation/floatingNav';
import { ClayIcon } from '~/components/ui/ClayIcon';
import { spacing } from '~/constants/designSystem';
import { useIsFlatIcons } from '~/context/ThemeContext';
import { TABLET_CONTENT_MAX_WIDTH, useDeviceLayout } from '~/hooks/useDeviceLayout';
import { usePressScale } from '~/hooks/usePressScale';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import type { NavPlacement } from '~/utils/adaptiveLayout';

interface AddFabButtonProps {
  onPress: () => void;
  onLongPress?: () => void;
  onLongPressEnd?: () => void;
  showVoiceHint?: boolean;
  accessibilityLabel?: string;
}

/**
 * The clay +'s frame. Its disc is 109 of the art's 128 px tall, so on screen
 * it is the floating row's height: the same as the Assistant's Ask pill.
 */
export const ADD_FAB_SIZE = 56;
/** The flat +'s primary disc: the floating row's height, like the clay disc. */
const FLAT_FAB_SIZE = 48;
/** The clay disc's centre sits 60 px down its 128 px art: moved down onto the frame's. */
const CLAY_DISC_NUDGE = ADD_FAB_SIZE * (0.5 - 60 / 128);
/**
 * The floating row every main page has just above the tab bar's clearance:
 * the Assistant button's height. The + sits on its centre line, so the two
 * buttons line up across the screen and the Assistant button is at the same
 * height on every page, with or without a + beside it.
 */
export const FLOATING_ROW_HEIGHT = 48;
/** The + row's gap above the tab bar's clearance (negative: centred on the floating row). */
export const ADD_FAB_BOTTOM_GAP = (FLOATING_ROW_HEIGHT - ADD_FAB_SIZE) / 2;
const FAB_BOTTOM_GAP = ADD_FAB_BOTTOM_GAP;
export const ADD_FAB_RIGHT_MARGIN = spacing.lg;
const FAB_RIGHT_MARGIN = ADD_FAB_RIGHT_MARGIN;

export function AddFabButton({
  onPress,
  onLongPress,
  onLongPressEnd,
  showVoiceHint = false,
  accessibilityLabel,
}: AddFabButtonProps) {
  const themeColors = useThemeColors();
  const isFlat = useIsFlatIcons();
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
        // The clay + is the whole button: no primary disc behind it, since
        // the glyph already reads as a raised, three-dimensional object and
        // a solid circle underneath flattens it back into a plain icon. The
        // flat + is the opposite — a bare line glyph needs the disc and its
        // shadow to read as a button at all, so it gets both back.
        style={
          isFlat
            ? {
                width: FLAT_FAB_SIZE,
                height: FLAT_FAB_SIZE,
                // Centred in the clay frame the row's maths uses.
                margin: (ADD_FAB_SIZE - FLAT_FAB_SIZE) / 2,
                borderRadius: FLAT_FAB_SIZE / 2,
                backgroundColor: themeColors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.18,
                shadowRadius: 8,
                elevation: 6,
              }
            : {
                width: ADD_FAB_SIZE,
                height: ADD_FAB_SIZE,
                alignItems: 'center',
                justifyContent: 'center',
              }
        }
      >
        {/* No shadow style on the clay branch: iOS draws a view shadow from
                the layer's square bounds, not from the image's alpha, so a
                transparent PNG gets a grey rectangle behind it. The clay art
                already carries its own highlight and drop shadow. */}
        {isFlat ? (
          showVoiceHint ? (
            <>
              <Mic size={26} color="#FFFFFF" strokeWidth={2.4} />
              <View
                style={{
                  position: 'absolute',
                  right: 4,
                  bottom: 4,
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#FFFFFF',
                  borderWidth: 2,
                  borderColor: themeColors.primary,
                }}
              >
                <PlusIcon size={11} color={themeColors.primary} strokeWidth={3.6} />
              </View>
            </>
          ) : (
            <PlusIcon size={26} color="#FFFFFF" strokeWidth={2.8} />
          )
        ) : (
          <>
            <ClayIcon
              name="nav/add-active"
              size={ADD_FAB_SIZE}
              style={{ transform: [{ translateY: CLAY_DISC_NUDGE }] }}
            />
            {showVoiceHint ? (
              <View
                style={{
                  position: 'absolute',
                  right: 0,
                  bottom: 0,
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: themeColors.card,
                  borderWidth: 2,
                  borderColor: themeColors.primary,
                }}
              >
                <Mic size={12} color={themeColors.primary} strokeWidth={2.6} />
              </View>
            ) : null}
          </>
        )}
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
  return getFloatingNavReservedInset(safeBottom, placement) + FAB_BOTTOM_GAP + ADD_FAB_SIZE + 10;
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
        bottom: getFloatingNavReservedInset(safeBottom) + FAB_BOTTOM_GAP,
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
        <AddFabButton {...props} />
      </View>
    </View>
  );
}
