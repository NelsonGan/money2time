import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import type { InstalmentProgress } from '../lib/instalmentPlan';
import { pileLayout } from '../lib/paymentCard';
import { cardBodyHeight, cardSpaceLayout, FOLD } from './PaymentCard';

/** A card's place in the pile, which it springs to when the pile rearranges. */
function PileSlot({
  top,
  order,
  children,
}: {
  top: number;
  order: number;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const y = useSharedValue(top);
  useEffect(() => {
    y.value = reduceMotion ? top : withSpring(top, FOLD);
  }, [reduceMotion, top, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[styles.slot, { zIndex: order }, style]}>{children}</Animated.View>;
}

/**
 * Cards tucked under one another like a wallet's, at most one of them open.
 * Opening one folds it down and slides the ones after it out of the way.
 */
export function CardPile({
  plans,
  openId,
  width,
  renderCard,
}: {
  plans: readonly InstalmentProgress[];
  openId: string | null;
  width: number;
  renderCard: (plan: InstalmentProgress) => React.ReactElement;
}) {
  const reduceMotion = useReducedMotion();
  const { tops, height } = pileLayout(
    plans.map((plan) => cardBodyHeight(cardSpaceLayout(plan, width))),
    plans.findIndex((plan) => plan.rule.id === openId),
  );
  const pileHeight = useSharedValue(height);
  useEffect(() => {
    pileHeight.value = reduceMotion ? height : withSpring(height, FOLD);
  }, [height, pileHeight, reduceMotion]);
  const style = useAnimatedStyle(() => ({ height: pileHeight.value }));

  return (
    <Animated.View style={[{ width }, style]}>
      {plans.map((plan, index) => (
        <PileSlot key={plan.rule.id} top={tops[index]!} order={index}>
          {renderCard(plan)}
        </PileSlot>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
