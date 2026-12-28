import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useEntrance } from '../hooks/useEntrance';
import { useWrappedStory } from '../story';

/** Fades its children in, for what is too small to make an entrance. */
export function Appear({
  delay = 0,
  style,
  children,
}: {
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const { still } = useWrappedStory();
  const entrance = useEntrance(still, { delay, duration: 500 });
  const fade = useAnimatedStyle(() => ({ opacity: entrance.value }));
  return <Animated.View style={[style, fade]}>{children}</Animated.View>;
}
