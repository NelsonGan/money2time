import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import type { CardStock } from '~/features/instalments/lib/paymentCard';
import {
  countBetween,
  countLength,
  flyerPose,
  FLYERS,
  newNote,
  NO_COUNT,
  NOTE_HEIGHT,
  NOTE_WIDTH,
  type NoteCount,
  type NotePeriod,
  PILE_ROOM,
  pileOf,
  pileScale,
} from '~/features/settings/lib/hourNote';
import { usePressScale } from '~/hooks/usePressScale';
import { triggerHaptic } from '~/services/haptics';

import { NOTE_CORNER, NoteFace, type NotePrint } from './NoteFace';
import { TiltSensor } from './NoteFoil';
import { NoteStrap } from './NoteStrap';

const DEEPEST = pileOf('year').depth;
/** How far apart the notes of a pile show at its edge. */
const EDGE_STEP = 1.75;
/** The page has slid in by then, so mounting the notes that fly does not slow it. */
const FLYERS_READY_MS = 700;
/** The strap goes on as the last note lands. */
const STRAP_LEAD_MS = 90;
/** How far into its landing a new note is felt. */
const TOUCH = 0.62;

function edgeLines(step: number): string {
  let path = '';
  for (let y = NOTE_HEIGHT + step; y < NOTE_HEIGHT + DEEPEST; y += step) {
    path += `M0 ${y}h${NOTE_WIDTH}`;
  }
  return path;
}

const NOTE_EDGES = edgeLines(EDGE_STEP);
const BUNDLE_EDGES = edgeLines(DEEPEST / pileOf('year').bundles);

/** What shows of the notes under the top one: their edges, thicker as they pile up. */
function PileEdges({
  stock,
  width,
  depth,
  isBundled,
}: {
  stock: CardStock;
  width: number;
  depth: SharedValue<number>;
  /** Many bundles, so where one ends shows. */
  isBundled: boolean;
}) {
  const scale = width / NOTE_WIDTH;
  const style = useAnimatedStyle(() => ({ height: (NOTE_HEIGHT + depth.value) * scale }));
  const paper = { borderRadius: NOTE_CORNER * scale, backgroundColor: stock.paper };
  return (
    <Animated.View style={[styles.base, styles.shadow, paper, { width }, style]}>
      <View style={[StyleSheet.absoluteFill, styles.clip, paper]}>
        <Svg
          width={width}
          height={(NOTE_HEIGHT + DEEPEST) * scale}
          viewBox={`0 0 ${NOTE_WIDTH} ${NOTE_HEIGHT + DEEPEST}`}
        >
          {/* Fainter in a pile of bundles, or its edge would be one dark block. */}
          <Path
            d={NOTE_EDGES}
            stroke={stock.ink}
            strokeWidth={0.5}
            opacity={isBundled ? 0.16 : 0.32}
          />
          {isBundled ? (
            <Path d={BUNDLE_EDGES} stroke={stock.ink} strokeWidth={0.8} opacity={0.42} />
          ) : null}
        </Svg>
      </View>
    </Animated.View>
  );
}

/** A note in the air, on its way to the pile or off it. */
function Flyer({
  index,
  count,
  time,
  scale,
  children,
}: {
  index: number;
  count: NoteCount;
  time: SharedValue<number>;
  scale: number;
  children: React.ReactNode;
}) {
  const pose = useDerivedValue(() => flyerPose(count, index, time.value));
  const style = useAnimatedStyle(() => {
    const { x, y, turn, scale: size, opacity } = pose.value;
    return {
      opacity,
      transform: [
        { translateX: x * scale },
        { translateY: y * scale },
        { rotate: `${turn}deg` },
        { scale: size },
      ],
    };
  });
  return (
    <Animated.View
      style={[styles.base, styles.lifted, { borderRadius: NOTE_CORNER * scale }, style]}
    >
      {children}
    </Animated.View>
  );
}

interface NotePileProps {
  print: NotePrint;
  /** Changes with the pay the note stands for, which brings a new note down. */
  noteKey: string;
  period: NotePeriod;
  /** On the strap, "188h", or empty for a single note. */
  hoursLabel: string;
  width: number;
  /** On screen, so the security thread follows the phone as it is tilted. */
  isShown: boolean;
  accessibilityLabel: string;
  accessibilityHint: string;
  onPress: () => void;
}

/**
 * An hour of work as a banknote, or a week, a month and a year of it as
 * bundles: a longer period counts notes onto the pile and straps them up, a
 * shorter one takes them off again. New pay lands on top as a new note.
 */
export function NotePile({
  print,
  noteKey,
  period,
  hoursLabel,
  width,
  isShown,
  accessibilityLabel,
  accessibilityHint,
  onPress,
}: NotePileProps) {
  const reduceMotion = useReducedMotion();
  const scale = width / NOTE_WIDTH;
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.985 });

  const [hasFlyers, setHasFlyers] = useState(false);
  useEffect(() => {
    if (reduceMotion) return undefined;
    const ready = setTimeout(() => setHasFlyers(true), FLYERS_READY_MS);
    return () => clearTimeout(ready);
  }, [reduceMotion]);

  /** What was last shown, how it got there, and the old note a new one is landing on. */
  const [scene, setScene] = useState({
    period,
    noteKey,
    print,
    count: NO_COUNT,
    old: null as NotePrint | null,
  });
  if (scene.noteKey !== noteKey) {
    const old = hasFlyers ? scene.print : null;
    setScene({ period, noteKey, print, count: newNote(scene.count.id + 1), old });
  } else if (scene.period !== period) {
    const count = countBetween(scene.period, period, scene.count.id + 1);
    setScene({ ...scene, period, print, count, old: null });
  } else if (scene.print !== print) {
    setScene({ ...scene, print });
  }
  const { count } = scene;
  const length = countLength(count);
  const top = scene.old ?? print;

  const target = pileOf(period).depth;
  const depth = useSharedValue(target);
  const time = useSharedValue(0);
  const tilt = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      depth.value = target;
      return;
    }
    // Runs on past the count, while a new note lies on the one it replaces.
    time.value = 0;
    time.value = withTiming(length * 2, { duration: length * 2, easing: Easing.linear });
    depth.value = withTiming(target, { duration: length, easing: Easing.linear });
  }, [count.id, depth, length, reduceMotion, target, time]);

  useEffect(() => {
    if (count.kind !== 'new') return undefined;
    const touch = setTimeout(() => void triggerHaptic('medium'), length * TOUCH);
    const landed = setTimeout(() => setScene((now) => ({ ...now, old: null })), length);
    return () => {
      clearTimeout(touch);
      clearTimeout(landed);
    };
  }, [count.id, count.kind, length]);

  const groupStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pileScale(depth.value) }],
  }));

  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={{ width, height: (NOTE_HEIGHT + PILE_ROOM) * scale }}
    >
      <Animated.View style={animatedStyle}>
        <Animated.View
          style={[styles.group, { width, height: NOTE_HEIGHT * scale }, groupStyle]}
          pointerEvents="none"
        >
          <PileEdges
            stock={top.stock}
            width={width}
            depth={depth}
            isBundled={pileOf(period).bundles > 1}
          />
          <View style={[styles.top, { borderRadius: NOTE_CORNER * scale }]}>
            <NoteFace print={top} width={width} tilt={tilt} />
          </View>
          {hoursLabel ? (
            <NoteStrap
              // A new one after every count.
              key={count.id}
              label={hoursLabel}
              stock={print.stock}
              scale={scale}
              depth={depth}
              bundles={pileOf(period).bundles}
              startsAt={reduceMotion ? null : Math.max(0, length - STRAP_LEAD_MS)}
            />
          ) : null}
          {isShown && !reduceMotion ? <TiltSensor tilt={tilt} /> : null}
          {hasFlyers
            ? Array.from({ length: FLYERS }, (_, index) => (
                <Flyer key={index} index={index} count={count} time={time} scale={scale}>
                  <NoteFace print={print} width={width} tilt={tilt} />
                </Flyer>
              ))
            : null}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    transformOrigin: 'top',
  },
  base: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  shadow: {
    boxShadow: '0 8px 20px rgba(58, 44, 24, 0.15)',
  },
  clip: {
    overflow: 'hidden',
  },
  top: {
    boxShadow: '0 1px 2px rgba(58, 44, 24, 0.28)',
  },
  lifted: {
    boxShadow: '0 3px 9px rgba(58, 44, 24, 0.2)',
  },
});
