import { X } from 'lucide-react-native';
import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Text } from '~/components/ui/text';
import { I18n } from '~/lib/i18n';
import { dateFormat } from '~/utils/dateFormat';
import { dateOfStoredDate } from '~/utils/transactionDate';

import type { InstalmentEntry, InstalmentProgress } from '../lib/instalmentPlan';
import {
  type CardStock,
  inkGaps,
  isStamped,
  SEAL_PATH,
  spaceCenter,
  spaceDay,
  type SpaceLayout,
  STAMP_BOX,
  stampTilt,
} from '../lib/paymentCard';

/** Between one stamp showing up and the next when a card is opened, and the most they take. */
const APPEAR_STEP_MS = 26;
const APPEAR_ALL_MS = 420;
const APPEAR = { mass: 0.6, stiffness: 300, damping: 14 };
const LAND_MS = 90;
/** Spaces this far apart can still be hit one at a time. */
const MIN_PRESS_CELL = 36;

/** A few worn stamps to go round: no two neighbours show the same gaps. */
const WEAR = [11, 29, 47, 83, 101].map((seed) => ({
  fine: inkGaps(seed, 26, STAMP_BOX, STAMP_BOX),
  coarse: inkGaps(seed + 7, 7, STAMP_BOX, STAMP_BOX),
}));

/** A month in as few letters as the app's language allows, for the size of a stamp. */
function monthWord(date: Date): string {
  // "Tháng 12" to the formatter; calendars there print "T12".
  if (I18n.locale === 'vi') return `T${date.getMonth() + 1}`;
  return (
    dateFormat({ month: 'short' })
      .format(date)
      // "Dez." but not the Thai "ธ.ค.", whose dots belong together.
      .replace(/^([^.]+)\.$/, '$1')
      .toLocaleUpperCase(I18n.locale)
  );
}

/** "28" and "DEC", as the app's language writes them. */
function dayAndMonth(dateIso: string): { day: string; month: string } {
  const date = dateOfStoredDate(dateIso);
  return { day: String(date.getDate()), month: monthWord(date) };
}

/** Some months are longer than "DEC": shrink them, never cut. */
function monthSize(month: string, size: number): number {
  const widest = (size * 0.74) / (Math.max(month.length, 3) * 0.64);
  return Math.min(size * 0.24, widest);
}

const SpaceLabel = React.memo(function SpaceLabelImpl({
  dateIso,
  size,
  color,
  layout,
  isMonthly,
}: {
  dateIso: string;
  size: number;
  color: string;
  layout: SpaceLayout;
  isMonthly: boolean;
}) {
  const { day, month } = dayAndMonth(dateIso);
  if (layout.label === 'none') return null;
  if (layout.label === 'short') {
    // The day says nothing on a monthly plan, and the month little on a weekly one.
    const text = isMonthly ? month : day;
    const fontSize = isMonthly ? monthSize(month, size * 1.24) : size * 0.36;
    return (
      <Text
        numberOfLines={1}
        variant="bodyStrong"
        style={{ color, fontSize, lineHeight: fontSize * 1.5 }}
      >
        {text}
      </Text>
    );
  }
  const small = monthSize(month, size);
  return (
    <>
      <Text variant="title" style={{ color, fontSize: size * 0.35, lineHeight: size * 0.4 }}>
        {day}
      </Text>
      <Text
        numberOfLines={1}
        variant="bodyStrong"
        style={{ color, fontSize: small, lineHeight: size * 0.3 }}
      >
        {month}
      </Text>
    </>
  );
});

/**
 * The mark a payment leaves: a solid seal with the day it was made cut out of
 * the ink. It lands when the rubber stamp does (`landsAt`), or shows up with
 * the others when its card is opened.
 */
const Seal = React.memo(function SealImpl({
  entry,
  appearsAt,
  landsAt,
  stock,
  layout,
  isMonthly,
}: {
  entry: InstalmentEntry;
  appearsAt: number;
  landsAt: number | null;
  stock: CardStock;
  layout: SpaceLayout;
  isMonthly: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const isStruck = landsAt !== null;
  const shown = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (reduceMotion) return;
    shown.value = isStruck
      ? withDelay(landsAt, withTiming(1, { duration: LAND_MS }))
      : withDelay(appearsAt, withSpring(1, APPEAR));
    // Only how it arrives: once down, it stays as it is.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const tilt = stampTilt(entry.number);
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, shown.value * (isStruck ? 8 : 2)),
    transform: [
      { scale: isStruck ? 1.16 - 0.16 * shown.value : 0.4 + 0.6 * shown.value },
      { rotate: `${tilt}deg` },
    ],
  }));
  const wear = WEAR[entry.number % WEAR.length]!;
  const { size } = layout;
  return (
    <Animated.View style={[styles.mark, { width: size, height: size }, style]}>
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${STAMP_BOX} ${STAMP_BOX}`}
        style={StyleSheet.absoluteFill}
      >
        <Path d={SEAL_PATH} fill={stock.ink} />
        {layout.label === 'none' ? null : (
          <>
            <Path
              d={wear.fine}
              stroke={stock.paper}
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={0.42}
            />
            <Path
              d={wear.coarse}
              stroke={stock.paper}
              strokeWidth={4.6}
              strokeLinecap="round"
              opacity={0.3}
            />
          </>
        )}
      </Svg>
      <SpaceLabel
        dateIso={spaceDay(entry)}
        size={size}
        color={stock.paper}
        layout={layout}
        isMonthly={isMonthly}
      />
    </Animated.View>
  );
});

/** Circles of radius `r` round each middle, as one path. */
function circles(centers: readonly { x: number; y: number }[], r: number): string {
  return centers
    .map(({ x, y }) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`)
    .join('');
}

/**
 * A plan's payments as the spaces of a stamp card: stamped when paid, ringed
 * when next, empty when still to come. A screen reader skips the drawing: the
 * card's label counts the payments, and the plan's schedule lists them.
 */
export const PaymentSpaces = React.memo(function PaymentSpacesImpl({
  plan,
  layout,
  stock,
  landings,
  onPressEntry,
}: {
  plan: InstalmentProgress;
  layout: SpaceLayout;
  stock: CardStock;
  /** Payments being stamped right now, by number, and when each stamp lands. */
  landings: ReadonlyMap<number, number>;
  onPressEntry?: (entry: InstalmentEntry) => void;
}) {
  const { columns, rows, cell, size } = layout;
  const isMonthly = plan.rule.recurrencePattern === 'monthly';
  const next = plan.next?.number;
  const empty = useMemo(
    () =>
      circles(
        plan.entries.flatMap((entry, index) =>
          !isStamped(entry) && entry.number !== next ? [spaceCenter({ columns, cell }, index)] : [],
        ),
        size / 2 - 1,
      ),
    [cell, columns, next, plan.entries, size],
  );
  const appearStep = Math.min(APPEAR_STEP_MS, APPEAR_ALL_MS / Math.max(1, plan.paidCount));
  const canPress = onPressEntry !== undefined && cell >= MIN_PRESS_CELL;

  return (
    <View
      style={{ width: columns * cell, height: rows * cell }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={columns * cell} height={rows * cell} style={StyleSheet.absoluteFill}>
        <Path
          d={empty}
          fill="none"
          stroke={stock.soft}
          strokeOpacity={0.55}
          strokeWidth={1.2}
          strokeDasharray={size > 24 ? '2.5 3.2' : undefined}
        />
      </Svg>
      {plan.entries.map((entry, index) => {
        const { x, y } = spaceCenter(layout, index);
        const isNext = entry.number === next;
        const place = { left: x - cell / 2, top: y - cell / 2, width: cell, height: cell };
        const opens = canPress && (isNext || entry.transactionId !== null);
        return (
          <Pressable
            key={entry.number}
            style={[styles.space, place]}
            disabled={!opens}
            pointerEvents={opens ? 'auto' : 'none'}
            onPress={opens ? () => onPressEntry(entry) : undefined}
          >
            {isStamped(entry) ? (
              <Seal
                entry={entry}
                appearsAt={index * appearStep}
                landsAt={landings.get(entry.number) ?? null}
                stock={stock}
                layout={layout}
                isMonthly={isMonthly}
              />
            ) : entry.status === 'skipped' ? (
              <X size={size * 0.42} color={stock.soft} strokeWidth={2} />
            ) : (
              <View
                // Mounted anew when its turn comes: Android draws a border
                // added to a view already up without its rounded corners.
                key={isNext ? 'next' : 'later'}
                style={[
                  styles.mark,
                  { width: size, height: size, borderRadius: size / 2 },
                  isNext && {
                    borderWidth: size > 24 ? 2.5 : 2,
                    borderColor: stock.ink,
                    backgroundColor: stock.blank,
                  },
                ]}
              >
                <SpaceLabel
                  dateIso={entry.dateIso}
                  size={size}
                  color={isNext ? stock.ink : stock.soft}
                  layout={layout}
                  isMonthly={isMonthly}
                />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  space: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
