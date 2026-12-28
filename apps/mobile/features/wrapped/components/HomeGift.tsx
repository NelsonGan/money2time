import { type NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ClayIcon } from '~/components/ui/ClayIcon';
import { springPresets } from '~/constants/motion';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { triggerHaptic } from '~/services/haptics';
import { openedWrappedYear, subscribeWrappedOpened } from '~/services/wrappedOpened';
import { cn } from '~/utils';

import { useWrappedYear } from '../hooks/useWrapped';
import { INK } from '../lib/palette';

const FIRST_HOP_MS = 900;
const HOP_EVERY_MS = 3600;

/** Wrapped's gift at the end of Home's header, for as long as its season lasts. */
export function HomeGift() {
  const year = useWrappedYear();
  return year === null ? null : <Gift year={year} />;
}

/**
 * Highlighted and hopping until this year's Wrapped has been opened, from here
 * or from Settings; after that a plain, still button like the ones beside it.
 */
function Gift({ year }: { year: number }) {
  const { settings } = useApp();
  const { appUserId } = settings;
  const colors = useThemeColors();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const opened = useSyncExternalStore(
    subscribeWrappedOpened,
    useCallback(() => openedWrappedYear(appUserId), [appUserId]),
  );
  // Still until the phone has said, so an opened gift never flashes at launch.
  const fresh = opened !== undefined && opened < year;
  const reduceMotion = useReducedMotion();
  const focused = useIsFocused();
  const moving = fresh && focused && !reduceMotion;

  const hop = useSharedValue(0);
  const tilt = useSharedValue(0);
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (!moving) return undefined;
    // One short run at a time, so nothing is animating in between.
    const run = () => {
      hop.value = withSequence(
        withTiming(-6, { duration: 170, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 150, easing: Easing.in(Easing.quad) }),
        withTiming(-3, { duration: 110, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 110, easing: Easing.in(Easing.quad) }),
      );
      tilt.value = withSequence(
        withTiming(-13, { duration: 100 }),
        withTiming(12, { duration: 130 }),
        withTiming(-9, { duration: 120 }),
        withTiming(6, { duration: 110 }),
        withSpring(0, springPresets.wobble),
      );
      pulse.value = 0;
      pulse.value = withDelay(
        120,
        withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }),
      );
    };
    const first = setTimeout(run, FIRST_HOP_MS);
    const timer = setInterval(run, HOP_EVERY_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      hop.value = withTiming(0, { duration: 120 });
      tilt.value = withTiming(0, { duration: 120 });
      pulse.value = 0;
    };
  }, [hop, moving, pulse, tilt]);

  const giftStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.value }, { rotate: `${tilt.value}deg` }],
  }));
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value === 0 ? 0 : (1 - pulse.value) * 0.55,
    transform: [{ scale: 1 + pulse.value * 0.5 }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={I18n.t('wrapped.title', { year })}
      testID="home-wrapped-gift"
      onPress={() => {
        void triggerHaptic('selection');
        navigation.navigate('YearWrapped', { year });
      }}
      className="h-10 w-10 items-center justify-center active:scale-95"
    >
      {fresh ? (
        <Animated.View pointerEvents="none" style={[styles.plate, styles.highlight, pulseStyle]} />
      ) : null}
      <Animated.View
        pointerEvents="none"
        className={cn('absolute inset-0 rounded-full', !fresh && 'border border-border/30 bg-card')}
        style={fresh ? styles.highlight : undefined}
      />
      <Animated.View style={giftStyle}>
        <ClayIcon
          name="settings/share-earn"
          size={26}
          flatSize={17}
          flatColor={fresh ? INK.black : colors.textMuted}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  plate: { ...StyleSheet.absoluteFill, borderRadius: 20 },
  highlight: { backgroundColor: INK.yellow },
});
