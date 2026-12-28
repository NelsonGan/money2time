import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { I18n } from '~/lib/i18n';

import { Note } from '../components/Note';
import { PosterText } from '../components/PosterText';
import { Wipe } from '../components/Wipe';
import { useBeats } from '../hooks/useBeats';
import { INK } from '../lib/palette';
import { layOutPoster, textEms } from '../lib/posterText';
import { shortValue } from '../lib/wrappedFormat';
import { useWrappedStory } from '../story';

const VERDICT_AT = 1700;

/** What they were glad to pay for, in their own words. */
export function WorthSlide() {
  const { stage, stats, settings, still } = useWrappedStory();
  const { u, left, measure } = stage;
  const { value, picks } = stats.happy ?? { value: 0, picks: [] };
  const verdict = layOutPoster(I18n.t('wrapped.worth_verdict'), { width: measure, max: 58 * u });
  const underline = textEms(verdict.lines[0], verdict.face.display) * verdict.size + 6 * u;
  // As big as fits: three long names have to share the sheet.
  const room =
    stage.height - stage.top - stage.bottom - verdict.height - (2 * 17 * 1.32 + 44 + 56 + 40) * u;
  const setAt = (max: number) =>
    picks.map(({ label }) => layOutPoster(label, { width: measure, max, lines: 2 }));
  let max = 126 * u;
  let names = setAt(max);
  const tall = () => names.reduce((sum, { height }) => sum + height + 30 * u, 0);
  while (tall() > room && max > 20 * u) {
    max *= 0.92;
    names = setAt(max);
  }
  useBeats([
    [500, 'light'],
    [VERDICT_AT + 500, 'medium'],
  ]);

  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: stage.top, left, width: measure }]}>
      <Note color={INK.black}>
        {I18n.t('wrapped.worth_intro', {
          value: shortValue(value, stats.unit, settings),
        })}
      </Note>
      <View style={{ gap: 30 * u, marginTop: 44 * u }}>
        {picks.map(({ label }, index) => (
          <PosterText
            key={label}
            layout={names[index]}
            color={INK.red}
            delay={150 + index * 260}
            still={still}
          />
        ))}
      </View>
      <View style={styles.fill} />
      <PosterText layout={verdict} color={INK.black} delay={VERDICT_AT} still={still} />
      <View style={{ marginTop: 14 * u, marginBottom: stage.bottom + 26 * u }}>
        <Wipe width={underline} height={16 * u} delay={VERDICT_AT + 450} duration={450}>
          <Svg width={underline} height={16 * u} viewBox="0 0 160 14" preserveAspectRatio="none">
            <Path
              d="M3 9C40 3 98 8 157 4"
              stroke={INK.black}
              strokeWidth={4.5}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        </Wipe>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
