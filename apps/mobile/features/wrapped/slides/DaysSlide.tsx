import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Easing } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { PosterText } from '../components/PosterText';
import { RollingFigure } from '../components/RollingFigure';
import { Wipe } from '../components/Wipe';
import { useBeats } from '../hooks/useBeats';
import { INK } from '../lib/palette';
import { layOutPoster, textEms } from '../lib/posterText';
import { dot } from '../lib/shapes';
import { counted, monthMarks, wholeNumber } from '../lib/wrappedFormat';
import { useWrappedStory } from '../story';

const DOTS_AT = 500;
const MIN_STREAK = 3;

/** A wall planner: a column for each month, a dot for each day something was logged. */
export function DaysSlide() {
  const { stage, stats, settings, still } = useWrappedStory();
  const { u, left, measure } = stage;
  const { locale } = settings;
  const { year, dayFlags, elapsedDays, firstDay, streakStart, longestStreak } = stats;
  const streak = longestStreak >= MIN_STREAK;
  useBeats([
    [DOTS_AT + 300, 'light'],
    [DOTS_AT + 1500, 'light'],
  ]);

  const figure = layOutPoster(wholeNumber(stats.loggedDays), {
    width: measure * 0.52,
    max: 150 * u,
  });
  const figureWidth = textEms(figure.lines[0], figure.face.display) * figure.size;
  const beside = measure - figureWidth - 12 * u;
  const label = layOutPoster(counted('days_beside', stats.loggedDays, locale), {
    width: beside,
    max: 54 * u,
    lines: 2,
  });
  const run = layOutPoster(counted('streak', longestStreak, locale), {
    width: measure,
    max: 34 * u,
  });

  const top =
    stage.top + Math.max(figure.height, label.height) + (streak ? run.height + 22 * u : 0) + 34 * u;
  const marks = useMemo(() => monthMarks(locale), [locale]);
  const cell = measure / 12;
  const row = Math.max(3, Math.min((stage.height - top - stage.bottom - 46 * u) / 31, cell * 0.98));
  const months = useMemo(() => {
    const radius = Math.min(row * 0.38, cell * 0.4);
    let index = 0;
    return marks.map((mark, month) => {
      const paths = { on: '', run: '', off: '', ahead: '' };
      const count = new Date(year, month + 1, 0).getDate();
      for (let day = 0; day < count; day += 1, index += 1) {
        const y = (day + 0.5) * row;
        const inRun = streak && index >= streakStart && index < streakStart + longestStreak;
        if (inRun) paths.run += dot(cell / 2, y, radius);
        else if (dayFlags[index]) paths.on += dot(cell / 2, y, radius);
        else if (index >= firstDay && index < elapsedDays)
          paths.off += dot(cell / 2, y, radius * 0.3);
        else paths.ahead += dot(cell / 2, y, radius * 0.3);
      }
      return { mark, ...paths };
    });
  }, [cell, dayFlags, elapsedDays, firstDay, longestStreak, marks, row, streak, streakStart, year]);

  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: stage.top, left, width: measure }]}>
      <View style={[styles.head, { gap: 12 * u }]}>
        <View style={{ width: figureWidth }}>
          <RollingFigure
            text={wholeNumber(stats.loggedDays)}
            width={measure * 0.52}
            max={150 * u}
            color={INK.white}
          />
        </View>
        <View style={{ width: beside }}>
          <PosterText layout={label} color={INK.white} delay={350} still={still} />
        </View>
      </View>
      {streak ? (
        <View style={{ marginTop: 22 * u }}>
          <PosterText layout={run} color={INK.yellow} delay={1500} still={still} />
        </View>
      ) : null}
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[styles.planner, { marginTop: 34 * u }]}
      >
        {months.map(({ mark, on, run: inRun, off, ahead }, month) => (
          <View key={month} style={{ width: cell }}>
            <PosterText
              layout={layOutPoster(mark, { width: cell, max: 18 * u })}
              color={INK.white}
              align="center"
            />
            <View style={{ height: 9 * u }} />
            <Wipe
              width={cell}
              height={row * 31}
              along="down"
              delay={DOTS_AT + month * 90}
              duration={900}
              easing={Easing.inOut(Easing.quad)}
            >
              <Svg width={cell} height={row * 31}>
                <Path d={on} fill={INK.white} />
                <Path d={inRun} fill={INK.yellow} />
                <Path d={off} fill={INK.white} opacity={0.65} />
                <Path d={ahead} fill={INK.white} opacity={0.25} />
              </Svg>
            </Wipe>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-end' },
  planner: { flexDirection: 'row' },
});
