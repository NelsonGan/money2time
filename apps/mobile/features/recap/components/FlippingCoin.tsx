import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { CLAY, RECAP_ART } from '../lib/recapArt';
import { ClayArt, ClayClock } from './ClayClock';
import { HeavyText } from './RecapText';

const SLICES = 7;
const GOLD_EDGE = '#D98A12';
const PLUM_EDGE = '#5C303D';

/**
 * A thick coin that is money on one side and time on the other. `turn` is how
 * far it has flipped: whole numbers show the coin, halves the clock.
 */
export function FlippingCoin({
  size,
  symbol,
  turn,
  time,
}: {
  size: number;
  symbol: string;
  turn: SharedValue<number>;
  time: SharedValue<number>;
}) {
  const thickness = size * 0.15;
  const slices = useMemo(() => Array.from({ length: SLICES }, (_, index) => index), []);

  const coinStyle = useAnimatedStyle(() => {
    const angle = turn.value * Math.PI * 2;
    const facing = Math.cos(angle);
    return {
      opacity: facing > 0 ? 1 : 0,
      transform: [
        { translateX: (Math.sin(angle) * thickness) / 2 },
        { scaleX: Math.max(facing, 0.001) },
      ],
    };
  });
  const clockStyle = useAnimatedStyle(() => {
    const angle = turn.value * Math.PI * 2;
    const facing = -Math.cos(angle);
    return {
      opacity: facing > 0 ? 1 : 0,
      transform: [
        { translateX: (-Math.sin(angle) * thickness) / 2 },
        { scaleX: Math.max(facing, 0.001) },
      ],
    };
  });

  return (
    <View style={{ width: size, height: size }} pointerEvents="none">
      {slices.map((slice) => (
        <EdgeSlice key={slice} slice={slice} size={size} thickness={thickness} turn={turn} />
      ))}
      <Animated.View style={[StyleSheet.absoluteFill, coinStyle]}>
        <ClayArt source={RECAP_ART.coin} size={size} />
        <View style={[StyleSheet.absoluteFill, styles.symbol]}>
          <HeavyText
            size={size * (symbol.length > 2 ? 0.26 : 0.36)}
            color="#C97A0C"
            width={size * 0.7}
            style={styles.emboss}
          >
            {symbol}
          </HeavyText>
        </View>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, clockStyle]}>
        <ClayClock size={size} turn={time} />
      </Animated.View>
    </View>
  );
}

/** A disc somewhere through the coin's thickness, drawn from the far side forward. */
function EdgeSlice({
  slice,
  size,
  thickness,
  turn,
}: {
  slice: number;
  size: number;
  thickness: number;
  turn: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => {
    const angle = turn.value * Math.PI * 2;
    const facing = Math.cos(angle);
    const depth = (slice / (SLICES - 1) - 0.5) * (facing >= 0 ? 1 : -1);
    return {
      backgroundColor: depth > 0 ? GOLD_EDGE : PLUM_EDGE,
      transform: [
        { translateX: Math.sin(angle) * depth * thickness },
        // Never thinner than the step between slices, or light shows through.
        { scaleX: Math.max(Math.abs(facing), 0.036) },
      ],
    };
  });
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { borderRadius: size / 2, margin: size * 0.004 }, style]}
    />
  );
}

/** A small coin thrown out of the flip: `flight` runs 0 to 1. */
export function StrayCoin({
  size,
  flight,
  vx,
  vy,
  gravity,
  spin,
}: {
  size: number;
  flight: SharedValue<number>;
  vx: number;
  vy: number;
  gravity: number;
  spin: number;
}) {
  const style = useAnimatedStyle(() => {
    const t = flight.value;
    return {
      opacity: t <= 0.001 || t >= 0.999 ? 0 : 1,
      transform: [
        { translateX: vx * t },
        { translateY: vy * t + gravity * t * t },
        { rotate: `${spin * t * 40}deg` },
        { scaleX: Math.max(0.12, Math.abs(Math.cos(t * spin * 5 + spin))) },
      ],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', width: size, height: size }, style]}>
      <ClayArt source={RECAP_ART.coin} size={size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  symbol: { alignItems: 'center', justifyContent: 'center' },
  // Raised lettering: a light edge below the darker face of each letter.
  emboss: {
    textShadowColor: CLAY.cream,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 1,
  },
});
