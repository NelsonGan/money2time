import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  SensorType,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedSensor,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { useResolvedTheme } from '~/context/ThemeContext';
import { NOTE_HEIGHT, THREAD, tiltOf } from '~/features/settings/lib/hourNote';

/** Once down the thread and once more, so it can slide without running out. */
const COLORS = [
  '#F3B3CF',
  '#C6B4F2',
  '#A6D3F2',
  '#B2E6C8',
  '#F6DFA0',
  '#F3B3CF',
  '#C6B4F2',
  '#A6D3F2',
  '#B2E6C8',
  '#F6DFA0',
  '#F3B3CF',
] as const;

/** Inside the note's inner frame. */
const INSET = 14.4;
const FOLLOW = { mass: 1, stiffness: 120, damping: 22 };

/**
 * Keeps `tilt` at how far the phone leans, -1 to 1. Rendered only while a note
 * is on screen, since the sensor runs as long as this is mounted.
 */
export function TiltSensor({ tilt }: { tilt: SharedValue<number> }) {
  const gravity = useAnimatedSensor(SensorType.GRAVITY);
  useAnimatedReaction(
    () => tiltOf(gravity.sensor.value),
    (now, before) => {
      if (now !== before) tilt.value = withSpring(now, FOLLOW);
    },
  );
  return null;
}

/** The security thread: a strip of foil whose colours slide as the phone is tilted. */
export function NoteFoil({ scale, tilt }: { scale: number; tilt?: SharedValue<number> }) {
  const isDark = useResolvedTheme() === 'dark';
  const height = (NOTE_HEIGHT - INSET * 2) * scale;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -height * (0.5 + (tilt?.value ?? 0) * 0.5) }],
  }));
  return (
    <View
      style={[
        styles.thread,
        {
          left: THREAD.x * scale,
          top: INSET * scale,
          width: THREAD.width * scale,
          height,
          opacity: isDark ? 0.6 : 0.85,
        },
      ]}
    >
      <Animated.View style={style}>
        <LinearGradient colors={COLORS} style={{ height: height * 2 }} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  thread: {
    position: 'absolute',
    overflow: 'hidden',
  },
});
