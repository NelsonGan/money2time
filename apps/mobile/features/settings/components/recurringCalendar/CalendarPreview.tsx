import { Canvas, Group } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { RecurringCalendarDesign } from '~/constants/recurringCalendarDesigns';
import { getCalendarWeekdayLabels } from '~/features/calendar/lib/calendarBuild';
import { SAMPLE_DAYS, SAMPLE_LOGOS } from '~/features/settings/lib/calendarSamples';
import { buildRecurringMonth, type RecurringCharge } from '~/features/settings/lib/recurringMonth';
import { I18n } from '~/lib/i18n';
import type { RecurringTransactionRule, WeekStartsOn } from '~/types';
import { dayKeyFromDateLocal } from '~/utils/formatters';

import { Binding } from './Binding';
import { CalendarPage, calendarPageHeight } from './CalendarPage';
import { useCalendarPaper, weekStartOf } from './calendarPaper';
import type { ChargeArt } from './ChargeSticker';
import { PadEdges, pageStyleOf } from './Pad';
import type { PageLinks } from './PageControls';

/** A page is laid out at this width, then scaled down whole. */
const PAGE_WIDTH = 340;
/** Over the page, for what binds it, and under it, for the pad's edges. */
const HEAD_ROOM = 26;
const FOOT_ROOM = 12;
const SIDE_ROOM = 4;
/** How far down the page any binding reaches. */
const BINDING_FOOT = 20;
const PRINT_MS = 180;

const ignore = () => undefined;
const LINKS: PageLinks = {
  offset: 0,
  previousLabel: '',
  nextLabel: '',
  canGoBack: true,
  canGoOn: true,
  onTurnTo: ignore,
  onReachFor: ignore,
};
const asIs = (amount: number) => amount;

function sampleArt({ rule }: RecurringCharge): ChargeArt {
  return {
    type: 'expense',
    logoId: rule?.logoId ?? null,
    categoryIcon: null,
    categoryParentIcon: null,
  };
}

/** This month with the design's sample subscriptions in it, all still to come. */
function sampleMonth(
  design: RecurringCalendarDesign,
  todayKey: string,
  weekStartsOn: WeekStartsOn,
) {
  const monthKey = todayKey.slice(0, 7);
  return buildRecurringMonth({
    monthKey,
    monthCycle: 1,
    weekStartsOn,
    // Read from the 1st, so none of them is in the past.
    todayKey: `${monthKey}-01`,
    rules: SAMPLE_LOGOS[design].map(
      (logoId, index) =>
        ({
          id: logoId,
          name: logoId,
          type: 'expense',
          amount: 1,
          currency: '',
          logoId,
          recurrencePattern: 'monthly',
          recurrenceInterval: 1,
          nextRunDate: `${monthKey}-${String(SAMPLE_DAYS[index]).padStart(2, '0')}`,
          endDate: null,
          isActive: true,
        }) as RecurringTransactionRule,
    ),
    runs: [],
    convertToReporting: asIs,
  });
}

/** One calendar design, drawn by the real page at a glance's size. */
export const CalendarPreview = React.memo(function CalendarPreviewImpl({
  design,
  width,
  weekStartsOn,
  isPrinted,
}: {
  design: RecurringCalendarDesign;
  width: number;
  weekStartsOn: WeekStartsOn;
  /** False leaves its paper blank, which costs next to nothing to draw. */
  isPrinted: boolean;
}) {
  const paper = useCalendarPaper(design);
  const todayKey = dayKeyFromDateLocal(new Date());
  const firstWeekday = weekStartOf(design, weekStartsOn);
  const month = useMemo(
    () => sampleMonth(design, todayKey, firstWeekday),
    [design, firstWeekday, todayKey],
  );

  const pageHeight = calendarPageHeight(5);
  const fullWidth = PAGE_WIDTH + SIDE_ROOM * 2;
  const fullHeight = HEAD_ROOM + pageHeight + FOOT_ROOM;
  const scale = width / fullWidth;

  return (
    <View
      style={{ width, height: fullHeight * scale }}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.full, { width: fullWidth, height: fullHeight, transform: [{ scale }] }]}>
        <View style={[styles.pad, { width: PAGE_WIDTH, height: pageHeight }]}>
          <PadEdges paper={paper} height={pageHeight} />
          <View style={[pageStyleOf(paper), { width: PAGE_WIDTH, height: pageHeight }]}>
            {isPrinted ? (
              <Animated.View entering={FadeIn.duration(PRINT_MS)} style={styles.print}>
                <CalendarPage
                  month={month}
                  width={PAGE_WIDTH}
                  height={pageHeight}
                  todayKey={todayKey}
                  weekdayLabels={getCalendarWeekdayLabels(I18n.locale, firstWeekday)}
                  selectedDayKey={null}
                  paper={paper}
                  links={LINKS}
                  artFor={sampleArt}
                  onPressDay={null}
                />
              </Animated.View>
            ) : null}
          </View>
        </View>
        {isPrinted ? (
          <Canvas colorSpace="srgb" style={styles.binding} pointerEvents="none">
            <Group transform={[{ translateX: SIDE_ROOM }, { translateY: HEAD_ROOM }]}>
              <Binding binding={paper.binding} width={PAGE_WIDTH} />
            </Group>
          </Canvas>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  print: {
    flex: 1,
  },
  full: {
    transformOrigin: 'top left',
  },
  // As tall as what it draws: a canvas costs memory for all of its size.
  binding: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HEAD_ROOM + BINDING_FOOT,
  },
  pad: {
    position: 'absolute',
    top: HEAD_ROOM,
    left: SIDE_ROOM,
  },
});
