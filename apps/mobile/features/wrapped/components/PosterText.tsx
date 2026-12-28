import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { FONT } from '~/utils/fonts';

import { useEntrance } from '../hooks/useEntrance';
import {
  DISPLAY_FONT,
  type Face,
  type PosterLayout,
  SIGN_SCALE,
  signRuns,
} from '../lib/posterText';

const LINE_STAGGER = 70;

function lettering(face: Face, size: number, color: string) {
  return {
    color,
    fontSize: size,
    lineHeight: size * face.line,
    ...(face.display
      ? { fontFamily: DISPLAY_FONT }
      : { fontFamily: FONT.black, fontWeight: '900' as const }),
  };
}

/** A line of lettering, with any currency sign the display font lacks set beside it. */
export function lettersOf(line: string, face: Face, size: number): React.ReactNode {
  if (!face.display) return line;
  const runs = signRuns(line);
  if (!runs.some(({ sign }) => sign)) return line;
  return runs.map(({ text, sign }, index) =>
    sign ? (
      <Text
        key={index}
        style={{ fontFamily: FONT.black, fontWeight: '900', fontSize: size * SIGN_SCALE }}
      >
        {text}
      </Text>
    ) : (
      text
    ),
  );
}

/**
 * Poster lettering, laid out by `layOutPoster`. Takes up exactly `layout.height`,
 * from the top of the capitals to the last baseline, so it can be placed by eye.
 * Each line comes up out of its own baseline, unless `delay` is null.
 */
export function PosterText({
  layout,
  color,
  align = 'left',
  delay = null,
  still = false,
}: {
  layout: PosterLayout;
  color: string;
  align?: 'left' | 'center' | 'right';
  delay?: number | null;
  still?: boolean;
}) {
  const { size, lines, face, height } = layout;
  const box = size * face.line;
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={lines.join(' ')}
      style={{ height }}
    >
      {lines.map((line, index) => {
        const top = size * (face.cap - face.ascent + index * face.leading);
        const text = (
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={[styles.text, lettering(face, size, color), { textAlign: align }]}
          >
            {lettersOf(line, face, size)}
          </Text>
        );
        return (
          <View key={index} style={[styles.line, { top, height: box }]}>
            {delay === null ? (
              text
            ) : (
              <Rising delay={delay + index * LINE_STAGGER} distance={box} still={still}>
                {text}
              </Rising>
            )}
          </View>
        );
      })}
    </View>
  );
}

function Rising({
  delay,
  distance,
  still,
  children,
}: {
  delay: number;
  distance: number;
  still: boolean;
  children: React.ReactNode;
}) {
  const entrance = useEntrance(still, { delay });
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - entrance.value) * distance }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  // Wider than the measure, so a letter's overhang is not shaved off.
  line: { position: 'absolute', left: -6, right: -6, paddingHorizontal: 6, overflow: 'hidden' },
  text: { includeFontPadding: false },
});
