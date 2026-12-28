import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useEntrance } from '../hooks/useEntrance';
import { DISPLAY_FONT, type Face, faceOf, layOutPoster, textEms } from '../lib/posterText';
import { useWrappedStory } from '../story';
import { lettersOf, PosterText } from './PosterText';

const TURNS = 8;

/** A figure that rolls up to its value like the wheels of a counter, last wheel latest. */
export function RollingFigure({
  text,
  width,
  max,
  color,
  delay = 0,
}: {
  text: string;
  width: number;
  max: number;
  color: string;
  delay?: number;
}) {
  const { still } = useWrappedStory();
  const layout = layOutPoster(text, { width, max });
  const face = faceOf(text);
  if (!face.display || still) return <PosterText layout={layout} color={color} />;

  const { size, height } = layout;
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={text}
      style={[styles.wheels, { height }]}
    >
      {[...text].map((char, index) => (
        <Wheel
          key={index}
          char={char}
          width={textEms(char, true) * size}
          size={size}
          face={face}
          color={color}
          delay={delay + index * 90}
        />
      ))}
    </View>
  );
}

function Wheel({
  char,
  width,
  size,
  face,
  color,
  delay,
}: {
  char: string;
  width: number;
  size: number;
  face: Face;
  color: string;
  delay: number;
}) {
  const digit = /\d/.test(char) ? Number(char) : null;
  const strip =
    digit === null
      ? [char]
      : Array.from({ length: TURNS }, (_, index) => String((digit + index + 11 - TURNS) % 10));
  const entrance = useEntrance(false, { delay, duration: digit === null ? 500 : 1500 });
  // The window is as tall as a digit, so nothing rolls over the lines around it.
  // A comma hangs below the baseline and needs a taller one.
  const bleed = size * 0.012;
  const window = size * (digit === null ? face.cap + 0.2 : face.cap) + bleed * 2;
  const step = window * 1.12;
  const travel = digit === null ? 0 : step * (TURNS - 1);
  const style = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: digit === null ? (1 - entrance.value) * window : -entrance.value * travel,
      },
    ],
    // The first digit would stand there before its wheel turns.
    opacity: entrance.value > 0 ? 1 : 0,
  }));
  return (
    <View style={[styles.wheel, { width, height: window, marginTop: -bleed }]}>
      <Animated.View style={style}>
        {strip.map((letter, index) => (
          <Text
            key={index}
            allowFontScaling={false}
            style={[
              styles.letter,
              {
                color,
                fontSize: size,
                lineHeight: size * face.line,
                top: index * step + bleed - size * (face.ascent - face.cap),
              },
            ]}
          >
            {lettersOf(letter, face, size)}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wheels: { flexDirection: 'row' },
  wheel: { overflow: 'hidden' },
  // Wider than its wheel: a "4" rolling past a "1" must not wrap away.
  letter: {
    position: 'absolute',
    left: -40,
    right: -40,
    fontFamily: DISPLAY_FONT,
    includeFontPadding: false,
    textAlign: 'center',
  },
});
