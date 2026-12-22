import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';

import { ClayArt, CLOCK_REST } from '../components/ClayClock';
import { clayDigitAspect } from '../components/ClayDigit';
import { YearPart, yearPart } from '../components/ClayYear';
import { Enter } from '../components/Enter';
import { Sparkles, type SparkleSpot } from '../components/Party';
import { Headline, HeavyText } from '../components/RecapText';
import { useBeats } from '../hooks/useBeats';
import { BIRD_PAD, RECAP_ART } from '../lib/recapArt';
import { skyInk } from '../lib/recapSky';
import { useRecapStory } from '../story';

const SPARKLES: SparkleSpot[] = [
  { x: 0.13, y: 0.24, size: 26 },
  { x: 0.87, y: 0.2, size: 20 },
  { x: 0.08, y: 0.55, size: 18 },
  { x: 0.93, y: 0.58, size: 26 },
  { x: 0.91, y: 0.3, size: 42, kind: 'ribbon' },
  { x: 0.09, y: 0.33, size: 36, kind: 'crescent' },
  { x: 0.06, y: 0.73, size: 40, kind: 'ribbon' },
];

/** Where each numeral falls from, and the tilt it settles at. */
const DROPS = [
  { delay: 260, from: -34, rest: -3 },
  { delay: 380, from: 28, rest: 0 },
  { delay: 500, from: 24, rest: 2 },
  { delay: 620, from: -22, rest: 3 },
];

/** In heights of a numeral. */
const ROWS = 1.96;
const CHICK = 1.5;
const PEEK = CHICK * 0.6;
/** Between the numerals and the headline, where the screen is short. */
const AIR = 0.14;

/** The year in giant clay numerals, its 0 a clock racing through the months. */
export function CoverSlide() {
  const { stage, stats, reduceMotion } = useRecapStory();
  const { year } = stats;
  const { column } = stage;
  const text = column * 0.42;
  const room = stage.height - stage.top - stage.bottom - text;
  // Two rows of numerals (`ROWS`) and what shows of the chick over them (`PEEK`).
  const height = Math.max(24, Math.min(column * 0.47, room / (ROWS + PEEK + AIR)));
  const chick = height * CHICK;
  const peek = height * PEEK;
  const turn = useSharedValue(reduceMotion ? CLOCK_REST : 0);

  useEffect(() => {
    if (reduceMotion) return;
    turn.value = withDelay(
      400,
      withTiming(2 + CLOCK_REST, { duration: 3000, easing: Easing.out(Easing.cubic) }),
    );
  }, [reduceMotion, turn]);

  useBeats([
    [560, 'medium'],
    [800, 'medium'],
    [1250, 'light'],
  ]);

  const rowWidth = (index: number) => {
    const part = yearPart(year, index);
    return (part.isClock ? 1 : clayDigitAspect(part.digit)) * height;
  };
  const rows = [
    [0, 1],
    [2, 3],
  ];

  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: stage.top, paddingBottom: stage.bottom }]}>
      <Sparkles spots={SPARKLES} />
      <View style={[styles.hero, { paddingBottom: height * AIR }]}>
        <View style={{ height: height * ROWS + peek, justifyContent: 'flex-end' }}>
          {/* Cut off where the 2 and the clock meet, so nothing of it shows
              through the gap further down. */}
          <View
            style={[
              styles.peek,
              { width: column, top: -chick * 0.3, height: chick * 0.3 + peek + height * 0.4 },
            ]}
            pointerEvents="none"
          >
            <PeekingChick size={chick} />
          </View>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={String(year)}
            style={{ alignItems: 'center' }}
          >
            {rows.map((row, line) => (
              <View key={line} style={[styles.row, { marginTop: line === 0 ? 0 : -height * 0.04 }]}>
                {row.map((index) => (
                  <Drop key={index} index={index} distance={stage.height * 0.8}>
                    <View style={{ width: rowWidth(index), alignItems: 'center' }}>
                      <YearPart year={year} index={index} height={height} turn={turn} />
                    </View>
                  </Drop>
                ))}
              </View>
            ))}
          </View>
        </View>
      </View>
      <View style={{ height: text, alignItems: 'center', gap: column * 0.02 }}>
        <Headline
          text={I18n.t(stats.unit === 'hours' ? 'recap.cover_hours' : 'recap.cover_money', {
            year,
          })}
          color={skyInk('cover')}
          width={column * 0.88}
          max={column * 0.115}
          delay={1250}
        />
        <Enter delay={1900}>
          <HeavyText size={column * 0.04} color="rgba(255, 246, 227, 0.72)" width={column * 0.94}>
            {I18n.t('recap.cover_note')}
          </HeavyText>
        </Enter>
      </View>
    </View>
  );
}

function Drop({
  index,
  distance,
  children,
}: {
  index: number;
  distance: number;
  children: React.ReactNode;
}) {
  const { reduceMotion } = useRecapStory();
  const { delay, from, rest } = DROPS[index];
  const landed = useSharedValue(reduceMotion ? 1 : 0);
  const sway = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    landed.value = withDelay(delay, withSpring(1, { damping: 12, stiffness: 120, mass: 0.9 }));
    sway.value = withDelay(
      delay + 1200,
      withRepeat(
        withTiming(1, { duration: 2300 + index * 260, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    );
  }, [delay, index, landed, reduceMotion, sway]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: (landed.value - 1) * distance + (sway.value - 0.5) * 3 },
      { rotate: `${from + (rest - from) * landed.value + (sway.value - 0.5) * 2.4}deg` },
    ],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Pops up behind the numerals once they have landed, and waves. */
function PeekingChick({ size }: { size: number }) {
  const { reduceMotion } = useRecapStory();
  const up = useSharedValue(reduceMotion ? 1 : 0);
  const wave = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    up.value = withDelay(1050, withSpring(1, { damping: 10, stiffness: 130, mass: 0.8 }));
    wave.value = withDelay(
      1500,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 260, easing: Easing.inOut(Easing.quad) }),
          withTiming(-1, { duration: 420, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 260, easing: Easing.inOut(Easing.quad) }),
          withDelay(900, withTiming(0, { duration: 1 })),
        ),
        -1,
      ),
    );
  }, [reduceMotion, up, wave]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: (1 - up.value) * size * 0.8 },
      { rotate: `${wave.value * 4}deg` },
      { scaleY: 0.86 + up.value * 0.14 },
    ],
  }));
  return (
    <Animated.View style={[{ width: size, height: size, marginTop: size * 0.3 }, style]}>
      <ClayArt source={RECAP_ART.wave} size={size} pad={BIRD_PAD} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  // Taller than what shows, so the bounce as it pops up is not cut off.
  peek: { position: 'absolute', alignSelf: 'center', alignItems: 'center', overflow: 'hidden' },
});
