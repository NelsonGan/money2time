import React, { useEffect, useMemo } from 'react';
import { Platform, StyleSheet, Text as RNText, type TextStyle, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { FONT } from '~/utils/fonts';

import {
  breakEvenly,
  layOutHeadline,
  LEADING,
  leadingOf,
  plainText,
  sizeToFit,
  SPACE,
} from '../lib/fitText';
import { useRecapStory } from '../story';

/** The recap's own voice: the heaviest cut, rounded where the system has it. */
const HEAVY_FONT: TextStyle = Platform.select<TextStyle>({
  ios: { fontFamily: 'ui-rounded', fontWeight: '900' },
  // The weight is for scripts Work Sans does not have, drawn in the system's font.
  default: { fontFamily: FONT.black, fontWeight: '900', includeFontPadding: false },
});

const WORD_SPRING = { damping: 15, stiffness: 190, mass: 0.7 } as const;
const WORD_STAGGER_MS = 55;
const OVERHANG = 0.06;
/** By then the clock hand has passed, so the ink sits on the sky it was picked for. */
const SKY_TURNED_MS = 430;

/** Heavy text on one line, or a few. */
export function HeavyText({
  children,
  size,
  color,
  style,
  lines = 1,
  width,
}: {
  children: string;
  size: number;
  color: string;
  style?: TextStyle;
  lines?: number;
  /** The room it has: it comes down in size to fit there. Without it, it is cut off. */
  width?: number;
}) {
  const leading = leadingOf(children);
  const fitted = width === undefined ? size : sizeToFit(children, size, width, lines);
  return (
    <RNText
      allowFontScaling={false}
      numberOfLines={lines}
      // Only iOS: Android's own shrinking drops the last word of text that fits.
      adjustsFontSizeToFit={Platform.OS === 'ios' && width !== undefined}
      minimumFontScale={0.6}
      style={[
        HEAVY_FONT,
        styles.centered,
        { fontSize: fitted, lineHeight: fitted * leading, color },
        // A taller line, but in the room the others take.
        leading > LEADING && { marginVertical: (fitted * (LEADING - leading)) / 2 },
        width !== undefined && { maxWidth: width },
        style,
      ]}
    >
      {width === undefined ? plainText(children) : breakEvenly(children, fitted, width, lines)}
    </RNText>
  );
}

/** A slide's headline: its words land one after another. */
export const Headline = React.memo(function HeadlineImpl({
  text,
  color,
  width,
  max = 42,
  lines = 2,
  delay = SKY_TURNED_MS,
}: {
  text: string;
  color: string;
  width: number;
  max?: number;
  lines?: number;
  delay?: number;
}) {
  const { reduceMotion } = useRecapStory();
  const layout = useMemo(
    () => layOutHeadline(text, width, { max, lines }),
    [lines, max, text, width],
  );
  const { size } = layout;
  const lineHeight = size * leadingOf(text);
  let order = 0;

  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={plainText(text)}
      style={[styles.headline, { width }]}
    >
      {/* A name too long for any line: small print, but all of it. */}
      {layout.rows === null ? (
        <HeavyText size={size} color={color} lines={lines + 1} width={width}>
          {text}
        </HeavyText>
      ) : null}
      {layout.rows?.map((row, line) => (
        <View key={line} style={styles.row}>
          {row.map((word, index) => {
            order += 1;
            return (
              <HeadlineWord
                key={`${order}:${word.text}`}
                word={word.text}
                gap={word.spaced && index > 0 ? size * SPACE : 0}
                size={size}
                lineHeight={lineHeight}
                color={color}
                delay={reduceMotion ? 0 : delay + (order - 1) * WORD_STAGGER_MS}
                still={reduceMotion}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
});

function HeadlineWord({
  word,
  gap,
  size,
  lineHeight,
  color,
  delay,
  still,
}: {
  word: string;
  /** The space before it. */
  gap: number;
  size: number;
  lineHeight: number;
  color: string;
  delay: number;
  still: boolean;
}) {
  const landed = useSharedValue(0);

  useEffect(() => {
    landed.value = withDelay(
      delay,
      still ? withTiming(1, { duration: 220 }) : withSpring(1, WORD_SPRING),
    );
  }, [delay, landed, still]);

  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, landed.value * 1.6),
    transform: still
      ? []
      : [
          { translateY: (1 - landed.value) * size * 0.9 },
          { rotate: `${(1 - landed.value) * 7}deg` },
          { scale: 0.7 + landed.value * 0.3 },
        ],
  }));

  return (
    <Animated.Text
      allowFontScaling={false}
      style={[
        HEAVY_FONT,
        styles.centered,
        { fontSize: size, lineHeight, color },
        // Text is cut off at its box: room for a round letter that leans out of it.
        { paddingHorizontal: size * OVERHANG, marginHorizontal: -size * OVERHANG },
        gap > 0 && { marginLeft: gap - size * OVERHANG },
        style,
      ]}
    >
      {word}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  centered: { textAlign: 'center' },
  headline: { alignSelf: 'center' },
  // Digits and letters can come from two fonts, which sit at their own heights.
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'baseline' },
});
