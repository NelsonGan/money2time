import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

import { Text } from '~/components/ui/text';
import { getThemeCssVars } from '~/constants/designSystem';
import { useResolvedTheme, useThemeColor } from '~/context/ThemeContext';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const LINE_HEIGHT = 1.24;
/** Each digit starts this long after the one before it, left to right. */
const STAGGER_MS = 38;
const ROLL = { mass: 1, stiffness: 150, damping: 19 };
const RESIZE = LinearTransition.duration(260);
/** Rough widths in em, enough to shrink a long amount to its row. */
const DIGIT_EM = 0.66;
const NARROW_EM = 0.3;
const WIDE_EM = 0.78;

interface RollingNumberProps {
  /** Already formatted: "RM1,204.50" or "12h 30m". Only 0 to 9 roll. */
  value: string;
  fontSize: number;
  /** The row it has to fit in. */
  maxWidth: number;
}

/** The page's background, solid and clear, for the digits to fade into. */
function usePageFade(): { solid: string; clear: string } {
  const theme = useResolvedTheme();
  const themeColor = useThemeColor();
  // The same variable `bg-background` reads ("40 35% 97%"), so no edge shows.
  const hsl = getThemeCssVars(themeColor, theme)['--background']!.split(' ').join(', ');
  return { solid: `hsl(${hsl})`, clear: `hsla(${hsl}, 0)` };
}

function isDigit(char: string): boolean {
  return char >= '0' && char <= '9';
}

function fittingSize(value: string, fontSize: number, maxWidth: number): number {
  let ems = 0;
  for (const char of value) {
    ems += isDigit(char) ? DIGIT_EM : /[\s.,'’:]/.test(char) ? NARROW_EM : WIDE_EM;
  }
  return Math.min(fontSize, Math.floor(maxWidth / Math.max(ems, 1)));
}

function RollingDigit({
  digit,
  index,
  fontSize,
  lineHeight,
}: {
  digit: number;
  index: number;
  fontSize: number;
  lineHeight: number;
}) {
  const reduceMotion = useReducedMotion();
  const position = useSharedValue(digit);

  useEffect(() => {
    position.value = reduceMotion ? digit : withDelay(index * STAGGER_MS, withSpring(digit, ROLL));
  }, [digit, index, position, reduceMotion]);

  const stripStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -position.value * lineHeight }],
  }));
  const textStyle = { fontSize, lineHeight, fontVariant: ['tabular-nums' as const] };

  return (
    <View style={{ height: lineHeight, overflow: 'hidden' }}>
      {/* Holds the column's width: tabular digits are all as wide as a 0. */}
      <Text variant="display" allowFontScaling={false} style={[textStyle, styles.sizer]}>
        0
      </Text>
      <Animated.View style={[styles.strip, stripStyle]}>
        {/* Each one placed, not stacked: a line drawn a hair taller than
            lineHeight would push every digit after it further off the row. */}
        {DIGITS.map((char, place) => (
          <Text
            key={char}
            variant="display"
            allowFontScaling={false}
            style={[textStyle, styles.digit, { top: place * lineHeight, height: lineHeight }]}
          >
            {char}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

/**
 * A headline figure whose digits roll to their new value like an odometer. The
 * rest of the text (symbol, separators, units) fades when it changes. It sits
 * straight on the page: the digits fade into the page's background.
 */
export const RollingNumber = React.memo(function RollingNumberImpl({
  value,
  fontSize: wantedSize,
  maxWidth,
}: RollingNumberProps) {
  const fontSize = fittingSize(value, wantedSize, maxWidth);
  const lineHeight = Math.round(fontSize * LINE_HEIGHT);
  const chars = [...value];
  const { solid, clear } = usePageFade();

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={value}
      style={[styles.row, { height: lineHeight }]}
    >
      {chars.map((char, index) => {
        // Counted from the end, so the cents stay the cents as the amount
        // gains or loses a digit in front.
        const place = chars.length - index;
        return isDigit(char) ? (
          <Animated.View
            key={`digit-${place}`}
            layout={RESIZE}
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(120)}
          >
            <RollingDigit
              digit={Number(char)}
              index={index}
              fontSize={fontSize}
              lineHeight={lineHeight}
            />
          </Animated.View>
        ) : (
          <Animated.View
            key={`${char}-${place}`}
            style={styles.still}
            layout={RESIZE}
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(120)}
          >
            <Text
              variant="display"
              allowFontScaling={false}
              style={{ fontSize, lineHeight, height: lineHeight }}
            >
              {char === ' ' ? '\u00A0' : char}
            </Text>
          </Animated.View>
        );
      })}
      <LinearGradient
        pointerEvents="none"
        colors={[solid, clear]}
        style={[styles.edge, { top: 0, height: lineHeight * 0.16 }]}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[clear, solid]}
        style={[styles.edge, { bottom: 0, height: lineHeight * 0.16 }]}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Over the fade: a comma hangs lower than any digit.
  still: {
    zIndex: 1,
  },
  sizer: {
    opacity: 0,
  },
  strip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  digit: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
  },
  edge: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
