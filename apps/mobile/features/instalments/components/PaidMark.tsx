import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Text } from '~/components/ui/text';
import { useResolvedTheme } from '~/context/ThemeContext';
import { I18n } from '~/lib/i18n';

import { inkGaps, STAMP_BOX } from '../lib/paymentCard';

const INK = { light: '#B4283C', dark: '#FF8E9B' };
const TILT = '-9deg';
const LAND = { mass: 0.7, stiffness: 420, damping: 22 };
const WORN = inkGaps(61, 60, STAMP_BOX * 3, STAMP_BOX);

/**
 * PAID, in red ink across a card with nothing left to pay. Lands with a thump
 * at `landsAt`, or is simply there on a card that was finished before.
 */
export function PaidMark({
  fontSize,
  paper,
  landsAt = null,
}: {
  fontSize: number;
  /** The card it is stamped on, which shows through the gaps in the ink. */
  paper: string;
  landsAt?: number | null;
}) {
  const reduceMotion = useReducedMotion();
  const ink = INK[useResolvedTheme()];
  const lands = landsAt !== null && !reduceMotion;
  const down = useSharedValue(lands ? 0 : 1);
  useEffect(() => {
    if (lands) down.value = withDelay(landsAt, withSpring(1, LAND));
  }, [down, lands, landsAt]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, down.value * 4),
    transform: [{ rotate: TILT }, { scale: 1.9 - 0.9 * down.value }],
  }));
  const word = I18n.t('instalments.status_paid').toLocaleUpperCase(I18n.locale);
  return (
    <Animated.View
      style={[
        styles.frame,
        {
          borderColor: ink,
          borderWidth: fontSize * 0.11,
          borderRadius: fontSize * 0.34,
          paddingHorizontal: fontSize * 0.42,
        },
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        className="font-extrabold"
        // Hindi and Thai reach further above and below their line.
        style={{
          color: ink,
          fontSize,
          lineHeight: fontSize * 1.55,
          letterSpacing: fontSize * 0.06,
        }}
      >
        {word}
      </Text>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${STAMP_BOX * 3} ${STAMP_BOX}`}
          preserveAspectRatio="xMidYMid slice"
        >
          <Path d={WORN} stroke={paper} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
        </Svg>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    overflow: 'hidden',
  },
});
