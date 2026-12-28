import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Easing } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { I18n } from '~/lib/i18n';

import { Note } from '../components/Note';
import { PosterText } from '../components/PosterText';
import { Wipe } from '../components/Wipe';
import { useBeats } from '../hooks/useBeats';
import { INK } from '../lib/palette';
import { layOutPoster } from '../lib/posterText';
import { tallyMarks } from '../lib/shapes';
import { counted } from '../lib/wrappedFormat';
import { useWrappedStory } from '../story';

const PEN_AT = 700;
const PEN_MS = 2400;

/** The thing paid for most often, kept count of by hand. */
export function OftenSlide() {
  const { stage, stats, settings, still } = useWrappedStory();
  const { u, left, measure } = stage;
  const { label, count } = stats.often ?? { label: '', count: 0 };
  const name = layOutPoster(label, { width: measure, max: 118 * u, lines: 2 });
  const times = layOutPoster(counted('times', count, settings.locale), {
    width: measure,
    max: 60 * u,
  });
  useBeats([
    [PEN_AT + 300, 'light'],
    [PEN_AT + 300 + PEN_MS, 'medium'],
  ]);

  const top = stage.top + (17 * 1.32 + 20 + 26 + 40) * u + name.height + times.height;
  const box = Math.max(80, stage.height - top - stage.bottom - 24 * u);
  const tally = useMemo(() => tallyMarks(count, measure, box), [box, count, measure]);
  const rowMs = PEN_MS / tally.rows.length;

  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: stage.top, left, width: measure }]}>
      <Note color={INK.black}>{I18n.t('wrapped.often_intro')}</Note>
      <View style={{ height: 20 * u }} />
      <PosterText layout={name} color={INK.black} delay={100} still={still} />
      <View style={{ height: 26 * u }} />
      <PosterText layout={times} color={INK.black} delay={250} still={still} />
      <View style={{ height: 40 * u }} />
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        {tally.rows.map(({ path, width }, row) => (
          <Wipe
            key={row}
            width={width}
            height={tally.rowHeight}
            delay={PEN_AT + row * rowMs}
            duration={rowMs}
            easing={Easing.linear}
          >
            <Svg width={width} height={tally.rowHeight}>
              <Path
                d={path}
                stroke={INK.black}
                strokeWidth={tally.stroke}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </Wipe>
        ))}
      </View>
    </View>
  );
}
