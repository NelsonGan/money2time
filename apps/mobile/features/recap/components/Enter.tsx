import React, { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useRecapStory } from '../story';

const SPRINGS = {
  rise: { damping: 17, stiffness: 170, mass: 0.8 },
  pop: { damping: 11, stiffness: 210, mass: 0.7 },
  lift: { damping: 17, stiffness: 120, mass: 1 },
} as const;

/**
 * Brings its children in after `delay`, or at once without motion: rising into place, popping up from
 * nothing, or lifted in when they are too big to bounce.
 */
export function Enter({
  delay = 0,
  kind = 'rise',
  style,
  children,
}: {
  delay?: number;
  kind?: keyof typeof SPRINGS;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const { reduceMotion } = useRecapStory();
  const shown = useSharedValue(0);

  useEffect(() => {
    shown.value = reduceMotion
      ? withTiming(1, { duration: 220 })
      : withDelay(delay, withSpring(1, SPRINGS[kind]));
  }, [delay, kind, reduceMotion, shown]);

  const animated = useAnimatedStyle(() => {
    const t = shown.value;
    if (reduceMotion) return { opacity: t };
    if (kind === 'pop') {
      return { opacity: Math.min(1, t * 3), transform: [{ scale: Math.max(0, t) }] };
    }
    return kind === 'lift'
      ? {
          opacity: Math.min(1, t * 2),
          transform: [{ translateY: (1 - t) * 150 }, { scale: 0.8 + t * 0.2 }],
        }
      : { opacity: Math.min(1, t * 1.5), transform: [{ translateY: (1 - t) * 34 }] };
  });

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
