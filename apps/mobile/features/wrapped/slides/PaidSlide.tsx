import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { I18n } from '~/lib/i18n';
import { dateFromDayKeyLocal } from '~/utils/formatters';

import { Note } from '../components/Note';
import { PosterText } from '../components/PosterText';
import { useBeats } from '../hooks/useBeats';
import { useEntrance } from '../hooks/useEntrance';
import { INK } from '../lib/palette';
import { layOutPoster } from '../lib/posterText';
import { dayAndMonth, monthName, shortValue } from '../lib/wrappedFormat';
import { useWrappedStory } from '../story';

const RUN_AT = 200;
const RUN_MS = 2300;
const LANDED = RUN_AT + RUN_MS;

/** The year as a tape measure, pulled out to the day it was all paid for. */
export function PaidSlide() {
  const { stage, stats, settings, still } = useWrappedStory();
  const { u, left, measure, height } = stage;
  const { locale } = settings;
  const { dayKey, value } = stats.keep ?? { dayKey: stats.lastDay, value: 0 };
  const date = dateFromDayKeyLocal(dayKey);
  const target = Math.round((date.getTime() - new Date(stats.year, 0, 1).getTime()) / 86_400_000);
  const line = Math.round(height * 0.55);
  const day = 5.2 * u;
  useBeats([
    [700, 'selection'],
    [1000, 'selection'],
    [1300, 'selection'],
    [1700, 'selection'],
    [LANDED + 250, 'heavy'],
  ]);

  const tape = useMemo(() => {
    let days = '';
    let weeks = '';
    let firsts = '';
    const months: { name: string; y: number }[] = [];
    stats.days.forEach((_, index) => {
      const at = new Date(stats.year, 0, index + 1);
      const y = (index * day).toFixed(1);
      if (at.getDate() === 1) {
        firsts += `M0 ${y}H${64 * u}`;
        months.push({ name: monthName(at.getMonth(), locale, 'short'), y: index * day });
      } else if (at.getDay() === 1) weeks += `M0 ${y}H${40 * u}`;
      else days += `M0 ${y}H${24 * u}`;
    });
    return { days: days + weeks, firsts, months };
  }, [day, locale, stats.days, stats.year, u]);

  const run = useEntrance(still, {
    delay: RUN_AT,
    duration: RUN_MS,
    easing: Easing.bezier(0.65, 0, 0.15, 1),
  });
  const pull = useAnimatedStyle(() => ({
    transform: [{ translateY: line - stage.top - run.value * target * day }],
  }));

  const right = left + 100 * u;
  const room = measure - 100 * u;
  const landed = layOutPoster(dayAndMonth(date, locale), { width: room, max: 118 * u });
  const kept = layOutPoster(shortValue(value, stats.unit, settings), { width: room, max: 62 * u });
  const yours = layOutPoster(I18n.t('wrapped.paid_yours'), { width: room, max: 62 * u, lines: 2 });

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={[styles.after, { top: line }]} />
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[styles.window, { top: stage.top, width: 150 * u }]}
      >
        <Animated.View style={[styles.tape, pull]}>
          <Svg width={70 * u} height={stats.days.length * day}>
            <Path d={tape.days} stroke={INK.black} strokeWidth={2 * u} />
            <Path d={tape.firsts} stroke={INK.black} strokeWidth={4 * u} />
          </Svg>
          {tape.months.map(({ name, y }) => {
            // The line lands on this one: the date beside it names the month.
            if (Math.abs(y - target * day) < 20 * u) return null;
            const layout = layOutPoster(name, { width: 70 * u, max: 28 * u });
            return (
              <View
                key={name}
                style={[styles.month, { left: 74 * u, top: y - layout.height / 2, width: 70 * u }]}
              >
                <PosterText layout={layout} color={INK.black} />
              </View>
            );
          })}
        </Animated.View>
      </View>
      <View style={[styles.line, { top: line - 2 * u, height: 5 * u }]} />

      <View style={[styles.above, { left: right, width: room, bottom: height - line + 32 * u }]}>
        <View style={{ marginBottom: 18 * u }}>
          <Note color={INK.black} align="right" width={room * 0.8} delay={LANDED + 250}>
            {I18n.t('wrapped.paid_intro')}
          </Note>
        </View>
        <PosterText
          layout={landed}
          color={INK.stampOut}
          align="right"
          delay={LANDED}
          still={still}
        />
      </View>
      <View style={[styles.above, { left: right, width: room, top: line + 32 * u, gap: 14 * u }]}>
        <PosterText
          layout={kept}
          color={INK.black}
          align="right"
          delay={LANDED + 900}
          still={still}
        />
        <PosterText
          layout={yours}
          color={INK.black}
          align="right"
          delay={LANDED + 1000}
          still={still}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  after: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: INK.white },
  window: { position: 'absolute', left: 0, bottom: 0, overflow: 'hidden' },
  tape: { position: 'absolute', left: 0, top: 0 },
  month: { position: 'absolute' },
  line: { position: 'absolute', left: 0, right: 0, backgroundColor: INK.stampOut },
  above: { position: 'absolute' },
});
