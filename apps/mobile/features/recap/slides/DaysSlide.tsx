import { Atlas, Skia, useRectBuffer, useRSXformBuffer } from '@shopify/react-native-skia';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';

import { ClayArt } from '../components/ClayClock';
import { Enter } from '../components/Enter';
import { Pill } from '../components/Pill';
import { RecapCanvas } from '../components/RecapCanvas';
import { Headline, HeavyText } from '../components/RecapText';
import { useBeats } from '../hooks/useBeats';
import { useRecapSheets } from '../hooks/useRecapSheets';
import { clayShadow } from '../lib/clay';
import { CLAY, PARTY, PARTY_CELL, RECAP_ART } from '../lib/recapArt';
import { wholeNumber } from '../lib/recapFormat';
import { skyInk } from '../lib/recapSky';
import { sunflowerSeeds } from '../lib/sunflower';
import { useRecapStory } from '../story';

/** The flower's brown middle, as shares of its width. */
const DISC = 0.606;
const SEEDS = 0.268;
const SEED_AT = 500;
const SEED_MS = 3000;
const BLOOM_AT = SEED_AT + SEED_MS - 700;
const STREAK_AT = BLOOM_AT + 1300;
const SEED_COLOR = { logged: '#FFC23A', streak: '#FFF3C9', missed: '#7C4B3C', ahead: '#54312B' };

/** A sunflower with a seed for every day of the year, gold for the days logged. */
export function DaysSlide() {
  const { stage, stats, reduceMotion } = useRecapStory();
  const { party } = useRecapSheets();
  const { column } = stage;
  const ink = skyInk('days');
  const size = Math.min(column * 0.98, stage.height * 0.47);
  const count = stats.dayFlags.length;
  const canvas = size * DISC;

  const grown = useSharedValue(reduceMotion ? 1 : 0);
  const bloom = useSharedValue(reduceMotion ? 1 : 0);
  const [showStreak, setShowStreak] = useState(reduceMotion);

  useEffect(() => {
    if (reduceMotion) return;
    grown.value = withDelay(
      SEED_AT,
      withTiming(1, { duration: SEED_MS, easing: Easing.inOut(Easing.quad) }),
    );
    bloom.value = withDelay(BLOOM_AT, withSpring(1, { damping: 10, stiffness: 60, mass: 1 }));
  }, [bloom, grown, reduceMotion]);

  useBeats(
    reduceMotion
      ? []
      : [
          [SEED_AT + 300, 'light'],
          [SEED_AT + 1100, 'light'],
          [SEED_AT + 1700, 'light'],
          [BLOOM_AT + 150, 'success'],
          [STREAK_AT, () => setShowStreak(true)],
        ],
  );

  const seeds = useMemo(() => sunflowerSeeds(count, size * SEEDS), [count, size]);
  const colors = useMemo(
    () =>
      stats.dayFlags.map((logged, index) => {
        const inStreak =
          showStreak &&
          stats.longestStreak > 1 &&
          index >= stats.streakStart &&
          index < stats.streakStart + stats.longestStreak;
        return Skia.Color(
          inStreak
            ? SEED_COLOR.streak
            : logged
              ? SEED_COLOR.logged
              : index < stats.elapsedDays
                ? SEED_COLOR.missed
                : SEED_COLOR.ahead,
        );
      }),
    [showStreak, stats],
  );
  const sprites = useRectBuffer(count, (rect) => {
    'worklet';
    rect.setXYWH(PARTY.bead * PARTY_CELL, 0, PARTY_CELL, PARTY_CELL);
  });
  const transforms = useRSXformBuffer(count, (transform, index) => {
    'worklet';
    const seed = seeds[index];
    // Lands from the middle outwards, each seed overshooting a little.
    const t = Math.min(1, Math.max(0, (grown.value * (count + 26) - index) / 26));
    const pop = t <= 0 ? 0 : 1 + 0.55 * Math.sin(t * Math.PI) - (1 - t) ** 3;
    const k = ((seed.r * 2.3) / PARTY_CELL) * pop;
    transform.set(
      k,
      0,
      canvas / 2 + seed.x - (PARTY_CELL / 2) * k,
      canvas / 2 + seed.y - (PARTY_CELL / 2) * k,
    );
  });

  const petals = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(1 - bloom.value) * -110}deg` }, { scale: 0.5 + bloom.value * 0.5 }],
  }));

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.slide,
        { paddingTop: stage.top, paddingBottom: stage.bottom, gap: column * 0.035 },
      ]}
    >
      <Headline
        text={I18n.t('recap.days_title', { number: wholeNumber(stats.loggedDays) })}
        color={ink}
        width={column * 0.88}
        max={column * 0.115}
      />
      <Enter kind="pop" delay={150} style={{ width: size, height: size }}>
        <Animated.View style={[StyleSheet.absoluteFill, petals]}>
          <ClayArt source={RECAP_ART.sunflower} size={size} />
        </Animated.View>
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          {/* Hides the closed petals until they bloom, and carries the seeds. */}
          <View
            style={[
              styles.disc,
              { width: canvas, height: canvas, borderRadius: canvas / 2, padding: canvas * 0.04 },
              { boxShadow: clayShadow(canvas * 0.32) },
            ]}
          >
            <View
              style={[
                styles.soil,
                {
                  borderRadius: canvas / 2,
                  boxShadow: [
                    {
                      inset: true,
                      offsetX: 0,
                      offsetY: canvas * 0.016,
                      blurRadius: canvas * 0.05,
                      color: 'rgba(30, 8, 14, 0.62)',
                    },
                  ],
                },
              ]}
            />
          </View>
          <RecapCanvas style={{ width: canvas, height: canvas }}>
            <Atlas
              image={party}
              sprites={sprites}
              transforms={transforms}
              colors={colors}
              colorBlendMode="modulate"
            />
          </RecapCanvas>
        </View>
      </Enter>
      <Enter delay={BLOOM_AT}>
        {/* Dark on the bright end of this sky, where the headline's cream would fade. */}
        <HeavyText size={column * 0.056} color={CLAY.ink} width={column * 0.9}>
          {I18n.t('recap.days_note')}
        </HeavyText>
      </Enter>
      {stats.longestStreak > 1 ? (
        <Enter delay={STREAK_AT} kind="pop">
          <Pill text={I18n.t('recap.days_streak', { number: wholeNumber(stats.longestStreak) })} />
        </Enter>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  slide: { alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  disc: { position: 'absolute', backgroundColor: '#7D4A41' },
  soil: { flex: 1, backgroundColor: '#572E2B' },
});
