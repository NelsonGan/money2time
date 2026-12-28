import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  type EasingFunction,
  type EasingFunctionFactory,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { useEntrance } from '../hooks/useEntrance';
import { useWrappedStory } from '../story';

/** Uncovers its children along one edge, the way a pen or a ruler gets there. */
export function Wipe({
  width,
  height,
  along = 'right',
  delay = 0,
  duration,
  easing,
  children,
}: {
  width: number;
  height: number;
  along?: 'right' | 'down';
  delay?: number;
  duration?: number;
  easing?: EasingFunction | EasingFunctionFactory;
  children: React.ReactNode;
}) {
  const { still } = useWrappedStory();
  const entrance = useEntrance(still, { delay, duration, easing });
  const style = useAnimatedStyle(() =>
    along === 'right'
      ? { width: width * entrance.value, height }
      : { width, height: height * entrance.value },
  );
  return (
    <View style={{ width, height }}>
      <Animated.View style={[styles.window, style]}>
        <View style={{ width, height }}>{children}</View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ window: { overflow: 'hidden' } });
