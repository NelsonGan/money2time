import { Atlas, Skia, useClock, useRectBuffer, useRSXformBuffer } from '@shopify/react-native-skia';
import React, { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { Easing, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { useRecapSheets } from '../hooks/useRecapSheets';
import { CLAY, PARTY, PARTY_CELL } from '../lib/recapArt';
import { useRecapStory } from '../story';
import { RecapCanvas } from './RecapCanvas';

const PARTY_COLORS = [CLAY.gold, CLAY.coral, CLAY.teal, CLAY.cream, CLAY.violet, CLAY.terracotta];

/** The same scatter every time, so a slide looks the same on a replay. */
function scatter(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const CONFETTI_MS = 3200;
const CONFETTI_COUNT = 46;

/** One burst of clay confetti from (`x`, `y`), thrown up and falling off the screen. */
export const Confetti = React.memo(function ConfettiImpl({
  x,
  y,
  delay = 0,
}: {
  x: number;
  y: number;
  delay?: number;
}) {
  const { stage, reduceMotion } = useRecapStory();
  const { party } = useRecapSheets();
  const time = useSharedValue(0);
  const scale = stage.column / 402;

  useEffect(() => {
    if (reduceMotion) return;
    time.value = 0;
    time.value = withDelay(delay, withTiming(1, { duration: CONFETTI_MS, easing: Easing.linear }));
  }, [delay, reduceMotion, time]);

  const pieces = useMemo(() => {
    const random = scatter(7);
    return Array.from({ length: CONFETTI_COUNT }, () => {
      const angle = -Math.PI / 2 + (random() - 0.5) * 2.5;
      const speed = (620 + random() * 760) * scale;
      return {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        spin: (random() - 0.5) * 14,
        size: (13 + random() * 15) * scale,
        cell: Math.floor(random() * 4),
      };
    });
  }, [scale]);
  const colors = useMemo(
    () => pieces.map((_, index) => Skia.Color(PARTY_COLORS[index % PARTY_COLORS.length])),
    [pieces],
  );

  const sprites = useRectBuffer(CONFETTI_COUNT, (rect, index) => {
    'worklet';
    rect.setXYWH(pieces[index].cell * PARTY_CELL, 0, PARTY_CELL, PARTY_CELL);
  });
  const transforms = useRSXformBuffer(CONFETTI_COUNT, (transform, index) => {
    'worklet';
    const piece = pieces[index];
    const t = (time.value * CONFETTI_MS) / 1000;
    const gone = time.value <= 0 || time.value >= 1;
    // Air slows the throw, then it flutters down.
    const drag = (1 - Math.exp(-2.1 * t)) / 2.1;
    const px = x + piece.vx * drag + Math.sin(t * 3 + index) * 10 * scale;
    const py = y + piece.vy * drag + 210 * scale * t * t;
    const k = gone ? 0 : (piece.size / PARTY_CELL) * Math.min(1, t * 9);
    const cos = Math.cos(piece.spin * t + index) * k;
    const sin = Math.sin(piece.spin * t + index) * k;
    const half = PARTY_CELL / 2;
    transform.set(cos, sin, px - half * cos + half * sin, py - half * sin - half * cos);
  });

  if (reduceMotion) return null;
  return (
    <RecapCanvas style={StyleSheet.absoluteFill}>
      <Atlas
        image={party}
        sprites={sprites}
        transforms={transforms}
        colors={colors}
        colorBlendMode="modulate"
      />
    </RecapCanvas>
  );
});

export interface SparkleSpot {
  /** Of the stage, 0..1. */
  x: number;
  y: number;
  /** In points on a 402-point column. */
  size: number;
  kind?: keyof typeof PARTY;
  color?: string;
}

/** Clay sparkles and ribbons that breathe where they are put. */
export const Sparkles = React.memo(function SparklesImpl({
  spots,
}: {
  spots: readonly SparkleSpot[];
}) {
  const { stage, reduceMotion } = useRecapStory();
  const { party } = useRecapSheets();
  const clock = useClock();
  const shown = useSharedValue(0);
  const scale = stage.column / 402;
  const { width, height } = stage;

  useEffect(() => {
    shown.value = withDelay(
      350,
      withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }),
    );
  }, [shown]);

  const cells = useMemo(() => spots.map((spot) => PARTY[spot.kind ?? 'sparkle']), [spots]);
  const colors = useMemo(() => spots.map((spot) => Skia.Color(spot.color ?? CLAY.gold)), [spots]);
  const sprites = useRectBuffer(spots.length, (rect, index) => {
    'worklet';
    rect.setXYWH(cells[index] * PARTY_CELL, 0, PARTY_CELL, PARTY_CELL);
  });
  const transforms = useRSXformBuffer(spots.length, (transform, index) => {
    'worklet';
    const spot = spots[index];
    const beat = reduceMotion ? 0 : clock.value / 1000;
    const breath = 0.84 + 0.16 * Math.sin(beat * (1.4 + index * 0.13) + index * 2.1);
    const arrive = Math.min(1, Math.max(0, shown.value * 1.6 - index * 0.06));
    const k = ((spot.size * scale) / PARTY_CELL) * breath * arrive;
    const angle = (reduceMotion ? 0 : Math.sin(beat * 0.7 + index) * 0.16) + index * 0.5;
    const cos = Math.cos(cells[index] === PARTY.sparkle ? angle * 0.3 : angle) * k;
    const sin = Math.sin(cells[index] === PARTY.sparkle ? angle * 0.3 : angle) * k;
    const half = PARTY_CELL / 2;
    transform.set(
      cos,
      sin,
      spot.x * width - half * cos + half * sin,
      spot.y * height - half * sin - half * cos,
    );
  });

  return (
    <RecapCanvas style={StyleSheet.absoluteFill}>
      <Atlas
        image={party}
        sprites={sprites}
        transforms={transforms}
        colors={colors}
        colorBlendMode="modulate"
      />
    </RecapCanvas>
  );
});
