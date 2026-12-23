import React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { Text } from '~/components/ui';
import {
  type RecurringCharge,
  type RecurringDay,
  runsMostDays,
} from '~/features/settings/lib/recurringMonth';
import { I18n } from '~/lib/i18n';
import { dateFormat } from '~/utils/dateFormat';
import { dateFromDayKeyLocal } from '~/utils/formatters';

import type { CalendarPaper } from './calendarPaper';
import { type ChargeArt, ChargeSticker } from './ChargeSticker';

const PAIRED_SCALE = 0.8;

/** What a day has to show, worked out once for every design. */
export interface DaySummary {
  /** Charges that get a sticker; the ones that run most days get a dot. */
  stuck: RecurringCharge[];
  hasDot: boolean;
  isPaid: boolean;
  isOverdue: boolean;
}

export function summaryOf(day: RecurringDay): DaySummary {
  const stuck = day.charges.filter((charge) => !runsMostDays(charge.rule));
  return {
    stuck,
    hasDot: stuck.length < day.charges.length,
    isPaid: day.charges.length > 0 && day.charges.every((charge) => charge.status === 'paid'),
    isOverdue: day.charges.some((charge) => charge.status === 'overdue'),
  };
}

/** A day of the month: a button when it has charges, else only read out. */
export function DayButton({
  day,
  isPaid,
  selected,
  style,
  onPress,
  children,
}: {
  day: RecurringDay;
  isPaid: boolean;
  selected: boolean;
  style: ViewStyle;
  /** Null on a preview, whose days are only looked at. */
  onPress: ((dayKey: string) => void) | null;
  children: React.ReactNode;
}) {
  if (!onPress) return <View style={[styles.cell, style]}>{children}</View>;

  // On a day partly paid, only what is still to come counts as due.
  const count = isPaid
    ? day.charges.length
    : day.charges.filter((charge) => charge.status !== 'paid').length;
  const date = dateFormat({ weekday: 'long', month: 'long', day: 'numeric' }).format(
    dateFromDayKeyLocal(day.dayKey),
  );
  const status =
    count > 0
      ? I18n.t(isPaid ? 'recurring.day_paid_count' : 'recurring.day_due_count', { count })
      : I18n.t('recurring.day_nothing_due');
  const label = `${date}, ${status}`;
  if (count === 0) {
    return (
      <View
        accessible
        accessibilityRole="text"
        accessibilityLabel={label}
        style={[styles.cell, style]}
      >
        {children}
      </View>
    );
  }
  return (
    <Pressable
      onPress={() => onPress(day.dayKey)}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={[styles.cell, style]}
    >
      {children}
    </Pressable>
  );
}

/** A day's stickers in a square: one, or two overlapping with a count of the rest. */
export function DayStickers({
  stuck,
  size,
  centerY,
  order,
  raised,
  paper,
  artFor,
  children,
}: {
  stuck: readonly RecurringCharge[];
  size: number;
  /** Where on the page the day is, for the page turn. */
  centerY: number;
  order: number;
  raised: boolean;
  paper: CalendarPaper;
  artFor: (charge: RecurringCharge) => ChargeArt;
  /** Drawn over the stickers: the day's number, for most designs. */
  children?: React.ReactNode;
}) {
  const shown = stuck.slice(0, 2);
  const more = stuck.length - shown.length;
  const isPair = shown.length > 1;
  return (
    <View style={{ width: size, height: size }}>
      {shown.map((charge, index) => (
        <View
          key={charge.key}
          style={[
            styles.sticker,
            // The second of a pair sits on the first, up and to the right.
            isPair && (index === 0 ? styles.pairBack : styles.pairFront),
          ]}
        >
          <ChargeSticker
            art={artFor(charge)}
            ruleId={charge.ruleId}
            size={isPair ? Math.round(size * PAIRED_SCALE) : size}
            centerY={centerY}
            order={order}
            raised={raised}
            tile={paper.tile}
          />
        </View>
      ))}
      {children}
      {more > 0 ? (
        <View style={[styles.more, { backgroundColor: paper.accent }]}>
          <Text className="text-[8px] font-bold leading-[11px]" style={{ color: paper.onAccent }}>
            {`+${more}`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sticker: {
    position: 'absolute',
  },
  pairBack: {
    left: -3,
    bottom: -1,
  },
  pairFront: {
    right: -5,
    top: -3,
  },
  more: {
    position: 'absolute',
    left: -6,
    top: -5,
    minWidth: 15,
    paddingHorizontal: 3,
    borderRadius: 7,
    alignItems: 'center',
  },
});
