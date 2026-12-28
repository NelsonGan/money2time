import React, { useEffect, useImperativeHandle, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  interpolate,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';

export interface DeckCard {
  key: string;
  /** Read out in place of the drawing. */
  label: string;
  face: React.ReactNode;
}

export interface WidgetDeckHandle {
  /** Deals the cards above it away, or back, until it is on top. */
  show: (key: string) => void;
}

const SPRING = { mass: 1, stiffness: 210, damping: 22 };
/** How far each card reaches below the one on top of it. */
const PEEK = 10;
const SHRINK = 0.06;
/** Cards seen behind the top one. */
const BEHIND = 2;
/** Room for a card to clear the screen's edge, tilted. */
const CLEAR = 48;
const TILT = 9;
const DOT = 7;

function Card({
  index,
  position,
  spread,
  width,
  height,
  children,
}: {
  index: number;
  position: SharedValue<number>;
  spread: SharedValue<number>;
  width: number;
  height: number;
  children: React.ReactNode;
}) {
  const colors = useThemeColors();
  const style = useAnimatedStyle(() => {
    // Below 0 the card is on its way off; above, how deep in the stack it lies.
    const place = index - position.get();
    const off = Math.min(place, 0);
    const depth = Math.min(Math.max(place, 0), BEHIND + 1);
    const scale = 1 - depth * SHRINK;
    return {
      opacity: interpolate(place, [-1.2, -1, BEHIND, BEHIND + 0.8], [0, 1, 1, 0], 'clamp'),
      transform: [
        { translateX: off * (width + CLEAR) },
        // It shrinks around its middle, so its foot has that much to make up.
        { translateY: (((1 - scale) * height) / 2 + depth * PEEK) * spread.get() - off * 14 },
        { rotateZ: `${off * TILT}deg` },
        { scale },
      ],
    };
  });
  // Lighter the deeper it lies, so that its edge does not read as a heavy shadow.
  const veil = useAnimatedStyle(() => ({
    opacity: interpolate(index - position.get(), [0, 1, 2], [0, 0.5, 0.7], 'clamp'),
  }));
  return (
    <Animated.View
      style={[styles.card, { width, height, zIndex: -index, backgroundColor: colors.card }, style]}
    >
      {children}
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.veil, { backgroundColor: colors.background }, veil]}
      />
    </Animated.View>
  );
}

function Dot({ index, position }: { index: number; position: SharedValue<number> }) {
  const colors = useThemeColors();
  const style = useAnimatedStyle(() => {
    const near = Math.max(0, 1 - Math.abs(index - position.get()));
    return { width: DOT + near * 12, opacity: 0.22 + near * 0.78 };
  });
  return <Animated.View style={[styles.dot, { backgroundColor: colors.primary }, style]} />;
}

/**
 * A stack of cards to swipe through: the top one follows the finger, tilts and
 * flies off, while the next comes forward. The other way deals it back.
 */
export function WidgetDeck({
  ref,
  cards,
  width,
  height,
}: {
  ref?: React.Ref<WidgetDeckHandle>;
  cards: readonly DeckCard[];
  width: number;
  height: number;
}) {
  const last = cards.length - 1;
  /** The card on top, with fractions between two. */
  const position = useSharedValue(0);
  /** Where it is headed, which a swipe before it gets there counts from. */
  const target = useSharedValue(0);
  const from = useSharedValue(0);
  const spread = useSharedValue(0);
  const [top, setTop] = useState(0);

  useEffect(() => {
    spread.set(withSpring(1, { mass: 1, stiffness: 120, damping: 14 }));
  }, [spread]);
  useEffect(() => {
    if (target.get() <= last) return;
    target.set(last);
    position.set(last);
  }, [last, position, target]);
  useAnimatedReaction(
    () => Math.min(Math.max(Math.round(position.get()), 0), last),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setTop, now);
    },
  );

  const goTo = (index: number) => {
    const next = Math.min(Math.max(index, 0), last);
    target.set(next);
    position.set(withSpring(next, SPRING));
  };
  useImperativeHandle(ref, () => ({
    show: (key) => {
      const index = cards.findIndex((card) => card.key === key);
      if (index >= 0) goTo(index);
    },
  }));

  const pan = Gesture.Pan()
    .enabled(last > 0)
    // Sideways only, so the page still scrolls from here.
    .activeOffsetX([-10, 10])
    .failOffsetY([-14, 14])
    .onStart(({ translationX }) => {
      cancelAnimation(position);
      // Without what the finger moved before this counted as a swipe.
      from.set(position.get() + translationX / width);
    })
    .onUpdate(({ translationX }) => {
      const to = from.get() - translationX / width;
      const inside = Math.min(Math.max(to, 0), last);
      // Past either end it gives a little, and comes back.
      position.set(inside + (to - inside) * 0.22);
    })
    .onEnd(({ velocityX }, isDone) => {
      const start = target.get();
      // One the system took away counts for nothing.
      const moved = isDone ? position.get() - from.get() - (velocityX / width) * 0.22 : 0;
      const next = Math.min(Math.max(start + Math.sign(Math.round(moved)), 0), last);
      if (next !== start) scheduleOnRN(triggerHaptic, 'selection');
      target.set(next);
      position.set(withSpring(next, { ...SPRING, velocity: -velocityX / width }));
    });

  const shown = Math.min(top, last);
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={cards[shown]?.label}
      accessibilityValue={{ min: 1, max: last + 1, now: shown + 1 }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) =>
        goTo(target.get() + (nativeEvent.actionName === 'increment' ? 1 : -1))
      }
      style={{ width, alignSelf: 'center' }}
    >
      <GestureDetector gesture={pan}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ height: height + Math.min(last, BEHIND) * PEEK }}
        >
          {cards.map(({ key, face }, index) => (
            <Card
              key={key}
              index={index}
              position={position}
              spread={spread}
              width={width}
              height={height}
            >
              {face}
            </Card>
          ))}
        </View>
      </GestureDetector>
      {last > 0 ? (
        <View style={styles.dots}>
          {cards.map(({ key }, index) => (
            <Dot key={key} index={index} position={position} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    borderRadius: 26,
    ...Platform.select({
      ios: {
        shadowColor: '#141E1A',
        shadowOpacity: 0.13,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
      },
    }),
  },
  veil: { borderRadius: 26 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 14 },
  dot: { height: DOT, borderRadius: DOT },
});
