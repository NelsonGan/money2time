import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Platform,
  type StyleProp,
  StyleSheet,
  type TextLayoutEvent,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { splitLetters } from '~/utils/letters';

import { Text } from './text';

/** Each letter starts this long after the one before it. */
const STAGGER_MS = 17;
const OUT_MS = 170;
const IN_MS = 330;
/** The new letters start while the old ones are still leaving. */
const OVERLAP_MS = 70;
/** A long text turns a few letters at a time, so it takes no longer and costs no more. */
const MAX_PARTS = 26;
/** How far a letter travels, as a share of its line. */
const TRAVEL = 0.62;
/** Shown as it is when its lines are not reported by then. */
const LAYOUT_TIMEOUT_MS = 900;

/**
 * iOS draws nothing outside a text's own box, and the signs that Hindi and Thai
 * write above their letters reach over the top of the line. This gives them the
 * room without moving the text.
 */
const HEADROOM = Platform.OS === 'ios' ? { paddingTop: 9, marginTop: -9 } : null;

interface Line {
  text: string;
  x: number;
  y: number;
  height: number;
}

interface Part {
  text: string;
  /** Its place in its line. Every line starts its own wave, so a second line does not
      linger over what moves up under it. */
  order: number;
}

function partsOf(lines: Line[]): { line: Line; parts: Part[] }[] {
  const letters = lines.map((line) => splitLetters(line.text.replace(/\s+$/, '')));
  const size = Math.max(
    1,
    Math.ceil(letters.reduce((sum, { length }) => sum + length, 0) / MAX_PARTS),
  );
  return lines.map((line, index) => {
    const parts: Part[] = [];
    const own = letters[index] ?? [];
    for (let i = 0; i < own.length; i += size) {
      const text = own
        .slice(i, i + size)
        .join('')
        // A plain space at either end of a text takes no room.
        .replace(/ /g, '\u00A0');
      parts.push({ text, order: parts.length });
    }
    return { line, parts };
  });
}

const Letter = memo(function LetterImpl({
  clock,
  start,
  leaving,
  travel,
  children,
}: {
  clock: SharedValue<number>;
  start: number;
  leaving: boolean;
  travel: number;
  children: React.ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const share = Math.min(1, Math.max(0, (clock.get() - start) / (leaving ? OUT_MS : IN_MS)));
    if (leaving) {
      const gone = share * share;
      return {
        opacity: 1 - share,
        transform: [
          { perspective: 400 },
          { translateY: -gone * travel },
          { rotateX: `${gone * 70}deg` },
        ],
      };
    }
    // Lands a little past its place and settles.
    const left = share - 1;
    const landed = 1 + 2.1 * left * left * left + 1.1 * left * left;
    return {
      opacity: Math.min(1, share * 2.2),
      transform: [
        { perspective: 400 },
        { translateY: (1 - landed) * travel },
        { rotateX: `${(landed - 1) * 70}deg` },
      ],
    };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
});

/** What a line says, without its spaces and the mark that it was cut off. */
const squash = (text: string) => text.replace(/\s+/g, '').replace(/(?:…|\.{3})$/, '');

const lastOrder = (rows: ReturnType<typeof partsOf>) =>
  Math.max(0, ...rows.map(({ parts }) => parts.length - 1));

type Look = Omit<
  React.ComponentPropsWithoutRef<typeof Text>,
  'children' | 'style' | 'adjustsFontSizeToFit'
>;

/**
 * One change of text: the old letters go and the new ones come. Every change is
 * a new one of these, so its clocks stand at zero from its first frame. Clocks
 * left over from the change before would show the end of this one first.
 */
function Turn({
  id,
  from,
  to,
  delay,
  look,
  onDone,
}: {
  id: number;
  from: Line[];
  /** `null` until the new text has been measured. */
  to: Line[] | null;
  delay: number;
  look: Look;
  onDone: (id: number) => void;
}) {
  // Two clocks, in milliseconds: the old letters leave at once, the new ones come
  // when they have been measured, which a busy moment can hold up.
  const out = useSharedValue(0);
  const into = useSharedValue(0);
  const old = useMemo(() => partsOf(from), [from]);
  const next = useMemo(() => (to ? partsOf(to) : null), [to]);

  useEffect(() => {
    const length = delay + lastOrder(old) * STAGGER_MS + OUT_MS;
    out.set(withTiming(length, { duration: length, easing: Easing.linear }));
  }, [delay, old, out]);

  useEffect(() => {
    if (!next) {
      const giveUp = setTimeout(() => onDone(id), LAYOUT_TIMEOUT_MS);
      return () => clearTimeout(giveUp);
    }
    const length = delay + OVERLAP_MS + lastOrder(next) * STAGGER_MS + IN_MS;
    into.set(
      withTiming(length, { duration: length, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(onDone, id);
      }),
    );
    return undefined;
  }, [delay, id, into, next, onDone]);

  const letters = (rows: ReturnType<typeof partsOf>, leaving: boolean) =>
    rows.map(({ line, parts }) => (
      <View key={`${leaving}-${line.y}`} style={[styles.line, { left: line.x, top: line.y }]}>
        {parts.map((part) => (
          <Letter
            key={part.order}
            clock={leaving ? out : into}
            start={delay + part.order * STAGGER_MS + (leaving ? 0 : OVERLAP_MS)}
            leaving={leaving}
            travel={line.height * TRAVEL}
          >
            <Text {...look} style={HEADROOM} numberOfLines={1}>
              {part.text}
            </Text>
          </Letter>
        ))}
      </View>
    ));

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {letters(old, true)}
      {next ? letters(next, false) : null}
    </View>
  );
}

type TurningTextProps = Look & {
  children: string;
  /** Where it sits. How it looks goes in `variant`, `tone` and `className`: each letter takes those. */
  containerStyle?: StyleProp<ViewStyle>;
  /** Before the first letter turns, so that a page changes from the top down. */
  delay?: number;
};

/**
 * A text that turns over letter by letter when it changes, as a flap board
 * does. While it lies still it is one ordinary `Text`, so its shape, its line
 * breaks and what a screen reader says are the system's own.
 */
export function TurningText({
  children: text,
  containerStyle,
  delay = 0,
  ...look
}: TurningTextProps) {
  const reduceMotion = useReducedMotion();
  const [laid, setLaid] = useState<{ text: string; lines: Line[] } | null>(null);
  const [shown, setShown] = useState(text);
  const [turn, setTurn] = useState<{ id: number; from: Line[]; to: Line[] | null } | null>(null);

  if (text !== shown) {
    setShown(text);
    setTurn(
      reduceMotion || laid?.text !== shown
        ? null
        : { id: (turn?.id ?? 0) + 1, from: laid.lines, to: null },
    );
  }

  const handleLayout = (event: TextLayoutEvent) => {
    const lines = event.nativeEvent.lines.map(({ text: line, x, y, height }) => ({
      text: line,
      x,
      y,
      height,
    }));
    // A layout of the text before this one can still arrive: it says something else.
    // One that is cut off (`numberOfLines`) says the start of this one.
    const said = squash(lines.map((line) => line.text).join(''));
    const whole = squash(text);
    if (said !== whole && !(look.numberOfLines && said && whole.startsWith(said))) return;
    setLaid({ text, lines });
    setTurn((current) => (current && current.to === null ? { ...current, to: lines } : current));
  };

  const handleDone = useCallback(
    (id: number) => setTurn((current) => (current?.id === id ? null : current)),
    [],
  );

  return (
    <View style={containerStyle}>
      <Text {...look} style={[HEADROOM, turn && styles.hidden]} onTextLayout={handleLayout}>
        {text}
      </Text>
      {turn ? <Turn key={turn.id} {...turn} delay={delay} look={look} onDone={handleDone} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { position: 'absolute', flexDirection: 'row' },
  hidden: { opacity: 0 },
});
