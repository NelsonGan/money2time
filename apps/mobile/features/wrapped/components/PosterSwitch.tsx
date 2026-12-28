import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';

import { FONT } from '~/utils/fonts';

import { INK } from '../lib/palette';

/**
 * A line of text with a switch, the whole line to tap. Not the system's `Switch`:
 * inside the story's gestures Android cancels its touch before it turns.
 */
export function PosterSwitch({
  label,
  value,
  onChange,
  u,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  /** One point on the sheet the posters were drawn on. */
  u: number;
}) {
  const knob = 22 * u;
  const place = useDerivedValue(() => withTiming(value ? knob : 0, { duration: 160 }));
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: place.value }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      hitSlop={{ top: 10, bottom: 6 }}
      onPress={() => onChange(!value)}
      style={styles.row}
    >
      <Text allowFontScaling={false} style={[styles.label, { fontSize: 17 * u }]}>
        {label}
      </Text>
      <View
        style={[
          styles.track,
          { width: knob * 2 + 8, height: knob + 8 },
          value && { backgroundColor: INK.red },
        ]}
      >
        <Animated.View style={[styles.knob, { width: knob, height: knob }, slide]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: INK.white, fontFamily: FONT.semibold, fontWeight: '600' },
  track: { borderWidth: 2, borderColor: INK.white, padding: 2 },
  knob: { backgroundColor: INK.white },
});
