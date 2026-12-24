import { LinearGradient } from 'expo-linear-gradient';
import { Check } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Text } from '~/components/ui';
import {
  type LunarDate,
  lunarDateOf,
  lunarDayName,
  lunarMonthName,
  lunarYearName,
} from '~/features/settings/lib/lunarDate';
import type { RecurringCharge, RecurringDay } from '~/features/settings/lib/recurringMonth';
import { dateFormat } from '~/utils/dateFormat';
import { dateFromDayKeyLocal } from '~/utils/formatters';

import type { CalendarPageProps } from './CalendarPage';
import type { CalendarPaper } from './calendarPaper';
import type { ChargeArt } from './ChargeSticker';
import { DayButton, DayStickers, summaryOf } from './DayCharges';
import { PageControls } from './PageControls';

/**
 * The Kalendar Kuda (跑马日历), the wall calendar of Malaysian homes, coffee
 * shops and garages: weekdays down the side in four languages, a week to a
 * column, fat navy numbers, Sundays in red on pink and the lunar date beside
 * each day. The printed one puts a racehorse on a race day and moves the number
 * to the corner; here a commitment takes the horse's place.
 *
 * Its words are part of the picture, the same whatever language the app is in.
 */

const SIDE = 7;
/** Clears the strip it hangs from. */
const TOP = 11;
const HEAD_HEIGHT = 27;
const HEAD_GAP = 4;
const TAB_WIDTH = 55;
const TAB_GAP = 3;
const WEEK_BAR_HEIGHT = 11;
const FOOT = 7;
const STICKER_SIZE = 27;
const NUMBER_SIZE = 25;
/** A two digit number's width, as a share of its cell. */
const NUMBER_SHARE = 0.52;
/** A narrow cell (six weeks across) still leaves the number its corner. */
const STICKER_SHARE = 0.62;

const RAINBOW = ['#D7263D', '#8E2A8B', '#2A3FA0', '#1C8C6C', '#E9A21B', '#D7263D'] as const;
const PLATE = ['#FFF6A3', '#FFE22E'] as const;
const LINE = '#8E9DD6';
const PINK = '#FBD3E0';
const LUNAR = '#CE2F6E';
const LUNAR_MARK = '#FFE94A';
const EMPTY = 'rgba(142, 157, 214, 0.13)';

/** Sunday first, as every printed one is. */
const WEEKDAYS = [
  {
    chinese: '星期日',
    english: 'Sun.',
    tamil: 'ஞாயிறு',
    malay: 'AHAD',
    from: '#FDD9E5',
    to: '#F59DBB',
  },
  {
    chinese: '星期一',
    english: 'Mon.',
    tamil: 'திங்கள்',
    malay: 'ISNIN',
    from: '#FBF0B8',
    to: '#EFCB5C',
  },
  {
    chinese: '星期二',
    english: 'Tue.',
    tamil: 'செவ்வாய்',
    malay: 'SELASA',
    from: '#FFFDC9',
    to: '#F4EA62',
  },
  {
    chinese: '星期三',
    english: 'Wed.',
    tamil: 'புதன்',
    malay: 'RABU',
    from: '#CDD7F6',
    to: '#8FA3E2',
  },
  {
    chinese: '星期四',
    english: 'Thu.',
    tamil: 'வியாழன்',
    malay: 'KHAMIS',
    from: '#FCE0BB',
    to: '#F2B066',
  },
  {
    chinese: '星期五',
    english: 'Fri.',
    tamil: 'வெள்ளி',
    malay: 'JUMAAT',
    from: '#C4EAFB',
    to: '#69BFEA',
  },
  {
    chinese: '星期六',
    english: 'Sat.',
    tamil: 'சனி',
    malay: 'SABTU',
    from: '#C9EFDB',
    to: '#76CBA2',
  },
] as const;

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** Print a screen reader skips: each day already says its own weekday and date. */
const DECORATION = {
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const;

/** The ISO week a day is in, printed under its column. */
function weekNumber(dayKey: string): number {
  const date = dateFromDayKeyLocal(dayKey);
  // The week belongs to the year its Thursday is in.
  date.setDate(date.getDate() + 4 - (date.getDay() || 7));
  const yearStart = new Date(date.getFullYear(), 0, 1);
  // Rounded: a clock change in between is not a whole day.
  const days = Math.round((date.getTime() - yearStart.getTime()) / 86_400_000);
  return Math.ceil((days + 1) / 7);
}

/** Set one character to a line, as the lunar date is printed. */
function LunarText({ lunar }: { lunar: LunarDate }) {
  // The new moon names its month, and both it and the full moon are marked.
  const text = lunar.day === 1 ? lunarMonthName(lunar) : lunarDayName(lunar.day);
  const isMarked = lunar.day === 1 || lunar.day === 15;
  return (
    <View style={[styles.lunar, isMarked && styles.lunarMark]}>
      {[...text].map((char, index) => (
        <Text key={index} style={[styles.lunarChar, text.length > 2 && styles.lunarCharSmall]}>
          {char}
        </Text>
      ))}
    </View>
  );
}

/** Today, ringed the way everyone does it: by hand, in red pen. */
function PenRing({ width, height }: { width: number; height: number }) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 60 40"
      preserveAspectRatio="none"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Path
        d="M9 27 C2 14 15 4 33 3.5 C51 3 58 12 55 22 C52 34 36 37.5 24 36 C12 34.5 6 27 9 17 C11 10 19 6 28 5"
        stroke="#D81F3F"
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

/** Drawn again only when something about its own day changes. */
const KudaDay = React.memo(function KudaDayImpl({
  day,
  width,
  height,
  top,
  order,
  isSunday,
  isToday,
  selected,
  paper,
  artFor,
  onPress,
}: {
  day: RecurringDay;
  width: number;
  height: number;
  top: number;
  order: number;
  isSunday: boolean;
  isToday: boolean;
  selected: boolean;
  paper: CalendarPaper;
  artFor: (charge: RecurringCharge) => ChargeArt;
  onPress: CalendarPageProps['onPressDay'];
}) {
  if (!day.inMonth) return <View style={[styles.empty, { width, height }]} />;

  const { stuck, hasDot, isPaid } = summaryOf(day);
  const lunar = lunarDateOf(day.dayKey);
  const ink = { color: isSunday ? paper.sunday : paper.ink, fontFamily: paper.font };

  return (
    <DayButton
      day={day}
      isPaid={isPaid}
      selected={selected}
      style={{
        width,
        height,
        backgroundColor: selected ? '#FFF3A8' : isSunday ? PINK : undefined,
      }}
      onPress={onPress}
    >
      {lunar ? <LunarText lunar={lunar} /> : null}
      {stuck.length > 0 ? (
        <>
          <View style={styles.stuck}>
            <DayStickers
              stuck={stuck}
              size={Math.min(STICKER_SIZE, height - 7, width * STICKER_SHARE)}
              centerY={top + height / 2}
              order={order}
              raised={selected}
              paper={paper}
              artFor={artFor}
            />
          </View>
          <View style={[styles.corner, { backgroundColor: isSunday ? PINK : paper.page }]}>
            <Text style={[styles.cornerNumber, ink]}>{day.day}</Text>
            {isPaid ? <Check size={8} strokeWidth={4.5} color={paper.paid} /> : null}
          </View>
        </>
      ) : (
        <Text
          style={[styles.number, ink, { fontSize: Math.min(NUMBER_SIZE, width * NUMBER_SHARE) }]}
        >
          {day.day}
        </Text>
      )}
      {isToday ? <PenRing width={width} height={height} /> : null}
      {hasDot ? (
        <View style={[styles.dot, { backgroundColor: isPaid ? paper.paid : paper.accent }]} />
      ) : null}
    </DayButton>
  );
});

export function KudaPage({
  month,
  width,
  height,
  todayKey,
  selectedDayKey,
  paper,
  links,
  artFor,
  onPressDay,
}: CalendarPageProps) {
  const [year, monthNumber] = month.monthKey.split('-').map(Number);
  const firstDay = month.weeks.flat().find((day) => day.inMonth)!;
  const lunar = lunarDateOf(firstDay.dayKey);
  const gridTop = TOP + HEAD_HEIGHT + HEAD_GAP;
  const rowHeight = (height - gridTop - WEEK_BAR_HEIGHT - FOOT) / 7;
  const cellWidth = (width - SIDE * 2 - TAB_WIDTH - TAB_GAP) / month.weeks.length;

  return (
    <View style={styles.page}>
      <LinearGradient
        colors={RAINBOW}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.head}
      >
        <Text numberOfLines={1} style={styles.headLunar} {...DECORATION}>
          {lunar ? `${lunarYearName(lunar.year)}${lunarMonthName(lunar)}` : ''}
        </Text>
        <LinearGradient colors={PLATE} style={styles.plate}>
          <Text
            numberOfLines={1}
            style={[styles.plateText, { fontFamily: paper.font }]}
            accessibilityLabel={dateFormat({ month: 'long', year: 'numeric' }).format(
              new Date(year!, monthNumber! - 1, 1),
            )}
          >
            {`${monthNumber}  ${MONTHS[monthNumber! - 1]}  ${year}`}
          </Text>
        </LinearGradient>
        <View style={styles.headControls}>
          <PageControls
            links={links}
            color="#FFFFFF"
            today={{ ink: paper.ink, background: PLATE[0] }}
            size={25}
          />
        </View>
      </LinearGradient>

      <View style={styles.body}>
        <View style={styles.tabs} {...DECORATION}>
          {WEEKDAYS.map(({ chinese, english, tamil, malay, from, to }, weekday) => {
            const ink = { color: weekday === 0 ? paper.sunday : paper.ink };
            return (
              <LinearGradient
                key={english}
                colors={[from, to]}
                style={[styles.tab, { height: rowHeight - 1.5 }]}
              >
                <Text style={[styles.tabChinese, ink]}>{chinese}</Text>
                <Text style={[styles.tabEnglish, ink]}>{english}</Text>
                <View style={styles.tabFoot}>
                  <Text numberOfLines={1} style={[styles.tabSmall, styles.tabTamil]}>
                    {tamil}
                  </Text>
                  <Text numberOfLines={1} style={[styles.tabSmall, ink]}>
                    {malay}
                  </Text>
                </View>
              </LinearGradient>
            );
          })}
        </View>
        <View>
          <View style={styles.weeks}>
            {month.weeks.map((week, weekIndex) => (
              <View key={week[0]!.dayKey}>
                {week.map((day, weekday) => (
                  <KudaDay
                    key={day.dayKey}
                    day={day}
                    width={cellWidth}
                    height={rowHeight}
                    top={gridTop + weekday * rowHeight}
                    order={(weekIndex * 7 + weekday) / (month.weeks.length * 7)}
                    isSunday={weekday === 0}
                    isToday={day.dayKey === todayKey}
                    selected={day.dayKey === selectedDayKey}
                    paper={paper}
                    artFor={artFor}
                    onPress={onPressDay}
                  />
                ))}
                <LinearGradient
                  colors={['#F6EE6E', '#A9D65B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.weekBar, { width: cellWidth }]}
                  {...DECORATION}
                >
                  <Text numberOfLines={1} style={styles.weekBarText}>
                    {`WEEK ${weekNumber(week[1]!.dayKey)}`}
                  </Text>
                </LinearGradient>
              </View>
            ))}
          </View>
          <RuledLines
            columns={month.weeks.length}
            width={cellWidth * month.weeks.length}
            height={rowHeight * 7}
          />
        </View>
      </View>
    </View>
  );
}

/** The blue rules of the grid, over the cells so neighbours share one line. */
function RuledLines({
  columns,
  width,
  height,
}: {
  columns: number;
  width: number;
  height: number;
}) {
  let path = '';
  for (let row = 0; row <= 7; row += 1) path += `M0 ${(row * height) / 7}H${width}`;
  for (let column = 0; column <= columns; column += 1) {
    path += `M${(column * width) / columns} 0V${height}`;
  }
  return (
    <Svg width={width} height={height} style={styles.rules} pointerEvents="none">
      <Path d={path} stroke={LINE} strokeWidth={1} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingTop: TOP,
    paddingHorizontal: SIDE,
  },
  head: {
    height: HEAD_HEIGHT,
    marginBottom: HEAD_GAP,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headLunar: {
    position: 'absolute',
    left: 9,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '700',
    color: '#FFE97A',
  },
  plate: {
    height: HEAD_HEIGHT - 3,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plateText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: '#1D256B',
  },
  headControls: {
    position: 'absolute',
    right: 3,
  },
  body: {
    flexDirection: 'row',
    gap: TAB_GAP,
  },
  tabs: {
    width: TAB_WIDTH,
    gap: 1.5,
  },
  tab: {
    borderRadius: 5,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabChinese: {
    fontSize: 8,
    lineHeight: 10,
    fontWeight: '700',
  },
  tabEnglish: {
    fontSize: 13,
    lineHeight: 14,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  tabFoot: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tabSmall: {
    fontSize: 5.2,
    lineHeight: 8,
    letterSpacing: -0.1,
    fontWeight: '700',
  },
  tabTamil: {
    color: LUNAR,
  },
  weeks: {
    flexDirection: 'row',
  },
  rules: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'visible',
  },
  empty: {
    backgroundColor: EMPTY,
  },
  number: {
    marginLeft: 8,
    lineHeight: 30,
    fontWeight: '900',
  },
  stuck: {
    marginLeft: 13,
    marginBottom: 2,
  },
  corner: {
    position: 'absolute',
    left: 1.5,
    bottom: 1.5,
    paddingRight: 2,
    borderTopRightRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cornerNumber: {
    fontSize: 13,
    lineHeight: 15,
    fontWeight: '900',
  },
  lunar: {
    position: 'absolute',
    left: 1.5,
    top: 2,
    width: 9,
    borderRadius: 1.5,
    alignItems: 'center',
  },
  lunarMark: {
    backgroundColor: LUNAR_MARK,
  },
  lunarChar: {
    fontSize: 7.2,
    lineHeight: 8.6,
    fontWeight: '600',
    color: LUNAR,
  },
  lunarCharSmall: {
    fontSize: 6,
    lineHeight: 7,
  },
  weekBar: {
    height: WEEK_BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekBarText: {
    fontSize: 6.5,
    lineHeight: 9,
    fontWeight: '800',
    color: '#2F5E1E',
  },
  dot: {
    position: 'absolute',
    right: 3,
    top: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
