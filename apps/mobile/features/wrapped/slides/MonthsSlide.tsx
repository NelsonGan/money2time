import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { I18n } from '~/lib/i18n';

import { Note } from '../components/Note';
import { PosterText } from '../components/PosterText';
import { useEntrance } from '../hooks/useEntrance';
import { INK } from '../lib/palette';
import { layOutPoster, textEms } from '../lib/posterText';
import { monthMarks, monthName, shortValue } from '../lib/wrappedFormat';
import { useWrappedStory } from '../story';

const LOOK_AT = 900;
const LOOK_STEP = 95;

/** Twelve columns to the edges of the sheet. A finger along them reads any month. */
export function MonthsSlide() {
  const { stage, stats, settings, still, hold, release, claimTouch, holdRef, haptic } =
    useWrappedStory();
  const { u, left, measure, width, height } = stage;
  const { months, peakMonth } = stats;
  const { locale } = settings;
  const [month, setMonth] = useState(still ? peakMonth : 0);
  const marks = useMemo(() => monthMarks(locale), [locale]);
  const column = width / 12;

  // Looks along the year and stops at its biggest month, unless a finger takes over.
  const touchedRef = useRef(false);
  const draggingRef = useRef(false);
  useEffect(() => {
    if (still) return undefined;
    const timers = Array.from({ length: peakMonth + 1 }, (_, index) =>
      setTimeout(
        () => {
          if (touchedRef.current) return;
          setMonth(index);
          if (index === peakMonth) haptic('medium');
        },
        LOOK_AT + index * LOOK_STEP,
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, [haptic, peakMonth, still]);

  const read = useCallback(
    (x: number) => {
      const next = Math.max(0, Math.min(11, Math.floor(x / column)));
      setMonth((now) => {
        if (now !== next) haptic('selection');
        return next;
      });
    },
    [column, haptic],
  );
  const drag = useMemo(() => {
    function start() {
      touchedRef.current = true;
      draggingRef.current = true;
      // Not a tap to move on as well, however short the drag.
      claimTouch();
      hold();
    }
    function end() {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      claimTouch();
      release();
    }
    return (
      Gesture.Pan()
        .activeOffsetX([-6, 6])
        .failOffsetY([-24, 24])
        // A finger that rests on a month first has started the story's hold.
        .simultaneousWithExternalGesture(holdRef)
        .onStart((event) => {
          scheduleOnRN(start);
          scheduleOnRN(read, event.x);
        })
        .onUpdate((event) => {
          scheduleOnRN(read, event.x);
        })
        .onFinalize(() => {
          scheduleOnRN(end);
        })
    );
  }, [claimTouch, hold, holdRef, read, release]);

  const name = layOutPoster(monthName(month, locale), { width: measure, max: 112 * u });
  // Every month is set as big as the longest one allows, so the name does not jump.
  const nameSize = useMemo(
    () =>
      Math.min(
        ...months.map(
          (_, index) =>
            layOutPoster(monthName(index, locale), { width: measure, max: 112 * u }).size,
        ),
      ),
    [locale, measure, months, u],
  );
  const title = layOutPoster(monthName(month, locale), {
    width: measure,
    max: name.face.display ? nameSize : nameSize / 0.74,
  });
  const top = stage.top + 17 * 1.32 * u + 20 * u + title.height + 78 * u;
  const tallest = Math.max(60, height - top);
  const most = months[peakMonth] || 1;
  const grown = useEntrance(still, { delay: 100, duration: 1000 });
  const heightOf = (index: number) => Math.max(0.012, months[index] / most) * tallest;
  const footing = stage.bottom + 8 * u;

  return (
    <GestureDetector gesture={drag}>
      <View style={StyleSheet.absoluteFill} collapsable={false}>
        {months.map((value, index) => {
          const on = index === month;
          return (
            <View
              key={index}
              accessible
              accessibilityLabel={`${monthName(index, locale)}, ${shortValue(value, stats.unit, settings)}`}
              style={[styles.column, { left: index * column, width: column + 0.5 }]}
            >
              <Bar height={heightOf(index)} grown={grown} color={on ? INK.black : INK.red} />
              <View style={[styles.mark, { bottom: footing }]}>
                <PosterText
                  layout={layOutPoster(marks[index], { width: column, max: 24 * u })}
                  color={heightOf(index) > footing + 24 * u ? INK.pink : INK.black}
                  align="center"
                />
              </View>
            </View>
          );
        })}
        <Reading
          text={shortValue(months[month], stats.unit, settings)}
          month={month}
          column={column}
          heights={months.map((_, index) => heightOf(index))}
          gap={12 * u}
          size={36 * u}
          width={width}
          grown={grown}
        />
        <View style={{ marginTop: stage.top, marginLeft: left, width: measure, gap: 20 * u }}>
          <View style={{ opacity: month === peakMonth ? 1 : 0 }}>
            <Note color={INK.black}>{I18n.t('wrapped.months_intro')}</Note>
          </View>
          <PosterText layout={title} color={INK.black} />
        </View>
      </View>
    </GestureDetector>
  );
}

function Bar({
  height,
  grown,
  color,
}: {
  height: number;
  grown: SharedValue<number>;
  color: string;
}) {
  const style = useAnimatedStyle(() => ({ height: height * grown.value }));
  return <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />;
}

/** The figure over the month being read: inside the sheet, and clear of the taller bars beside it. */
function Reading({
  text,
  month,
  column,
  heights,
  gap,
  size,
  width,
  grown,
}: {
  text: string;
  month: number;
  column: number;
  heights: readonly number[];
  gap: number;
  size: number;
  width: number;
  grown: SharedValue<number>;
}) {
  const layout = layOutPoster(text, { width: width * 0.4, max: size });
  const wide = textEms(layout.lines[0], layout.face.display) * layout.size + gap;
  const left = Math.max(gap, Math.min(width - wide - gap, (month + 0.5) * column - wide / 2));
  const under = heights.slice(Math.floor(left / column), Math.ceil((left + wide) / column));
  const bottom = Math.max(heights[month], ...under) + gap;
  const style = useAnimatedStyle(() => ({ bottom: bottom * grown.value }));
  return (
    <Animated.View pointerEvents="none" style={[styles.reading, { left, width: wide }, style]}>
      <PosterText layout={layout} color={INK.black} align="center" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  column: { position: 'absolute', top: 0, bottom: 0 },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  mark: { position: 'absolute', left: 0, right: 0 },
  reading: { position: 'absolute' },
});
