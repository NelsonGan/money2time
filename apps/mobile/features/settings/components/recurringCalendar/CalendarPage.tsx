import { Check } from 'lucide-react-native';
import React, { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import type {
  RecurringCharge,
  RecurringDay,
  RecurringMonth,
} from '~/features/settings/lib/recurringMonth';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { dateFromDayKeyLocal } from '~/utils/formatters';

import type { CalendarPaper } from './calendarPaper';
import type { ChargeArt } from './ChargeSticker';
import { DayButton, DayStickers, summaryOf } from './DayCharges';
import { KudaPage } from './KudaPage';
import { PageControls, type PageLinks } from './PageControls';
import { PaperPattern } from './PaperPattern';

const SIDE = 12;
/** Clears the holes the rings go through. */
const TOP = 20;
const TITLE_HEIGHT = 34;
const WEEKDAY_HEIGHT = 24;
const FOOT = 12;
/** Five weeks at a comfortable height; a month of six shares the same paper. */
const GRID_HEIGHT = 5 * 45;
/** A month stretched past six weeks by its cycle grows the page instead. */
const MIN_WEEK_HEIGHT = 36;
const STICKER_SIZE = 31;
const TODAY_SIZE = 32;

const HEADER_HEIGHT = TOP + TITLE_HEIGHT + WEEKDAY_HEIGHT;
const BAND_HEIGHT = TOP + TITLE_HEIGHT + 3;

export function calendarPageHeight(weekCount: number): number {
  return HEADER_HEIGHT + Math.max(GRID_HEIGHT, weekCount * MIN_WEEK_HEIGHT) + FOOT;
}

export interface CalendarPageProps {
  month: RecurringMonth;
  width: number;
  height: number;
  todayKey: string;
  weekdayLabels: readonly string[];
  selectedDayKey: string | null;
  paper: CalendarPaper;
  links: PageLinks;
  artFor: (charge: RecurringCharge) => ChargeArt;
  onSelectDay: (dayKey: string | null) => void;
}

/** "December" and " 2026" apart, in the order the language writes them. */
function useMonthTitle(monthKey: string): { text: string; isYear: boolean }[] {
  const { locale } = I18n;
  return useMemo(() => {
    const [year, month] = monthKey.split('-').map(Number);
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
      .formatToParts(new Date(year!, month! - 1, 1))
      .map((part) => ({ text: part.value, isYear: part.type !== 'month' }));
  }, [locale, monthKey]);
}

function DayCell({
  day,
  offset,
  width,
  height,
  top,
  order,
  isToday,
  selected,
  paper,
  artFor,
  onPress,
}: {
  day: RecurringDay;
  offset: number;
  width: number;
  height: number;
  top: number;
  order: number;
  isToday: boolean;
  selected: boolean;
  paper: CalendarPaper;
  artFor: (charge: RecurringCharge) => ChargeArt;
  onPress: (dayKey: string) => void;
}) {
  const colors = useThemeColors();
  const isSunday = dateFromDayKeyLocal(day.dayKey).getDay() === 0;
  const ink = isSunday ? paper.sunday : paper.ink;
  const number = (color: string) => (
    <Text
      variant="caption"
      className="text-[14px]"
      style={[{ color }, paper.font ? { fontFamily: paper.font } : null]}
    >
      {day.day}
    </Text>
  );

  if (!day.inMonth) {
    return (
      <View style={[styles.cell, styles.neighbour, { width, height }]}>{number(paper.soft)}</View>
    );
  }

  const { stuck, hasDot, isPaid, isOverdue } = summaryOf(day);
  const tagInk = isToday ? paper.onAccent : isOverdue ? colors.error : ink;

  return (
    <DayButton
      day={day}
      isPaid={isPaid}
      selected={selected}
      style={{ width, height }}
      onPress={onPress}
    >
      {selected ? (
        <View
          style={[
            styles.selection,
            {
              backgroundColor: withColorAlpha(paper.accent, 0.15),
              borderColor: withColorAlpha(paper.accent, 0.6),
            },
          ]}
        />
      ) : null}
      {stuck.length > 0 ? (
        <DayStickers
          stuck={stuck}
          size={Math.min(STICKER_SIZE, height - 6)}
          offset={offset}
          centerY={top + height / 2}
          order={order}
          raised={selected}
          paper={paper}
          artFor={artFor}
        >
          <View style={[styles.tag, { backgroundColor: isToday ? paper.accent : paper.page }]}>
            {isPaid ? (
              <Check size={8} strokeWidth={4} color={isToday ? paper.onAccent : paper.paid} />
            ) : null}
            <Text className="text-[9px] font-bold leading-[12px]" style={{ color: tagInk }}>
              {day.day}
            </Text>
          </View>
        </DayStickers>
      ) : isToday ? (
        <View style={[styles.today, { backgroundColor: paper.accent }]}>
          {number(paper.onAccent)}
        </View>
      ) : (
        number(ink)
      )}
      {hasDot ? (
        <View style={[styles.dot, { backgroundColor: isPaid ? paper.paid : paper.accent }]} />
      ) : null}
    </DayButton>
  );
}

function GridPage({
  month,
  width,
  height,
  todayKey,
  weekdayLabels,
  selectedDayKey,
  paper,
  links,
  artFor,
  onSelectDay,
}: CalendarPageProps) {
  const title = useMonthTitle(month.monthKey);
  const cellWidth = (width - SIDE * 2) / 7;
  const weekHeight = (height - HEADER_HEIGHT - FOOT) / month.weeks.length;
  const titleInk = paper.band?.ink ?? paper.ink;
  const titleSoft = paper.band?.soft ?? paper.soft;
  const font = paper.font ? { fontFamily: paper.font } : null;

  return (
    <View style={styles.page}>
      {paper.pattern ? (
        <PaperPattern pattern={paper.pattern} width={width} height={height} />
      ) : null}
      {paper.band ? <View style={[styles.band, { backgroundColor: paper.band.color }]} /> : null}
      <View style={styles.titleRow}>
        <Text variant="friendly" numberOfLines={1} className="flex-1">
          {title.map(({ text, isYear }, index) => (
            <Text
              key={index}
              variant="friendly"
              className={isYear ? undefined : 'font-bold'}
              style={[{ color: isYear ? titleSoft : titleInk }, font]}
            >
              {text}
            </Text>
          ))}
        </Text>
        <PageControls
          links={links}
          color={titleSoft}
          today={
            paper.band
              ? { ink: paper.band.color, background: paper.band.ink }
              : { ink: paper.accent, background: withColorAlpha(paper.accent, 0.12) }
          }
        />
      </View>
      <View style={styles.weekdays}>
        {weekdayLabels.map((label, index) => (
          <Text
            key={index}
            numberOfLines={1}
            className="text-center text-[11px] leading-[16px]"
            style={{ width: cellWidth, color: paper.soft }}
          >
            {label}
          </Text>
        ))}
      </View>
      {month.weeks.map((week, weekIndex) => (
        <View key={week[0]!.dayKey} style={styles.week}>
          {week.map((day, weekday) => (
            <DayCell
              key={day.dayKey}
              day={day}
              offset={links.offset}
              width={cellWidth}
              height={weekHeight}
              top={HEADER_HEIGHT + weekIndex * weekHeight}
              order={(weekIndex * 7 + weekday) / (month.weeks.length * 7)}
              isToday={day.dayKey === todayKey}
              selected={day.dayKey === selectedDayKey}
              paper={paper}
              artFor={artFor}
              onPress={onSelectDay}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

/** One month of the calendar: every commitment stuck on the day it runs. */
export const CalendarPage = React.memo(function CalendarPageImpl(props: CalendarPageProps) {
  const { onSelectDay, selectedDayKey } = props;
  const pressDay = useCallback(
    (dayKey: string | null) => {
      void triggerHaptic('selection');
      onSelectDay(dayKey === selectedDayKey ? null : dayKey);
    },
    [onSelectDay, selectedDayKey],
  );
  const Page = props.paper.design === 'kuda' ? KudaPage : GridPage;
  return <Page {...props} onSelectDay={pressDay} />;
});

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingTop: TOP,
    paddingHorizontal: SIDE,
  },
  band: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: BAND_HEIGHT,
  },
  titleRow: {
    height: TITLE_HEIGHT,
    paddingLeft: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  weekdays: {
    height: WEEKDAY_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
  },
  week: {
    flexDirection: 'row',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  neighbour: {
    opacity: 0.38,
  },
  selection: {
    ...StyleSheet.absoluteFill,
    margin: 1,
    borderRadius: 13,
    borderWidth: 1,
  },
  tag: {
    position: 'absolute',
    right: -6,
    bottom: -5,
    minWidth: 15,
    paddingHorizontal: 3,
    borderRadius: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  today: {
    width: TODAY_SIZE,
    height: TODAY_SIZE,
    borderRadius: TODAY_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    bottom: 1,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
