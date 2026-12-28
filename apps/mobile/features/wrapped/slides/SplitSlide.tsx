import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';

import { PosterText } from '../components/PosterText';
import { useBeats } from '../hooks/useBeats';
import { useEntrance } from '../hooks/useEntrance';
import { INK } from '../lib/palette';
import { layOutPoster } from '../lib/posterText';
import { shareOut } from '../lib/shapes';
import { shortValue } from '../lib/wrappedFormat';
import { useWrappedStory } from '../story';

const BANDS = [
  { paper: INK.yellow, ink: INK.black },
  { paper: INK.red, ink: INK.white },
  { paper: INK.black, ink: INK.white },
  { paper: INK.pink, ink: INK.black },
  { paper: INK.blue, ink: INK.white },
  { paper: INK.white, ink: INK.black },
] as const;

const BAND_STEP = 150;

/** Bands as tall as their share, with names as big as their band lets them be. */
export function SplitSlide() {
  const { stage, stats, settings, still } = useWrappedStory();
  const { u, left, measure, height } = stage;
  const title = layOutPoster(
    I18n.t(stats.unit === 'hours' ? 'wrapped.split_hours' : 'wrapped.split_money'),
    {
      width: measure,
      max: 46 * u,
      lines: 2,
    },
  );
  const top = stage.top + title.height + 22 * u;
  useBeats([[300, 'light']]);

  // The last band runs under the home indicator; that strip is not part of its share.
  const room = height - top - stage.bottom;
  const least = 34 * u;
  const bands = stats.categories.slice(0, BANDS.length);
  const heights = shareOut(
    bands.map(({ value }) => value),
    room,
    least,
  );
  const tops = heights.map((_, index) =>
    heights.slice(0, index).reduce((sum, band) => sum + band, top),
  );

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={{ marginTop: stage.top, marginLeft: left, width: measure }}>
        <PosterText layout={title} color={INK.white} delay={0} still={still} />
      </View>
      {bands.map((band, index) => {
        const tall = heights[index];
        const { paper, ink } = BANDS[index];
        const value = layOutPoster(shortValue(band.value, stats.unit, settings), {
          width: measure * 0.3,
          max: 28 * u,
        });
        // Tall bands stand the name on the floor, in two lines if that sets it
        // bigger; small ones have the name and the amount on one line.
        const high = tall > 92 * u;
        const nameWidth = measure * 0.66;
        const oneLine = layOutPoster(band.label, {
          width: nameWidth,
          max: Math.min(tall * (high ? 0.94 : 0.86), 150 * u),
        });
        const twoLines = high
          ? layOutPoster(band.label, {
              width: nameWidth,
              max: Math.min((tall * 0.7) / (oneLine.face.cap + oneLine.face.leading), 150 * u),
              lines: 2,
            })
          : oneLine;
        const name = twoLines.size > oneLine.size ? twoLines : oneLine;
        const nameTop = high
          ? tall - name.height - Math.max(Math.min(tall * 0.14, 26 * u), name.size * 0.24)
          : (tall - name.height) / 2;
        const valueTop = high ? 18 * u : (tall - value.height) / 2;
        return (
          <Band
            key={band.id}
            top={tops[index]}
            height={height - tops[index]}
            color={paper}
            delay={200 + index * BAND_STEP}
          >
            <View style={[styles.name, { left, top: nameTop, width: measure * 0.68 }]}>
              <PosterText layout={name} color={ink} />
            </View>
            <View
              style={[
                styles.name,
                { left: left + measure * 0.7, top: valueTop, width: measure * 0.3 },
              ]}
            >
              <PosterText layout={value} color={ink} align="right" />
            </View>
          </Band>
        );
      })}
    </View>
  );
}

/** A sheet of colour that comes up from the foot, over the ones before it. */
function Band({
  top,
  height,
  color,
  delay,
  children,
}: {
  top: number;
  height: number;
  color: string;
  delay: number;
  children: React.ReactNode;
}) {
  const { still } = useWrappedStory();
  const up = useEntrance(still, { delay, duration: 800 });
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - up.value) * height }] }));
  return (
    <Animated.View style={[styles.band, { top, height, backgroundColor: color }, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  band: { position: 'absolute', left: 0, right: 0 },
  name: { position: 'absolute' },
});
