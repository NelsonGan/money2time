import { ChevronDown, ChevronRight, Stamp } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { CategoryEmoji } from '~/components/ui/CategoryEmoji';
import { Text } from '~/components/ui/text';
import { useApp } from '~/context/AppContext';
import { usePageFade } from '~/hooks/usePageFade';
import { usePressScale } from '~/hooks/usePressScale';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { MASKED_AMOUNT } from '~/utils/amountMask';
import { formatAmount } from '~/utils/formatters';

import { useStrikes } from '../hooks/useStrikes';
import type { InstalmentEntry, InstalmentProgress } from '../lib/instalmentPlan';
import {
  type CardStock,
  isFullyPaid,
  type SpaceLayout,
  spaceLayout,
  STRIP_HEIGHT,
} from '../lib/paymentCard';
import { PaidMark } from './PaidMark';
import { PaymentSpaces } from './PaymentSpaces';
import { RubberStamp } from './RubberStamp';

/** Shared by a card's fold and the pile making room for it, so they move as one. */
export const FOLD = { mass: 1, stiffness: 190, damping: 25 };
const CORNER = 22;
const SIDE = 16;
const GRID_TOP = 14;
const GRID_BOTTOM = 10;
const FOOT_HEIGHT = 62;
const NOTCH = 9;
const TILE = 42;
const PAID_SIZE = 40;
const HOLE_SPACING = 7;

export function cardSpaceLayout(plan: InstalmentProgress, width: number): SpaceLayout {
  return spaceLayout(plan.entries.length, width - SIDE * 2);
}

/** What unfolds under a card's strip: its spaces, and what is left to pay. */
export function cardBodyHeight({ rows, cell }: SpaceLayout): number {
  return GRID_TOP + rows * cell + GRID_BOTTOM + FOOT_HEIGHT;
}

function PayButton({ stock, onPress }: { stock: CardStock; onPress: () => void }) {
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.94 });
  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      hitSlop={6}
      accessibilityRole="button"
    >
      <Animated.View style={[styles.pay, { backgroundColor: stock.ink }, animatedStyle]}>
        <Stamp size={16} color={stock.paper} strokeWidth={2.4} />
        <Text
          numberOfLines={1}
          variant="title"
          className="text-[15px] leading-6"
          style={{ color: stock.paper }}
        >
          {I18n.t('instalments.pay_now')}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

/** How much of the plan is behind it, for a card whose spaces are folded away. */
function Tally({ plan, stock }: { plan: InstalmentProgress; stock: CardStock }) {
  const done = plan.entries.length === 0 ? 0 : plan.paidCount / plan.entries.length;
  return (
    <View className="items-end gap-1">
      <Text variant="mono" className="text-[15px] leading-[19px]" style={{ color: stock.ink }}>
        {I18n.t('instalments.paid_of', { paid: plan.paidCount, count: plan.entries.length })}
      </Text>
      <View style={[styles.track, { backgroundColor: stock.edge }]}>
        <View style={[styles.fill, { width: `${done * 100}%`, backgroundColor: stock.ink }]} />
      </View>
    </View>
  );
}

/** The holes a card folds along, and the half circles cut out where they end. */
function Perforation({ stock, width }: { stock: CardStock; width: number }) {
  const holes = useMemo(() => {
    let path = '';
    for (let x = NOTCH * 2; x <= width - NOTCH * 2; x += HOLE_SPACING) path += `M${x} 1h0`;
    return path;
  }, [width]);
  return (
    <Svg width={width} height={2} style={styles.holes}>
      <Path
        d={holes}
        stroke={stock.soft}
        strokeOpacity={0.6}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

interface PaymentCardProps {
  plan: InstalmentProgress;
  stock: CardStock;
  width: number;
  isOpen: boolean;
  /** On screen, so a payment made now is stamped for the user to see. */
  isShown: boolean;
  /** The eye hides every amount. */
  hideAmounts?: boolean;
  /** Under the name: the next payment, or what the plan is filed under. */
  meta: string;
  /** At the foot of a plan still being paid, beside Pay now. */
  figure: { amount: string; label: string };
  /** For a sample outside the Instalments page: art for a plan with no category. */
  icon?: string;
  /** What lies over the page's background behind the card, seen through its notches. */
  tint?: string;
  /** Pressing the card: opens a closed one, and the plan behind an open one. */
  onPress?: () => void;
  onPay?: () => void;
  onPressEntry?: (entry: InstalmentEntry) => void;
}

/**
 * A plan as the card a shop stamps with every payment. Closed, it is a strip
 * that says what it is and how far along. Open, its lower half folds down to
 * show a space for each payment.
 */
export function PaymentCard({
  plan,
  stock,
  width,
  isOpen,
  isShown,
  hideAmounts = false,
  meta,
  figure,
  icon,
  tint,
  onPress,
  onPay,
  onPressEntry,
}: PaymentCardProps) {
  const { settings, getCategoryById } = useApp();
  const reduceMotion = useReducedMotion();
  const { solid: pageColor } = usePageFade();
  const { rule } = plan;
  const category = rule.categoryId ? getCategoryById(rule.categoryId) : undefined;
  const parent = category?.parentId ? getCategoryById(category.parentId) : undefined;
  const money = (amount: number) =>
    hideAmounts ? MASKED_AMOUNT : formatAmount(amount, settings, { currencyCode: rule.currency });
  const fullyPaid = isFullyPaid(plan);

  const layout = useMemo(() => cardSpaceLayout(plan, width), [plan, width]);
  const bodyHeight = cardBodyHeight(layout);
  const run = useStrikes(plan, layout, isShown && isOpen);

  // The spaces are drawn the first time a card opens, and stay for the next.
  const [hasOpened, setHasOpened] = useState(isOpen);
  if (isOpen && !hasOpened) setHasOpened(true);

  const unfold = useSharedValue(isOpen ? 1 : 0);
  useEffect(() => {
    const target = isOpen ? 1 : 0;
    unfold.value = reduceMotion ? target : withSpring(target, FOLD);
  }, [isOpen, reduceMotion, unfold]);

  /** The card gives a little under the first strike, and more under PAID. */
  const thud = useSharedValue(0);
  useEffect(() => {
    const first = run.strikes[0];
    if (reduceMotion || !first) return;
    const press = (at: number, depth: number) =>
      withDelay(at, withSequence(withTiming(depth, { duration: 50 }), withSpring(0, FOLD)));
    thud.value =
      run.paidAt === null
        ? press(first.at, 1)
        : withSequence(withDelay(run.paidAt, withTiming(2, { duration: 60 })), withSpring(0, FOLD));
  }, [reduceMotion, run, thud]);

  /** The seals fade behind a PAID that has just landed. */
  const faded = useSharedValue(fullyPaid ? 1 : 0);
  useEffect(() => {
    const target = fullyPaid ? 1 : 0;
    faded.value =
      run.paidAt === null || reduceMotion
        ? target
        : withDelay(Math.max(0, run.paidAt - 160), withTiming(target, { duration: 260 }));
  }, [faded, fullyPaid, reduceMotion, run]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: thud.value * 2 }, { scale: 1 - thud.value * 0.012 }],
  }));
  const stripStyle = useAnimatedStyle(() => {
    const corner = CORNER * (1 - Math.min(1, Math.max(0, unfold.value)));
    return { borderBottomLeftRadius: corner, borderBottomRightRadius: corner };
  });
  const seamStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, unfold.value * 1.5) }));
  const bodyStyle = useAnimatedStyle(() => {
    const turned = Math.min(1, Math.max(0, unfold.value));
    return {
      opacity: turned > 0.02 ? 1 : 0,
      transform: [{ perspective: 900 }, { rotateX: `${(turned - 1) * 90}deg` }],
    };
  });
  const shadeStyle = useAnimatedStyle(() => ({
    opacity: 0.28 * (1 - Math.min(1, Math.max(0, unfold.value))),
  }));
  const spacesStyle = useAnimatedStyle(() => ({ opacity: 1 - faded.value * 0.66 }));

  const press = onPress
    ? () => {
        void triggerHaptic('selection');
        onPress();
      }
    : undefined;
  const tally = I18n.t('instalments.progress_meta', {
    paid: plan.paidCount,
    count: plan.entries.length,
    amount: money(plan.paidAmount),
  });
  /** A press unfolds it; on an open or a finished card, it goes to the plan. */
  const unfolds = !isOpen && !plan.complete;
  const Chevron = unfolds ? ChevronDown : ChevronRight;

  return (
    <Animated.View style={[{ width, height: STRIP_HEIGHT + (isOpen ? bodyHeight : 0) }, cardStyle]}>
      <Animated.View style={[styles.strip, { backgroundColor: stock.paper }, stripStyle]}>
        <Pressable
          onPress={press}
          disabled={!press}
          accessibilityRole={press ? 'button' : 'text'}
          accessibilityState={press && !plan.complete ? { expanded: isOpen } : undefined}
          accessibilityLabel={[rule.name, meta, tally].filter(Boolean).join(', ')}
          accessibilityHint={press && !unfolds ? I18n.t('instalments.view_plan') : undefined}
          style={[styles.stripRow, !press && styles.stripAlone]}
        >
          <View style={[styles.tile, { backgroundColor: stock.blank }]}>
            <CategoryEmoji
              icon={category?.icon ?? icon}
              parentIcon={parent?.icon}
              size={Math.round(TILE * 0.7)}
            />
          </View>
          <View className="min-w-0 flex-1 gap-0.5">
            <Text
              // A plan's own page is where its whole name is read.
              numberOfLines={press ? 1 : 2}
              variant="bodyStrong"
              className="text-[17px] leading-[22px]"
              style={{ color: stock.ink }}
            >
              {rule.name}
            </Text>
            {meta ? (
              <Text
                numberOfLines={1}
                className="text-[13px] leading-[18px]"
                style={{ color: stock.soft }}
              >
                {meta}
              </Text>
            ) : null}
          </View>
          {fullyPaid && !isOpen ? (
            <PaidMark fontSize={15} paper={stock.paper} />
          ) : (
            <Tally plan={plan} stock={stock} />
          )}
          {press && !plan.complete ? <Chevron size={16} color={stock.soft} /> : null}
        </Pressable>
      </Animated.View>

      {hasOpened ? (
        <Animated.View
          pointerEvents={isOpen ? 'box-none' : 'none'}
          accessibilityElementsHidden={!isOpen}
          importantForAccessibility={isOpen ? 'auto' : 'no-hide-descendants'}
          style={[
            styles.body,
            { width, height: bodyHeight, backgroundColor: stock.paper },
            bodyStyle,
          ]}
        >
          <Pressable onPress={press} disabled={!press} accessible={false} style={styles.grid}>
            <Animated.View style={spacesStyle}>
              <PaymentSpaces
                plan={plan}
                layout={layout}
                stock={stock}
                landings={run.landings}
                onPressEntry={onPressEntry}
              />
            </Animated.View>
            {fullyPaid ? (
              <View style={styles.paid} pointerEvents="none">
                <PaidMark
                  key={run.id}
                  fontSize={Math.min(PAID_SIZE, layout.rows * layout.cell * 0.42)}
                  paper={stock.paper}
                  landsAt={run.paidAt}
                />
              </View>
            ) : null}
            <View
              style={[
                styles.stampFrame,
                { width: layout.columns * layout.cell, height: layout.rows * layout.cell },
              ]}
              pointerEvents="none"
            >
              <RubberStamp key={run.id} strikes={run.strikes} />
            </View>
          </Pressable>
          <View style={styles.foot}>
            <View className="min-w-0 flex-1">
              <Text
                variant="mono"
                numberOfLines={1}
                className="text-[19px] leading-[24px]"
                style={{ color: stock.ink }}
              >
                {plan.complete ? money(plan.paidAmount) : figure.amount}
              </Text>
              <Text
                numberOfLines={1}
                className="text-[12px] leading-[16px]"
                style={{ color: stock.soft }}
              >
                {plan.complete
                  ? I18n.t(fullyPaid ? 'instalments.status_paid' : 'instalments.section_finished')
                  : figure.label}
              </Text>
            </View>
            {onPay && plan.next ? <PayButton stock={stock} onPress={onPay} /> : null}
          </View>
          <Animated.View pointerEvents="none" style={[styles.shade, shadeStyle]} />
        </Animated.View>
      ) : null}

      <Animated.View pointerEvents="none" style={[styles.seam, { width }, seamStyle]}>
        <Perforation stock={stock} width={width} />
        <View style={[styles.notch, { left: -NOTCH, backgroundColor: pageColor }]}>
          {tint ? <View style={[styles.notchTint, { backgroundColor: tint }]} /> : null}
        </View>
        <View style={[styles.notch, { right: -NOTCH, backgroundColor: pageColor }]}>
          {tint ? <View style={[styles.notchTint, { backgroundColor: tint }]} /> : null}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  strip: {
    height: STRIP_HEIGHT,
    borderTopLeftRadius: CORNER,
    borderTopRightRadius: CORNER,
    boxShadow: '0 -2px 10px rgba(58, 44, 24, 0.10)',
  },
  // Level with what shows of a closed card, not with all of it.
  stripRow: {
    height: STRIP_HEIGHT,
    paddingTop: 1,
    paddingBottom: 11,
    paddingHorizontal: SIDE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  // On the plan's own page, where nothing covers its foot.
  stripAlone: {
    paddingTop: 7,
    paddingBottom: 9,
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    width: 46,
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: 5,
    borderRadius: 3,
  },
  body: {
    position: 'absolute',
    top: STRIP_HEIGHT,
    borderBottomLeftRadius: CORNER,
    borderBottomRightRadius: CORNER,
    boxShadow: '0 8px 18px rgba(58, 44, 24, 0.10)',
    transformOrigin: 'top',
  },
  grid: {
    flex: 1,
    paddingTop: GRID_TOP,
    alignItems: 'center',
  },
  stampFrame: {
    position: 'absolute',
    top: GRID_TOP,
  },
  paid: {
    position: 'absolute',
    top: GRID_TOP,
    left: 0,
    right: 0,
    bottom: GRID_BOTTOM,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foot: {
    height: FOOT_HEIGHT,
    paddingHorizontal: SIDE,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pay: {
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  shade: {
    ...StyleSheet.absoluteFill,
    borderBottomLeftRadius: CORNER,
    borderBottomRightRadius: CORNER,
    backgroundColor: '#000000',
  },
  seam: {
    position: 'absolute',
    top: STRIP_HEIGHT - NOTCH,
    height: NOTCH * 2,
    overflow: 'hidden',
  },
  holes: {
    position: 'absolute',
    top: NOTCH - 1,
  },
  notch: {
    position: 'absolute',
    top: 0,
    width: NOTCH * 2,
    height: NOTCH * 2,
    borderRadius: NOTCH,
    overflow: 'hidden',
  },
  notchTint: {
    flex: 1,
  },
});
