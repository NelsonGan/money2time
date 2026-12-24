import React, { memo, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { FONT } from '~/utils/fonts';

import { type FlapCell, flapCells } from './board';
import type { Machine } from './noteStock';

const FLIP_MS = 260;
/** Each flap falls this long after the one to its left, and each row after the one above. */
const FLAP_STEP_MS = 22;
const ROW_STEP_MS = 48;
/** A long board does not keep its last rows waiting. */
const MOST_ROWS_LATE = 8;

/** At full size; a long amount is set smaller, and then closer together too. */
const FLAP = { width: 18, height: 28, font: 19, gap: 2, mark: 6 };
const CLOSE = 0.8;
const SMALLEST = 0.62;

interface FlapSize {
  width: number;
  /** Even, so that both halves are whole points. */
  height: number;
  font: number;
  mark: number;
  gap: number;
}

/** The largest that `cells` fit in `maxWidth`, down to where they could not be read. */
function flapSize(cells: readonly FlapCell[], maxWidth: number): FlapSize {
  const inFull = cells.reduce((sum, { isMark }) => sum + (isMark ? FLAP.mark : FLAP.width), 0);
  const scaleAt = (gap: number) => (maxWidth - gap * (cells.length - 1)) / inFull;
  const gap = scaleAt(FLAP.gap) < CLOSE ? 1 : FLAP.gap;
  const scale = Math.max(SMALLEST, Math.min(1, scaleAt(gap)));
  return {
    // Down, so that a row never takes more than it was given.
    width: Math.floor(FLAP.width * scale),
    height: 2 * Math.round((FLAP.height * scale) / 2),
    font: Math.round(FLAP.font * scale * 2) / 2,
    mark: Math.floor(FLAP.mark * scale),
    gap,
  };
}

interface FlapLook {
  size: FlapSize;
  machine: Machine;
}

/**
 * The upper or lower half of a character, for the half flap it is printed on.
 * React Native's own Text: a full board has a few hundred of these, and the
 * app's works out its classes for every one.
 */
function HalfChar({ char, isTop, size, machine }: FlapLook & { char: string; isTop: boolean }) {
  return (
    <Text
      allowFontScaling={false}
      style={[
        styles.char,
        {
          top: isTop ? 0 : -size.height / 2,
          width: size.width,
          height: size.height,
          lineHeight: size.height,
          fontSize: size.font,
          color: machine.digit,
        },
      ]}
    >
      {char}
    </Text>
  );
}

const topLeaf = ({ size, machine }: FlapLook) => ({
  width: size.width,
  height: size.height / 2,
  backgroundColor: machine.flap,
});
const lowLeaf = ({ size, machine }: FlapLook) => ({
  width: size.width,
  height: size.height / 2,
  backgroundColor: machine.flapLow,
});

/** One flap on its way down: the old character folds away over the new one. */
function Fall({
  from,
  to,
  delay,
  ...look
}: FlapLook & { from: string; to: string; delay: number }) {
  const turn = useSharedValue(0);
  useEffect(() => {
    turn.set(
      withDelay(delay, withTiming(1, { duration: FLIP_MS, easing: Easing.bezier(0.5, 0, 0.6, 1) })),
    );
    // A new character is a new flap: this one falls once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const topStyle = useAnimatedStyle(() => {
    const at = turn.get();
    return {
      opacity: at < 0.5 ? 1 : 0,
      transform: [{ perspective: 180 }, { rotateX: `${Math.min(0.5, at) * -180}deg` }],
    };
  });
  const lowStyle = useAnimatedStyle(() => {
    const at = turn.get();
    return {
      opacity: at < 0.5 ? 0 : 1,
      transform: [{ perspective: 180 }, { rotateX: `${(1 - Math.max(0.5, at)) * 180}deg` }],
    };
  });
  return (
    <>
      <Animated.View style={[styles.topLeaf, styles.fallingTop, topLeaf(look), topStyle]}>
        <HalfChar char={from} isTop {...look} />
      </Animated.View>
      <Animated.View
        style={[
          styles.lowLeaf,
          styles.fallingLow,
          { top: look.size.height / 2 },
          lowLeaf(look),
          lowStyle,
        ]}
      >
        <HalfChar char={to} isTop={false} {...look} />
      </Animated.View>
    </>
  );
}

/** A character on the board. It flips to a new one, and again on every `wave`. */
const Flap = memo(function FlapImpl({
  char,
  wave,
  delay,
  size,
  machine,
}: FlapLook & { char: string; wave: number; delay: number }) {
  const reduceMotion = useReducedMotion();
  // A flap that joins in, as an amount gains a digit, comes up blank and falls too.
  const [face, setFace] = useState({ run: char === ' ' ? 0 : 1, from: ' ', to: char, wave });
  if (face.to !== char || face.wave !== wave) {
    setFace({ run: face.run + 1, from: face.to, to: char, wave });
  }
  const look = { size, machine };
  const isFalling = face.run > 0 && !reduceMotion;
  return (
    <View style={{ width: size.width, height: size.height }}>
      <View style={[styles.topLeaf, topLeaf(look)]}>
        <HalfChar char={face.to} isTop {...look} />
      </View>
      <View style={[styles.lowLeaf, lowLeaf(look)]}>
        <HalfChar char={isFalling ? face.from : face.to} isTop={false} {...look} />
      </View>
      {isFalling ? (
        <Fall
          // Each fall has a clock of its own, so it never starts from the end of the last one.
          key={face.run}
          from={face.from}
          to={face.to}
          delay={delay}
          {...look}
        />
      ) : null}
      <View style={[styles.fold, { top: size.height / 2 - 0.5, backgroundColor: machine.fold }]} />
    </View>
  );
});

/** An amount in split flaps, with its commas and point printed between them. */
export const FlapAmount = memo(function FlapAmountImpl({
  text,
  maxWidth,
  row,
  wave,
  startAfter,
  machine,
}: {
  text: string;
  maxWidth: number;
  /** Which row of the board it is on: they flip from the top down. */
  row: number;
  /** Counted up to flip every flap, also those that stay the same. */
  wave: number;
  /** Before the board flips for the first time, in ms. */
  startAfter: number;
  machine: Machine;
}) {
  const reduceMotion = useReducedMotion();
  // Blank until the page has slid in.
  const [shown, setShown] = useState({
    text: reduceMotion ? text : text.replace(/[^.,]/g, ' '),
    wave,
    isFirst: true,
  });
  const isBehind = shown.text !== text || shown.wave !== wave;
  const wait = reduceMotion
    ? 0
    : Math.min(row, MOST_ROWS_LATE) * ROW_STEP_MS + (shown.isFirst ? startAfter : 0);
  // Row by row, which is also what keeps so many flaps from starting in one frame.
  useEffect(() => {
    if (!isBehind) return undefined;
    const timer = setTimeout(() => setShown({ text, wave, isFirst: false }), wait);
    return () => clearTimeout(timer);
  }, [isBehind, text, wait, wave]);

  const cells = flapCells(shown.text);
  const size = flapSize(cells, maxWidth);
  return (
    <View
      style={[styles.amount, { gap: size.gap }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {cells.map(({ key, char, isMark }, index) =>
        isMark ? (
          <Text
            key={key}
            allowFontScaling={false}
            style={[
              styles.mark,
              {
                width: size.mark,
                height: size.height,
                lineHeight: size.height,
                fontSize: size.font,
                color: machine.digit,
              },
            ]}
          >
            {char}
          </Text>
        ) : (
          <Flap
            key={key}
            char={char}
            wave={shown.wave}
            delay={index * FLAP_STEP_MS}
            size={size}
            machine={machine}
          />
        ),
      )}
    </View>
  );
});

const RADIUS = 4;

const styles = StyleSheet.create({
  amount: { flexDirection: 'row', alignItems: 'center' },
  topLeaf: {
    overflow: 'hidden',
    borderTopLeftRadius: RADIUS,
    borderTopRightRadius: RADIUS,
  },
  lowLeaf: {
    overflow: 'hidden',
    borderBottomLeftRadius: RADIUS,
    borderBottomRightRadius: RADIUS,
  },
  char: {
    position: 'absolute',
    left: 0,
    fontFamily: FONT.bold,
    fontWeight: '700',
    textAlign: 'center',
    includeFontPadding: false,
  },
  mark: { fontFamily: FONT.bold, fontWeight: '700', textAlign: 'center' },
  fallingTop: { position: 'absolute', top: 0, left: 0, transformOrigin: 'bottom' },
  fallingLow: { position: 'absolute', left: 0, transformOrigin: 'top' },
  fold: { position: 'absolute', left: 0, right: 0, height: 1 },
});
