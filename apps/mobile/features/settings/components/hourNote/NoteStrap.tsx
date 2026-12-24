import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '~/components/ui/text';
import { useResolvedTheme } from '~/context/ThemeContext';
import type { CardStock } from '~/features/instalments/lib/paymentCard';
import { NOTE_HEIGHT, pileOf, STRAP } from '~/features/settings/lib/hourNote';
import { fitFontSize } from '~/utils/fitFontSize';

const DEEPEST = pileOf('year').depth;
const WRAP_MS = 220;
/** Paper is paper in both themes. Darker at its sides, where it bends away. */
const PAPER = {
  light: ['#EFE6D3', '#FFFCF3', '#FFFCF3', '#E9DFC9'],
  dark: ['#CFC5AF', '#E9E1CF', '#E9E1CF', '#C8BDA5'],
} as const;
const BENDS = [0, 0.16, 0.84, 1] as const;

/** The paper band round a bundle, with the hours in it. Drawn down over the top note. */
export function NoteStrap({
  label,
  stock,
  scale,
  depth,
  bundles,
  startsAt,
}: {
  /** "188h". */
  label: string;
  stock: CardStock;
  scale: number;
  /** How thick the pile is, in note units. */
  depth: SharedValue<number>;
  /** Each has its own strap, which show one under another at the pile's edge. */
  bundles: number;
  /** When it goes on, in ms from now, or null to be there at once. */
  startsAt: number | null;
}) {
  const theme = useResolvedTheme();
  const on = useSharedValue(startsAt === null ? 1 : 0);
  useEffect(() => {
    if (startsAt === null) {
      on.value = 1;
      return;
    }
    on.value = withDelay(
      startsAt,
      withTiming(1, { duration: WRAP_MS, easing: Easing.out(Easing.cubic) }),
    );
  }, [on, startsAt]);
  const style = useAnimatedStyle(() => ({
    height: (NOTE_HEIGHT + depth.value) * scale + 2,
    opacity: Math.min(1, on.value * 5),
    transform: [{ scaleY: 0.25 + 0.75 * on.value }],
  }));

  const width = STRAP.width * scale;
  // Dark stock has light ink, which does not show on light paper.
  const ink = theme === 'dark' ? stock.paper : stock.ink;
  const rule = [styles.rule, { backgroundColor: ink }];
  return (
    <Animated.View style={[styles.strap, { left: STRAP.x * scale, width }, style]}>
      <LinearGradient
        colors={PAPER[theme]}
        locations={BENDS}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Folded over the pile's edge, out of the light. */}
      <View style={[styles.fold, { top: NOTE_HEIGHT * scale + 1 }]}>
        {Array.from({ length: Math.max(0, bundles - 1) }, (_, index) => (
          <View
            key={index}
            style={[
              styles.crease,
              { top: ((index + 1) * DEEPEST * scale) / bundles, backgroundColor: ink },
            ]}
          />
        ))}
      </View>
      <View style={[styles.print, { height: NOTE_HEIGHT * scale }]}>
        <View style={rule} />
        <Text
          variant="title"
          numberOfLines={1}
          className="text-center leading-6"
          style={{ color: ink, fontSize: fitFontSize(label, width - 10, 17) }}
        >
          {label}
        </Text>
        <View style={rule} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  strap: {
    position: 'absolute',
    top: -1,
    overflow: 'hidden',
    transformOrigin: 'top',
    boxShadow: '0 0 7px rgba(58, 44, 24, 0.3)',
  },
  fold: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(58, 44, 24, 0.09)',
  },
  crease: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 0.8,
    opacity: 0.35,
  },
  print: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  rule: {
    width: '82%',
    height: 1.5,
    opacity: 0.5,
  },
});
