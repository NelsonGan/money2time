import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { clayShadow } from '../lib/clay';
import { ART_PAD, CLAY, RECAP_ART } from '../lib/recapArt';

/** A clay part `size` across, its baked shadow spilling past the box. */
export function ClayArt({
  source,
  size,
  height = size,
  pad = ART_PAD,
}: {
  source: number;
  size: number;
  height?: number;
  pad?: number;
}) {
  return (
    <Image
      source={source}
      accessible={false}
      contentFit="fill"
      cachePolicy="memory-disk"
      transition={0}
      style={{
        position: 'absolute',
        width: size * pad,
        height: height * pad,
        left: (-size * (pad - 1)) / 2,
        top: (-height * (pad - 1)) / 2,
      }}
    />
  );
}

/** One hand, turning about the middle of its box. */
function Hand({
  length,
  thickness,
  turn,
  perTurn,
}: {
  length: number;
  thickness: number;
  turn: SharedValue<number>;
  /** Turns this hand makes for each 1 of `turn`. */
  perTurn: number;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.value * perTurn * 360}deg` }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.center, style]} pointerEvents="none">
      <View
        style={{
          width: thickness,
          height: length,
          borderRadius: thickness / 2,
          // Pivots inside its round end, not at the very tip of it.
          marginBottom: length - thickness,
          backgroundColor: CLAY.plum,
          boxShadow: clayShadow(thickness),
        }}
      />
    </Animated.View>
  );
}

/** Ten past ten, the way clocks are always drawn. */
export const CLOCK_REST = (10 + 1 / 6) / 12;

/** The clay clock. `turn` is the time: 1 is one full turn of the hour hand. */
export function ClayClock({ size, turn }: { size: number; turn: SharedValue<number> }) {
  const hub = size * 0.115;
  return (
    <View style={{ width: size, height: size }} pointerEvents="none">
      <ClayArt source={RECAP_ART.clock} size={size} />
      <Hand length={size * 0.24} thickness={size * 0.062} turn={turn} perTurn={1} />
      <Hand length={size * 0.335} thickness={size * 0.05} turn={turn} perTurn={12} />
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <View
          style={{
            width: hub,
            height: hub,
            borderRadius: hub / 2,
            backgroundColor: CLAY.plum,
            boxShadow: clayShadow(hub),
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
