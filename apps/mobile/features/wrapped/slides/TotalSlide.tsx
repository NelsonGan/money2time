import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Easing } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { I18n } from '~/lib/i18n';

import { Note } from '../components/Note';
import { RollingFigure } from '../components/RollingFigure';
import { Wipe } from '../components/Wipe';
import { useBeats } from '../hooks/useBeats';
import { INK } from '../lib/palette';
import { upright } from '../lib/shapes';
import { otherWords, wholeValue } from '../lib/wrappedFormat';
import { useWrappedStory } from '../story';

const ROWS = 3;
const ROW_MS = 520;
const LINES_AT = 1500;

/** What the year cost, over a line for every day as tall as that day was dear. */
export function TotalSlide() {
  const { stage, stats, other, settings } = useWrappedStory();
  const { u, left, measure } = stage;
  useBeats([[1900, 'light']]);

  const perDay = stats.spent / (stats.elapsedDays - stats.firstDay);
  const rowHeight = 50 * u;
  const perRow = Math.ceil(stats.days.length / ROWS);
  const pitch = measure / perRow;
  const rows = useMemo(() => {
    const most = Math.max(...stats.days) || 1;
    // By its root: next to one rent, every lunch would be a dot.
    const lines = stats.days.map((value) =>
      value > 0 ? 0.08 + 0.92 * Math.sqrt(value / most) : 0.03,
    );
    return Array.from({ length: ROWS }, (_, row) =>
      upright(lines.slice(row * perRow, (row + 1) * perRow), pitch, rowHeight),
    );
  }, [perRow, pitch, rowHeight, stats.days]);

  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: stage.top, left, width: measure }]}>
      <Note color={INK.white}>{I18n.t('wrapped.total_intro', { year: stats.year })}</Note>
      <View style={{ height: 26 * u }} />
      <RollingFigure
        text={wholeValue(stats.spent, stats.unit, settings)}
        width={measure}
        max={150 * u}
        color={INK.white}
        delay={250}
      />
      {other === null ? null : (
        <View style={{ marginTop: 30 * u, opacity: 0.75 }}>
          <Note color={INK.white} delay={1100}>
            {otherWords(other.spent, other.unit, settings)}
          </Note>
        </View>
      )}
      <View style={styles.fill} />
      {perDay < 1 && stats.unit === 'money' ? null : (
        <Note color={INK.white} delay={LINES_AT - 200}>
          {I18n.t('wrapped.total_per_day', { value: wholeValue(perDay, stats.unit, settings) })}
        </Note>
      )}
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={{ gap: 12 * u, marginTop: 16 * u, marginBottom: stage.bottom + 22 * u }}
      >
        {rows.map((path, row) => (
          <Wipe
            key={row}
            width={measure}
            height={rowHeight}
            delay={LINES_AT + row * ROW_MS}
            duration={ROW_MS}
            easing={Easing.linear}
          >
            <Svg width={measure} height={rowHeight}>
              <Path d={path} stroke={INK.white} strokeWidth={pitch / 2} />
            </Svg>
          </Wipe>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
