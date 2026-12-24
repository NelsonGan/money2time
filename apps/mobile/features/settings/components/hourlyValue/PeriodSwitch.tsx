import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Text } from '~/components/ui/text';
import { type Period, PERIODS } from '~/features/settings/lib/hourlyValue';
import { triggerHaptic } from '~/services/haptics';
import { fitFontSize } from '~/utils/fitFontSize';

const PADDING = 4;
const HEIGHT = 46;
/** Kept clear at each side of a label. */
const TEXT_MARGIN = 5;
const SLIDE = { mass: 1, stiffness: 260, damping: 27 };

interface PeriodSwitchProps {
  period: Period;
  labels: Record<Period, string>;
  /** What each one pays, short enough for a quarter of the row. */
  amounts: Record<Period, string>;
  /** The same in full, to be read out. */
  exactAmounts: Record<Period, string>;
  width: number;
  onChange: (period: Period) => void;
}

/** An hour, a week, a month or a year of the user's work, each with what it pays. */
export function PeriodSwitch({
  period,
  labels,
  amounts,
  exactAmounts,
  width,
  onChange,
}: PeriodSwitchProps) {
  const reduceMotion = useReducedMotion();
  const segment = (width - PADDING * 2) / PERIODS.length;
  const place = PERIODS.indexOf(period) * segment;
  const x = useSharedValue(place);
  useEffect(() => {
    x.value = reduceMotion ? place : withSpring(place, SLIDE);
  }, [place, reduceMotion, x]);
  const markStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const heldStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -x.value }] }));

  const room = segment - TEXT_MARGIN * 2;
  // One size for all four, so they read as a set.
  const sizeOf = (texts: Record<Period, string>, largest: number) =>
    Math.min(...PERIODS.map((key) => fitFontSize(texts[key], room, largest)));
  const labelSize = sizeOf(labels, 13.5);
  const amountSize = sizeOf(amounts, 11.5);
  const print = (key: Period, isMarked: boolean) => (
    <>
      <Text
        variant="caption"
        numberOfLines={1}
        className={isMarked ? 'text-primary-foreground' : 'text-foreground'}
        style={{ fontSize: labelSize }}
      >
        {labels[key]}
      </Text>
      <Text
        numberOfLines={1}
        className={
          isMarked
            ? 'leading-[15px] text-primary-foreground/80'
            : 'leading-[15px] text-muted-foreground'
        }
        style={{ fontSize: amountSize }}
      >
        {amounts[key]}
      </Text>
    </>
  );

  return (
    <View
      accessibilityRole="tablist"
      className="flex-row rounded-[20px] bg-card shadow-soft"
      style={{ width, padding: PADDING }}
    >
      {PERIODS.map((key) => (
        <Pressable
          key={key}
          onPress={() => {
            if (key === period) return;
            void triggerHaptic('selection');
            onChange(key);
          }}
          accessibilityRole="tab"
          accessibilityState={{ selected: key === period }}
          accessibilityLabel={`${labels[key]}, ${exactAmounts[key]}`}
          style={[styles.segment, { width: segment }]}
        >
          {print(key, false)}
        </Pressable>
      ))}
      {/* The same labels again on the mark, held still as it slides, so each
          letter changes colour just where the mark covers it. */}
      <Animated.View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="rounded-2xl bg-primary"
        style={[styles.mark, { width: segment }, markStyle]}
      >
        <Animated.View style={[styles.held, { width: segment * PERIODS.length }, heldStyle]}>
          {PERIODS.map((key) => (
            <View key={key} style={[styles.segment, { width: segment }]}>
              {print(key, true)}
            </View>
          ))}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    position: 'absolute',
    top: PADDING,
    left: PADDING,
    height: HEIGHT,
    overflow: 'hidden',
  },
  held: {
    flexDirection: 'row',
  },
  segment: {
    height: HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
