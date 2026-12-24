import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

import { Text } from '~/components/ui/text';
import type { CardStock } from '~/features/instalments/lib/paymentCard';
import { minutesPath, noteLength, wavesPath } from '~/features/settings/lib/hourlyValue';
import { usePressScale } from '~/hooks/usePressScale';
import { withColorAlpha } from '~/utils/color';
import { fitFontSize, lineEms } from '~/utils/fitFontSize';

/** The waves are drawn for a note this wide, then stretched over the longest. */
const DRAWN_WIDTH = 362;
/** A tucked note's whole height, and how much of it the next one leaves showing. */
const STRIP_HEIGHT = 74;
const STRIP_SHOWN = 60;
/** The last one, which nothing covers: all of it shows, down to the frame's foot. */
const LAST_HEIGHT = 63;
const CORNER = 12;
/** The printed frame, this far in from the edge. */
const FRAME = 4.5;
const SIDE = 13;
const GAP = 11;
const DIAL = 42;
const MARKS = { inner: 16, outer: 19 };
const TITLE_SIZE = 16;
const DETAIL_SIZE = 12.5;
/** Rough width of a character of each, in ems. */
const TITLE_EM = 0.6;
const DETAIL_EM = 0.54;

let waves: string | null = null;
function stripWaves(): string {
  waves ??= wavesPath({
    width: DRAWN_WIDTH,
    top: -10,
    height: STRIP_HEIGHT + 20,
    lines: 9,
    swells: 2.5,
  });
  return waves;
}

interface NoteStripProps {
  stock: CardStock;
  /** The month it is from. */
  title: string;
  /** Its pay and hours. */
  detail: string;
  /** What the hour was worth, as text and as the number its length follows. */
  worthLabel: string;
  worth: number;
  highest: number;
  /** "+14%" against the note before it. */
  change: string | null;
  paidMinutes: number;
  /** "1h", in the user's language. */
  hourLabel: string;
  width: number;
  isLast: boolean;
  accessibilityLabel: string;
  onPress: () => void;
}

/** What an hour was worth in a month, as a note in the pile of them all, most of it under the next. */
export function NoteStrip({
  stock,
  title,
  detail,
  worthLabel,
  worth,
  highest,
  change,
  paidMinutes,
  hourLabel,
  width,
  isLast,
  accessibilityLabel,
  onPress,
}: NoteStripProps) {
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.985 });
  const chrome = SIDE * 2 + DIAL + GAP * 2;
  const text =
    Math.max(lineEms(title, TITLE_EM) * TITLE_SIZE, lineEms(detail, DETAIL_EM) * DETAIL_SIZE) +
    lineEms(worthLabel, TITLE_EM) * TITLE_SIZE;
  const length = noteLength(worth, highest, { width, least: chrome + text });
  // Millions of rupiah on a small phone: smaller text rather than a cut line.
  const fit = Math.min(1, (width - chrome) / text);
  const height = isLast ? LAST_HEIGHT : STRIP_HEIGHT;
  const middle = DIAL / 2;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={{ width: length, height: isLast ? LAST_HEIGHT : STRIP_SHOWN }}
    >
      <Animated.View
        style={[
          styles.note,
          { width: length, height, backgroundColor: stock.paper },
          animatedStyle,
        ]}
      >
        <View style={styles.paper}>
          <View
            style={[
              styles.frame,
              {
                height: isLast ? LAST_HEIGHT - FRAME * 2 : STRIP_HEIGHT,
                borderColor: withColorAlpha(stock.ink, 0.3),
              },
            ]}
          >
            <Svg
              width={width}
              height={STRIP_HEIGHT}
              viewBox={`0 0 ${DRAWN_WIDTH} ${STRIP_HEIGHT}`}
              preserveAspectRatio="none"
            >
              {/* Clear paper behind the month and its pay. */}
              <Defs>
                <LinearGradient
                  id="fade"
                  x1={0}
                  y1={0}
                  x2={DRAWN_WIDTH}
                  y2={0}
                  gradientUnits="userSpaceOnUse"
                >
                  <Stop offset="0.3" stopColor={stock.edge} stopOpacity={0} />
                  <Stop offset="0.62" stopColor={stock.edge} stopOpacity={0.8} />
                </LinearGradient>
              </Defs>
              <Path d={stripWaves()} fill="none" stroke="url(#fade)" strokeWidth={0.7} />
            </Svg>
          </View>
        </View>
        <View style={styles.row}>
          <Svg width={DIAL} height={DIAL} viewBox={`0 0 ${DIAL} ${DIAL}`}>
            <Circle cx={middle} cy={middle} r={middle} fill={stock.blank} />
            <Path
              d={minutesPath({ x: middle, y: middle }, MARKS, 0, paidMinutes)}
              stroke={stock.ink}
              strokeWidth={1.1}
              strokeLinecap="round"
            />
            <Path
              d={minutesPath({ x: middle, y: middle }, MARKS, paidMinutes, 60)}
              stroke={stock.ink}
              strokeWidth={1}
              strokeLinecap="round"
              opacity={0.25}
            />
            <SvgText
              x={middle}
              y={middle + 5}
              textAnchor="middle"
              fontWeight="700"
              fontSize={fitFontSize(hourLabel, MARKS.inner * 2 - 6, 14)}
              fill={stock.ink}
            >
              {hourLabel}
            </SvgText>
          </Svg>
          <View className="min-w-0 flex-1">
            <Text
              variant="bodyStrong"
              numberOfLines={1}
              className="leading-[21px]"
              style={{ color: stock.ink, fontSize: TITLE_SIZE * fit }}
            >
              {title}
            </Text>
            <Text
              numberOfLines={1}
              className="leading-[17px]"
              style={{ color: stock.soft, fontSize: DETAIL_SIZE * fit }}
            >
              {detail}
            </Text>
          </View>
          <View className="items-end">
            <Text
              variant="bodyStrong"
              numberOfLines={1}
              className="leading-[21px]"
              style={{ color: stock.ink, fontSize: TITLE_SIZE * fit }}
            >
              {worthLabel}
            </Text>
            {change ? (
              <View style={[styles.change, { backgroundColor: stock.blank }]}>
                <Text
                  variant="caption"
                  className="text-[11.5px] leading-[15px]"
                  style={{ color: stock.ink }}
                >
                  {change}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  note: {
    borderRadius: CORNER,
    boxShadow: '0 -2px 9px rgba(58, 44, 24, 0.12)',
  },
  paper: {
    ...StyleSheet.absoluteFill,
    borderRadius: CORNER,
    overflow: 'hidden',
  },
  frame: {
    position: 'absolute',
    top: FRAME,
    left: FRAME,
    right: FRAME,
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  row: {
    height: STRIP_SHOWN,
    paddingTop: 3,
    paddingHorizontal: SIDE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
  },
  change: {
    marginTop: 1,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
});
