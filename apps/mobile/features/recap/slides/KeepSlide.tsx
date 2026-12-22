import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';
import { dateFromDayKeyLocal } from '~/utils/formatters';

import { ClayArt } from '../components/ClayClock';
import { ClayDigit } from '../components/ClayDigit';
import { Enter } from '../components/Enter';
import { Confetti, Sparkles, type SparkleSpot } from '../components/Party';
import { Pill } from '../components/Pill';
import { Headline, HeavyText } from '../components/RecapText';
import { CLAY, RECAP_ART } from '../lib/recapArt';
import { dayAndMonth, monthName, recapValue } from '../lib/recapFormat';
import { skyInk } from '../lib/recapSky';
import { useRecapStory } from '../story';

/** The calendar art: its blank page, as shares of its height. */
const ART_RATIO = 598 / 560;
const HEADER_BOTTOM = 0.323;
const PAGE_BOTTOM = 0.915;

const LEAVES = 11;
const FLIP_AT = 650;
const TEAR_MS = 460;
/** Torn pages kept until they are gone: this many come off while one is in the air. */
const IN_AIR = 5;

const SPARKLES: SparkleSpot[] = [
  { x: 0.12, y: 0.3, size: 24 },
  { x: 0.9, y: 0.26, size: 20 },
  { x: 0.91, y: 0.5, size: 26 },
  { x: 0.08, y: 0.52, size: 18 },
];

/** Leaves tear off the calendar until the day the whole year was paid for. */
export function KeepSlide() {
  const { stage, stats, settings, reduceMotion, haptic } = useRecapStory();
  const { column } = stage;
  const ink = skyInk('keep');
  const keep = stats.keep;
  const width = Math.min(column * 0.54, stage.height * 0.27);
  const height = width * ART_RATIO;

  // From New Year's Day to the day itself, quickly at first, then slowing.
  const dates = useMemo(() => {
    if (!keep) return [];
    const last = dateFromDayKeyLocal(keep.dayKey);
    const first = new Date(last.getFullYear(), 0, 1);
    const days = Math.round((last.getTime() - first.getTime()) / 86_400_000);
    return Array.from({ length: LEAVES }, (_, index) => {
      const date = new Date(first);
      date.setDate(date.getDate() + Math.round((days * index) / (LEAVES - 1)));
      return date;
    });
  }, [keep]);
  const [leaf, setLeaf] = useState(reduceMotion ? LEAVES - 1 : 0);
  const landed = leaf >= LEAVES - 1;
  useEffect(() => {
    if (landed) return undefined;
    const wait = leaf === 0 ? FLIP_AT : 90 + (leaf / LEAVES) ** 2 * 190;
    const timer = setTimeout(() => {
      setLeaf(leaf + 1);
      haptic(leaf + 1 >= LEAVES - 1 ? 'success' : 'selection');
    }, wait);
    return () => clearTimeout(timer);
  }, [haptic, landed, leaf]);

  const drop = useSharedValue(reduceMotion ? 1 : 0);
  const thump = useSharedValue(0);
  useEffect(() => {
    if (!reduceMotion) drop.value = withSpring(1, { damping: 12, stiffness: 120, mass: 0.9 });
  }, [drop, reduceMotion]);
  useEffect(() => {
    if (landed && !reduceMotion) {
      thump.value = withSequence(
        withTiming(1, { duration: 110, easing: Easing.out(Easing.quad) }),
        withSpring(0, { damping: 9, stiffness: 180, mass: 1 }),
      );
    }
  }, [landed, reduceMotion, thump]);
  const calendarStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: (drop.value - 1) * stage.height * 0.6 },
      { rotate: `${-4 + drop.value * 2 + thump.value * 3}deg` },
      { scale: 1 + thump.value * 0.09 },
    ],
  }));

  if (!keep) return null;
  // Bottom to top: the next page, drawn ahead, then the one showing, then those torn off.
  const lowest = reduceMotion ? leaf : Math.min(LEAVES - 1, leaf + 1);
  const highest = reduceMotion ? leaf : Math.max(0, leaf - IN_AIR);
  const pages = Array.from({ length: lowest - highest + 1 }, (_, step) => lowest - step);
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.slide,
        { paddingTop: stage.top, paddingBottom: stage.bottom, gap: column * 0.055 },
      ]}
    >
      <Sparkles spots={SPARKLES} />
      <Animated.View
        style={[{ width, height }, calendarStyle]}
        accessible
        accessibilityRole="image"
        accessibilityLabel={dayAndMonth(dates[LEAVES - 1], settings.locale)}
      >
        <ClayArt source={RECAP_ART.calendar} size={width} height={height} />
        {pages.map((index) => (
          <Page
            key={index}
            date={dates[index]}
            place={index > leaf ? 'next' : index === leaf ? 'top' : 'torn'}
            side={index % 2 === 0 ? 1 : -1}
            color={index === LEAVES - 1 ? CLAY.terracotta : CLAY.plum}
            width={width * 0.96}
            height={height}
            locale={settings.locale}
          />
        ))}
      </Animated.View>
      <View style={{ minHeight: column * 0.62, alignItems: 'center', gap: column * 0.04 }}>
        {landed ? (
          <>
            <Headline
              text={I18n.t('recap.keep_title', {
                date: dayAndMonth(dates[LEAVES - 1], settings.locale),
              })}
              color={ink}
              width={column * 0.88}
              max={column * 0.1}
              lines={3}
              delay={0}
            />
            <Enter delay={700}>
              <HeavyText size={column * 0.048} color={ink} lines={2} width={column * 0.86}>
                {I18n.t('recap.keep_note')}
              </HeavyText>
            </Enter>
            <Enter delay={1400} kind="pop">
              <Pill
                text={I18n.t('recap.keep_value', {
                  value: recapValue(keep.value, stats.unit, settings),
                })}
              />
            </Enter>
          </>
        ) : null}
      </View>
      {landed ? <Confetti x={stage.width / 2} y={stage.height * 0.34} /> : null}
    </View>
  );
}

/**
 * One day of the year, over the calendar's blank page. Torn off, it lifts from
 * the binder with its date still on it, twists and flies away.
 */
const Page = React.memo(function PageImpl({
  date,
  place,
  side,
  color,
  width,
  height,
  locale,
}: {
  date: Date;
  place: 'next' | 'top' | 'torn';
  /** Which way it flies off. */
  side: 1 | -1;
  color: string;
  width: number;
  /** Of the whole calendar. */
  height: number;
  locale: string;
}) {
  const away = useSharedValue(0);
  useEffect(() => {
    if (place !== 'torn') return;
    away.value = withTiming(1, { duration: TEAR_MS, easing: Easing.out(Easing.quad) });
  }, [away, place]);
  const tall = height * (PAGE_BOTTOM - HEADER_BOTTOM);
  const style = useAnimatedStyle(() => ({
    opacity: place === 'next' ? 0 : away.value < 0.6 ? 1 : 1 - (away.value - 0.6) / 0.4,
    transform: [
      { translateX: side * away.value * width * 0.75 },
      { translateY: -away.value * (1.6 - away.value) * tall * 1.5 },
      { rotate: `${side * away.value * 48}deg` },
      { scale: 1 - away.value * 0.35 },
    ],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.page,
        { top: height * HEADER_BOTTOM, width, height: tall, borderRadius: width * 0.07 },
        place === 'torn' && styles.torn,
        style,
      ]}
    >
      <HeavyText size={height * 0.105} color={CLAY.plum} width={width * 0.88}>
        {monthName(date.getMonth(), locale)}
      </HeavyText>
      <View style={[styles.day, { marginTop: height * 0.012 }]}>
        {[...String(date.getDate())].map((char, index) => (
          <ClayDigit key={index} digit={char} height={height * 0.345} color={color} />
        ))}
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  slide: { alignItems: 'center', justifyContent: 'center' },
  page: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // At rest it is only the date, on the clay page of the art.
  torn: {
    backgroundColor: '#FBE9CB',
    boxShadow: [{ offsetX: 0, offsetY: 6, blurRadius: 14, color: 'rgba(50, 12, 40, 0.28)' }],
  },
  day: { flexDirection: 'row', alignItems: 'center' },
});
