import React from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBottomNavMinimize } from '~/components/navigation/BottomNavMinimize';
import { FLOATING_NAV_HEIGHT, getFloatingNavBottomGap } from '~/components/navigation/floatingNav';
import {
  NAV_OVERLAY_Z_INDEX,
  NavItem,
  NavSurface,
  type TabNavProps,
  useTabPressHandler,
} from '~/components/navigation/NavChrome';
import type { TabName } from '~/components/navigation/navTabs';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';

export type { TabName };

const FLOATING_NAV_MARGIN_H = 20;
const FLOATING_NAV_MAX_WIDTH = 520;
// How far the bar shrinks/sinks when minimized on scroll.
const FLOATING_MINIMIZE_SCALE = 0.88;
const FLOATING_MINIMIZE_TRANSLATE_Y = 12;
const FLOATING_MINIMIZE_OPACITY = 0.8;
/** How far the bar's top edge drops when it is minimized (shrunk about its centre, then moved down). */
const FLOATING_MINIMIZE_TOP_DROP =
  (FLOATING_NAV_HEIGHT * (1 - FLOATING_MINIMIZE_SCALE)) / 2 + FLOATING_MINIMIZE_TRANSLATE_Y;

/**
 * For something floating just above the bottom bar: moves it down with the
 * bar's top edge as the bar minimizes on scroll, so the gap between them stays
 * the same. Does nothing with the side rail, or while `enabled` is false (it
 * stays attached either way, so turning it off puts the thing back in place).
 */
export function useFollowFloatingNavStyle(enabled = true) {
  const { minimizeProgress } = useBottomNavMinimize();
  const { navPlacement } = useDeviceLayout();
  const staticProgress = useSharedValue(0);
  const progress = minimizeProgress ?? staticProgress;
  const follows = enabled && navPlacement === 'bottom';
  return useAnimatedStyle(() => ({
    transform: [{ translateY: follows ? progress.value * FLOATING_MINIMIZE_TOP_DROP : 0 }],
  }));
}

export function BottomNav({ tabs, activeTab, onTabChange }: TabNavProps) {
  const { bottom: safeBottom } = useSafeAreaInsets();
  const { minimizeProgress } = useBottomNavMinimize();
  const staticProgress = useSharedValue(0);
  const progress = minimizeProgress ?? staticProgress;

  const minimizeStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: progress.value * FLOATING_MINIMIZE_TRANSLATE_Y },
      { scale: 1 - progress.value * (1 - FLOATING_MINIMIZE_SCALE) },
    ],
    opacity: 1 - progress.value * (1 - FLOATING_MINIMIZE_OPACITY),
  }));

  const handleTabPress = useTabPressHandler(onTabChange);
  const { isTablet } = useDeviceLayout();

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 items-center"
      style={{ bottom: getFloatingNavBottomGap(safeBottom), zIndex: NAV_OVERLAY_Z_INDEX }}
    >
      <Animated.View
        style={[
          minimizeStyle,
          {
            width: '100%',
            maxWidth: isTablet ? FLOATING_NAV_MAX_WIDTH : undefined,
            paddingHorizontal: FLOATING_NAV_MARGIN_H,
          },
        ]}
      >
        <NavSurface axis="horizontal" thickness={FLOATING_NAV_HEIGHT}>
          {tabs.map((tab) => (
            <NavItem
              key={tab}
              tab={tab}
              tabs={tabs}
              axis="horizontal"
              isActive={activeTab === tab}
              onPressTab={handleTabPress}
            />
          ))}
        </NavSurface>
      </Animated.View>
    </View>
  );
}
