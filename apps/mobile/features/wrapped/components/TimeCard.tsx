import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { I18n } from '~/lib/i18n';
import type { UserSettings } from '~/types';
import { FONT } from '~/utils/fonts';
import { dateFromDayKeyLocal } from '~/utils/formatters';

import { useEntrance } from '../hooks/useEntrance';
import { INK } from '../lib/palette';
import { layOutPoster } from '../lib/posterText';
import { counted, monthName, wholeNumber, wholeValue } from '../lib/wrappedFormat';
import type { WrappedStats } from '../lib/wrappedStats';
import { PosterText } from './PosterText';

/** The card as it is drawn, before it is scaled to its width. */
const W = 300;
const HEAD = 100;
const ROWS_TOP = 132;
const ROW = 31;
const FOOT = 56;
const H = ROWS_TOP + ROW * 12 + FOOT;
const EDGE = 14;
const COLUMN = { value: 96, days: 232 };
const NOTCH = 22;

export function timeCardHeight(width: number): number {
  return (width / W) * H;
}

/** When each stamp comes down, in ms; null leaves its box empty, 0 has it there already. */
interface Stamps {
  in: number | null;
  out: number | null;
  /** The first of the twelve rows, and the time from one to the next. */
  rows: { from: number; step: number } | null;
}

/** Everything already on the card: how it is shared. */
export const STAMPED: Stamps = { in: 0, out: 0, rows: { from: 0, step: 0 } };

/**
 * The year as a punch-clock card: clocked in on 1 January, a line for every
 * month, clocked out at the end. Without `showTotal` the months keep their
 * shape, as bars, and lose their figures.
 */
export function TimeCard({
  width,
  stats,
  settings,
  stamps,
  showTotal,
  still,
}: {
  width: number;
  stats: WrappedStats;
  settings: UserSettings;
  stamps: Stamps;
  showTotal: boolean;
  still: boolean;
}) {
  const r = width / W;
  const { locale } = settings;
  const last = dateFromDayKeyLocal(stats.lastDay);
  const biggest = Math.max(...stats.months);
  const boxes = [
    { label: I18n.t('wrapped.card_in'), day: 1, month: 0, at: stamps.in, ink: INK.stamp, tilt: 5 },
    {
      label: I18n.t('wrapped.card_out'),
      day: last.getDate(),
      month: last.getMonth(),
      at: stamps.out,
      ink: INK.stampOut,
      tilt: -7,
    },
  ];
  const total = showTotal
    ? wholeValue(stats.spent, stats.unit, settings)
    : counted('days_logged', stats.loggedDays, locale);

  return (
    <View style={{ width, height: H * r }}>
      <Svg width={width} height={H * r} viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
        <Path d={`M${NOTCH} 0H${W}V${H}H0V${NOTCH}Z`} fill={INK.buff} />
        <Path
          d={`M${EDGE} ${HEAD}H${W - EDGE}M${EDGE} ${ROWS_TOP + 12 * ROW}H${W - EDGE}`}
          stroke={INK.print}
          strokeWidth={2}
        />
        <Path
          d={
            Array.from(
              { length: 12 },
              (_, month) => `M${EDGE} ${ROWS_TOP + month * ROW}H${W - EDGE}`,
            ).join('') + boxes.map((_, box) => `M${150 + box * 71} 14h65v74h-65z`).join('')
          }
          stroke={INK.print}
          strokeWidth={0.8}
          fill="none"
        />
      </Svg>

      <Label r={r} x={34} y={12} width={112}>
        {I18n.t('wrapped.card_name')}
      </Label>
      <Print r={r} x={EDGE} y={37} width={128} size={76} text={String(stats.year)} />
      {boxes.map(({ label, day, month, at, ink, tilt }, box) => (
        <React.Fragment key={label}>
          <Label r={r} x={156 + box * 71} y={17} width={56}>
            {label}
          </Label>
          {at === null ? null : (
            <Stamp at={at} still={still} tilt={tilt} style={place(r, 150 + box * 71, 34, 65)}>
              <PosterText
                layout={layOutPoster(String(day), { width: 60 * r, max: 38 * r })}
                color={ink}
                align="center"
              />
              <View style={{ height: 5 * r }} />
              <PosterText
                layout={layOutPoster(monthName(month, locale, 'short'), {
                  width: 58 * r,
                  max: 21 * r,
                })}
                color={ink}
                align="center"
              />
            </Stamp>
          )}
        </React.Fragment>
      ))}

      <Label r={r} x={EDGE} y={109} width={78}>
        {I18n.t('wrapped.card_month')}
      </Label>
      <Label r={r} x={COLUMN.value} y={109} width={128}>
        {I18n.t(stats.unit === 'hours' ? 'wrapped.card_hours' : 'wrapped.card_spent')}
      </Label>
      <Label r={r} x={COLUMN.days} y={109} width={54}>
        {I18n.t('wrapped.card_days')}
      </Label>
      {stats.months.map((value, month) => {
        const top = ROWS_TOP + month * ROW;
        const sway = ((month * 37) % 7) - 3;
        const at = stamps.rows ? stamps.rows.from + month * stamps.rows.step : null;
        const told = month <= last.getMonth();
        return (
          <React.Fragment key={month}>
            <Print
              r={r}
              x={EDGE}
              y={top + 8.5}
              width={74}
              size={22}
              text={monthName(month, locale, 'short')}
            />
            {at !== null && told ? (
              <Stamp
                at={at}
                still={still}
                tilt={sway * 0.5}
                style={place(r, COLUMN.value, top + 6.5 + sway * 0.25, 190)}
              >
                {showTotal ? (
                  <PosterText
                    layout={layOutPoster(wholeValue(value, stats.unit, settings), {
                      width: 122 * r,
                      max: 27 * r,
                    })}
                    color={INK.stamp}
                  />
                ) : (
                  <View
                    style={{
                      width: Math.max(2, (value / (biggest || 1)) * 118) * r,
                      height: 17 * r,
                      backgroundColor: INK.stamp,
                    }}
                  />
                )}
                <View style={[styles.placed, place(r, COLUMN.days - COLUMN.value, 1.5, 52)]}>
                  <PosterText
                    layout={layOutPoster(wholeNumber(stats.monthDays[month]), {
                      width: 50 * r,
                      max: 23 * r,
                    })}
                    color={INK.stamp}
                  />
                </View>
              </Stamp>
            ) : null}
          </React.Fragment>
        );
      })}

      {stamps.rows ? (
        // Added up once the last month is in.
        <Stamp
          at={stamps.rows.from + 12 * stamps.rows.step}
          still={still}
          tilt={0}
          style={place(r, EDGE, ROWS_TOP + 12 * ROW + 16, 176)}
        >
          <PosterText
            layout={layOutPoster(total, { width: 176 * r, max: 36 * r })}
            color={INK.print}
          />
        </Stamp>
      ) : null}
      <Label r={r} x={196} y={ROWS_TOP + 12 * ROW + 24} width={90} align="right" size={12}>
        Money2Time
      </Label>
    </View>
  );
}

const place = (r: number, x: number, y: number, width: number) => ({
  left: x * r,
  top: y * r,
  width: width * r,
});

function Print({
  r,
  x,
  y,
  width,
  size,
  text,
}: {
  r: number;
  x: number;
  y: number;
  width: number;
  size: number;
  text: string;
}) {
  return (
    <View style={[styles.placed, place(r, x, y, width)]}>
      <PosterText
        layout={layOutPoster(text, { width: width * r, max: size * r })}
        color={INK.print}
      />
    </View>
  );
}

function Label({
  r,
  x,
  y,
  width,
  size = 9.5,
  align = 'left',
  children,
}: {
  r: number;
  x: number;
  y: number;
  width: number;
  size?: number;
  align?: 'left' | 'right';
  children: string;
}) {
  return (
    <Text
      allowFontScaling={false}
      numberOfLines={1}
      style={[
        styles.placed,
        styles.label,
        place(r, x, y, width),
        { fontSize: size * r, lineHeight: size * 1.45 * r, textAlign: align },
      ]}
    >
      {children}
    </Text>
  );
}

/** Comes down hard from above the paper and stays where it lands. */
function Stamp({
  at,
  still,
  tilt,
  style,
  children,
}: {
  at: number;
  still: boolean;
  tilt: number;
  style: { left: number; top: number; width: number };
  children: React.ReactNode;
}) {
  const down = useEntrance(still || at === 0, {
    delay: at,
    duration: 130,
    easing: Easing.in(Easing.quad),
  });
  const animated = useAnimatedStyle(() => ({
    opacity: Math.min(1, down.value * 2) * 0.93,
    transform: [{ rotate: `${tilt}deg` }, { scale: 1.7 - down.value * 0.7 }],
  }));
  return <Animated.View style={[styles.placed, style, animated]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  placed: { position: 'absolute' },
  label: { color: INK.print, fontFamily: FONT.bold, fontWeight: '700', includeFontPadding: false },
});
