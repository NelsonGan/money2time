import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import {
  cancelAnimation,
  Easing,
  type SharedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { RECAP_SKIES } from '../lib/recapSky';
import { CLOCK_REST } from './ClayClock';

/** The cover's midnight sky, as a backdrop for the recap's way in. */
export function RecapNight({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  return (
    <LinearGradient
      colors={RECAP_SKIES.cover.stops}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={[styles.sky, style]}
    >
      {children}
    </LinearGradient>
  );
}

/** Time running past: the clock in the year goes round every few seconds. */
export function useRunningClock(everyMs = 4200): SharedValue<number> {
  const reduceMotion = useReducedMotion();
  const turn = useSharedValue(CLOCK_REST);
  useEffect(() => {
    if (reduceMotion) return undefined;
    turn.value = CLOCK_REST;
    turn.value = withRepeat(
      withDelay(
        everyMs * 0.4,
        withTiming(1 + CLOCK_REST, {
          duration: everyMs * 0.6,
          easing: Easing.inOut(Easing.cubic),
        }),
      ),
      -1,
    );
    return () => cancelAnimation(turn);
  }, [everyMs, reduceMotion, turn]);
  return turn;
}

const styles = StyleSheet.create({
  sky: { overflow: 'hidden' },
});
