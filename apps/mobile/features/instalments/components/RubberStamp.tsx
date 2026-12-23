import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { stamperPose, type Strike, strikesLength } from '../lib/paymentCard';
import { RubberStampArt, STAMPER_FOOT, STAMPER_HEIGHT, STAMPER_WIDTH } from './RubberStampArt';

/** The rubber stamp coming down on every space of a run, then lifting away. */
export function RubberStamp({ strikes }: { strikes: readonly Strike[] }) {
  const reduceMotion = useReducedMotion();
  const length = strikesLength(strikes);
  const time = useSharedValue(0);
  useEffect(() => {
    time.value = 0;
    time.value = withTiming(length, { duration: length, easing: Easing.linear });
  }, [length, strikes, time]);
  const pose = useDerivedValue(() => stamperPose(strikes, time.value));
  const style = useAnimatedStyle(() => {
    const { x, y, opacity, tilt, press } = pose.value;
    return {
      opacity,
      transform: [
        { translateX: x - STAMPER_WIDTH / 2 },
        { translateY: y - STAMPER_FOOT },
        { rotate: `${tilt}deg` },
        { scaleY: 1 - press * 0.07 },
      ],
    };
  });
  if (reduceMotion || length === 0) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.stamp, style]}>
      <RubberStampArt />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stamp: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: STAMPER_WIDTH,
    height: STAMPER_HEIGHT,
    transformOrigin: 'bottom',
    zIndex: 5,
  },
});
