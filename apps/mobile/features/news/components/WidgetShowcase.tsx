import { Minus, Plus } from 'lucide-react-native';
import React, { createContext, useContext, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Text } from '~/components/ui';
import { getThemePalette } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import { widgetPrefsOf } from '~/services/widgets/prefs';
import { buildSampleWidgetSnapshot } from '~/services/widgetSnapshot.shared';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

export type WidgetShowcaseKind =
  | 'monthly'
  | 'quickAdd'
  | 'weekly'
  | 'calendar'
  | 'savings'
  | 'savingsHistory';

type Snapshot = ReturnType<typeof buildSampleWidgetSnapshot>;

/** The widgets' own colors, which need not be the app's. */
const WidgetColors = createContext(getThemePalette('rosewood', 'light'));

interface WidgetFaceProps {
  snapshot: Snapshot;
  /** What a title row leaves at its end for the Pro mark. */
  markRoom: number;
}

const MEDIUM = 338 / 158;
const LARGE = 338 / 354;
const RATIO: Record<WidgetShowcaseKind, number> = {
  monthly: MEDIUM,
  quickAdd: 1,
  weekly: MEDIUM,
  calendar: LARGE,
  savings: MEDIUM,
  savingsHistory: LARGE,
};

/** Fixed sizes, as on the widget itself, which does not follow the text size either. */
function Label({
  children,
  size = 12.5,
  color,
  isBold = false,
}: {
  children: string;
  size?: number;
  color?: string;
  isBold?: boolean;
}) {
  const themeColors = useContext(WidgetColors);
  return (
    <Text
      allowFontScaling={false}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.6}
      style={{
        fontFamily: isBold ? FONT.bold : FONT.semibold,
        fontWeight: isBold ? '700' : '600',
        fontSize: size,
        lineHeight: size * 1.25,
        color: color ?? themeColors.textSoft,
      }}
    >
      {children}
    </Text>
  );
}

function Headline({
  label,
  figure,
  caption,
  size = 32,
  color,
}: {
  label: string;
  figure: string;
  caption?: string;
  size?: number;
  color?: string;
}) {
  const themeColors = useContext(WidgetColors);
  return (
    <View>
      <Label size={13.5}>{label}</Label>
      <Label size={size} color={color ?? themeColors.text} isBold>
        {figure}
      </Label>
      {caption ? <Label>{caption}</Label> : null}
    </View>
  );
}

function EntryButtons({ height }: { height: number }) {
  const themeColors = useContext(WidgetColors);
  const buttons = [
    { Icon: Plus, color: themeColors.success, ground: withColorAlpha(themeColors.success, 0.13) },
    { Icon: Minus, color: themeColors.background, ground: themeColors.primary },
  ];
  return (
    <View style={[styles.buttonRow, { height }]}>
      {buttons.map(({ Icon, color, ground }, index) => (
        <View key={index} style={[styles.button, { backgroundColor: ground }]}>
          <Icon size={18} color={color} strokeWidth={3.4} />
        </View>
      ))}
    </View>
  );
}

/** The month as a line up to today, over last month's as dashes, which the corner names. */
function MonthLine({
  data: { chart, previousMonthLabel },
}: {
  data: Snapshot['monthlyExpenseQuickLog'];
}) {
  const themeColors = useContext(WidgetColors);
  const high = Math.max(...chart.current, ...chart.previous, 1);
  const points = (values: number[]) =>
    values.map((value, index) => ({
      x: (index / (chart.days - 1)) * 100,
      y: 96 - (value / high) * 86,
    }));
  const line = (values: number[]) =>
    points(values)
      .map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`)
      .join('');
  const end = points(chart.current).at(-1) ?? { x: 0, y: 96 };
  const dashes = {
    stroke: withColorAlpha(themeColors.textMuted, 0.6),
    strokeWidth: 1.5,
    strokeDasharray: [3, 4],
  };
  return (
    <View style={styles.monthLine}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Path {...dashes} d={line(chart.previous)} vectorEffect="non-scaling-stroke" fill="none" />
        <Path
          d={`${line(chart.current)}L${end.x} 100L0 100Z`}
          fill={withColorAlpha(themeColors.primary, 0.13)}
        />
        <Path
          d={line(chart.current)}
          stroke={themeColors.primary}
          strokeWidth={2.6}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
      </Svg>
      <View
        style={[
          styles.lineEnd,
          {
            left: `${end.x}%`,
            top: `${end.y}%`,
            backgroundColor: themeColors.primary,
            borderColor: themeColors.background,
          },
        ]}
      />
      <View style={styles.lineKey}>
        <Svg width={18} height={2}>
          <Path {...dashes} d="M0 1H18" />
        </Svg>
        <Label size={11}>{previousMonthLabel}</Label>
      </View>
    </View>
  );
}

function Monthly({ snapshot: { monthlyExpenseQuickLog: data } }: { snapshot: Snapshot }) {
  return (
    <>
      <MonthLine data={data} />
      <View style={[styles.pad, styles.row]}>
        <View style={styles.fill}>
          <Headline
            label={data.monthLabel}
            figure={data.expenseLabel}
            caption={data.timeEquivalentLabel}
          />
        </View>
        <View style={styles.monthlyButtons}>
          <EntryButtons height={42} />
        </View>
      </View>
    </>
  );
}

function QuickAdd({ snapshot: { quickAddSmall: data } }: { snapshot: Snapshot }) {
  return (
    <View style={[styles.pad, styles.apart]}>
      <Headline
        label={data.monthLabel}
        figure={data.expenseLabel}
        caption={data.timeEquivalentLabel}
        size={27}
      />
      <EntryButtons height={44} />
    </View>
  );
}

function Weekly({ snapshot: { weeklyExpense: data } }: { snapshot: Snapshot }) {
  const themeColors = useContext(WidgetColors);
  return (
    <View style={[styles.pad, styles.row, { gap: 16 }]}>
      <View style={[styles.apart, { width: 104 }]}>
        <Headline label={data.titleLabel} figure={data.totalLabel} size={29} />
        <Label>{data.averageLabel}</Label>
      </View>
      <View style={styles.bars}>
        {data.days.map(({ dayKey, amount, barLabel, weekdayLabel, isToday }) => (
          <View key={dayKey} style={styles.column}>
            {isToday || amount >= data.maxAmount ? (
              <Label size={11} color={themeColors.text} isBold>
                {barLabel}
              </Label>
            ) : null}
            <View
              style={{
                height: `${Math.max(4, (amount / data.maxAmount) * 72)}%`,
                borderRadius: 7,
                backgroundColor: isToday
                  ? themeColors.primary
                  : withColorAlpha(themeColors.primary, amount > 0 ? 0.32 : 0.1),
              }}
            />
            <View style={styles.weekday}>
              <Label size={11} color={isToday ? themeColors.text : undefined}>
                {weekdayLabel}
              </Label>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/** How deep a day's fill is, by its level from 1 to 4. */
const DAY_FILL = [0.16, 0.32, 0.52, 0.86];

function Calendar({ snapshot: { calendarMonth: data, dayKey: today }, markRoom }: WidgetFaceProps) {
  const themeColors = useContext(WidgetColors);
  const cells = [...Array.from({ length: data.leadingSpacers }, () => null), ...data.days];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, week) =>
    cells.slice(week * 7, week * 7 + 7),
  );
  return (
    <View style={styles.pad}>
      <View style={[styles.titleRow, { paddingRight: markRoom }]}>
        <Label size={20} color={themeColors.text} isBold>
          {data.monthName}
        </Label>
        <Label size={20} color={themeColors.text} isBold>
          {data.expenseLabel}
        </Label>
      </View>
      <View style={[styles.week, styles.weekdays]}>
        {data.weekdayLabels.map((label, index) => (
          <View key={index} style={[styles.fill, styles.center]}>
            <Label size={11}>{label}</Label>
          </View>
        ))}
      </View>
      {weeks.map((week, index) => (
        <View key={index} style={[styles.week, styles.fill, { marginTop: index > 0 ? 5 : 0 }]}>
          {week.map((day, column) => {
            if (!day) return <View key={column} style={styles.fill} />;
            const isFuture = day.dayKey > today;
            const ink =
              day.level === 4 ? themeColors.background : isFuture ? undefined : themeColors.text;
            return (
              <View
                key={column}
                style={[
                  styles.fill,
                  styles.center,
                  styles.day,
                  {
                    backgroundColor: day.level
                      ? withColorAlpha(themeColors.primary, DAY_FILL[day.level - 1]!)
                      : isFuture
                        ? 'transparent'
                        : themeColors.surfaceMuted,
                    borderColor: day.dayKey === today ? themeColors.text : 'transparent',
                  },
                ]}
              >
                <Label size={12} color={ink}>
                  {String(day.dayNumber)}
                </Label>
                {day.expenseLabel ? (
                  <Label size={9.5} color={ink}>
                    {day.expenseLabel}
                  </Label>
                ) : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function Savings({ snapshot: { savingsRate: data } }: { snapshot: Snapshot }) {
  const themeColors = useContext(WidgetColors);
  return (
    <View style={[styles.pad, styles.apart]}>
      <Headline
        label={data.titleLabel}
        figure={data.rateLabel}
        caption={data.timeEquivalentLabel}
        size={38}
        color={themeColors.success}
      />
      <View style={{ gap: 6 }}>
        <View style={styles.savingsBar}>
          <View
            style={[
              styles.pill,
              {
                flex: 1 - data.savingsRate,
                backgroundColor: withColorAlpha(themeColors.primary, 0.32),
              },
            ]}
          />
          <View
            style={[styles.pill, { flex: data.savingsRate, backgroundColor: themeColors.success }]}
          />
        </View>
        <View style={styles.titleRow}>
          <Label>{`${data.spentCaption} ${data.expenseLabel}`}</Label>
          <Label>{`${data.savedCaption} ${data.savedLabel}`}</Label>
        </View>
      </View>
    </View>
  );
}

function SavingsHistory({ snapshot: { savingsHistory: data } }: { snapshot: Snapshot }) {
  const themeColors = useContext(WidgetColors);
  const months = [...data.months].reverse();
  const high = Math.max(...months.map(({ saved }) => saved), 1);
  const low = Math.min(...months.map(({ saved }) => saved), 0);
  return (
    <View style={styles.pad}>
      <Headline
        label={data.titleLabel}
        figure={data.totalSavedLabel}
        caption={data.averageLabel}
        size={34}
      />
      <View style={[styles.row, styles.fill, { gap: 10, marginTop: 10 }]}>
        {months.map(({ monthKey, monthLabel, saved, savedLabel }, index) => {
          const isLast = index === months.length - 1;
          return (
            <View key={monthKey} style={styles.fill}>
              <View style={[styles.above, { flex: high }]}>
                {saved >= 0 ? (
                  <>
                    <View style={styles.center}>
                      <Label size={11.5} color={isLast ? themeColors.text : undefined} isBold>
                        {savedLabel}
                      </Label>
                    </View>
                    <View
                      style={[
                        styles.month,
                        {
                          height: `${(saved / high) * 88}%`,
                          backgroundColor: withColorAlpha(themeColors.success, isLast ? 1 : 0.38),
                        },
                      ]}
                    />
                  </>
                ) : null}
              </View>
              <View
                style={{
                  flex: -low + high * 0.12,
                  borderTopWidth: 1.5,
                  borderColor: themeColors.border,
                }}
              >
                {saved < 0 ? (
                  <>
                    <View style={[styles.month, { flex: 1, backgroundColor: themeColors.error }]} />
                    <View style={styles.center}>
                      <Label size={11.5} isBold>
                        {savedLabel}
                      </Label>
                    </View>
                  </>
                ) : null}
              </View>
              <View style={styles.center}>
                <Label size={12} color={isLast ? themeColors.text : undefined}>
                  {monthLabel}
                </Label>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const WIDGETS: Record<WidgetShowcaseKind, React.ComponentType<WidgetFaceProps>> = {
  monthly: Monthly,
  quickAdd: QuickAdd,
  weekly: Weekly,
  calendar: Calendar,
  savings: Savings,
  savingsHistory: SavingsHistory,
};

/**
 * The home screen widgets, drawn for the announcement about them from the same
 * sample the widget gallery shows. After the native ones in plugins/widgets.
 */
export function WidgetShowcase({
  kind,
  width,
  maxHeight,
  hidePro = false,
}: {
  kind: WidgetShowcaseKind;
  width: number;
  maxHeight?: number;
  hidePro?: boolean;
}) {
  const { settings } = useApp();
  const resolvedTheme = useResolvedTheme();
  const snapshot = useMemo(() => buildSampleWidgetSnapshot(settings), [settings]);
  const { theme, color } = widgetPrefsOf(settings);
  const themeColors = getThemePalette(
    color ?? settings.themeColor,
    theme === 'system' ? resolvedTheme : theme,
  );
  const isPro = !hidePro && kind !== 'monthly' && kind !== 'quickAdd';
  const Widget = WIDGETS[kind];

  // The small widget is a 158pt square on-device; cap it so it doesn't blow up
  // to the full panel width like the medium/large showcases.
  let frameWidth = kind === 'quickAdd' ? Math.min(width, 168) : width;
  let frameHeight = frameWidth / RATIO[kind];
  if (maxHeight && frameHeight > maxHeight) {
    frameHeight = maxHeight;
    frameWidth = Math.round(frameHeight * RATIO[kind]);
  }

  return (
    <View
      style={[
        styles.frame,
        {
          width: frameWidth,
          height: frameHeight,
          backgroundColor: themeColors.background,
          borderColor: withColorAlpha(themeColors.text, 0.06),
        },
      ]}
    >
      <WidgetColors.Provider value={themeColors}>
        <Widget snapshot={snapshot} markRoom={isPro ? 38 : 0} />
        {isPro ? (
          <View style={styles.proMark}>
            <Label size={10} color="#5A3A06" isBold>
              PRO
            </Label>
          </View>
        ) : null}
      </WidgetColors.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 26,
    borderWidth: 1,
    overflow: 'hidden',
    alignSelf: 'center',
    shadowColor: '#141E1A',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  pad: { flex: 1, padding: 16 },
  row: { flexDirection: 'row' },
  fill: { flex: 1, minWidth: 0 },
  center: { alignItems: 'center', justifyContent: 'center' },
  apart: { justifyContent: 'space-between' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  proMark: {
    position: 'absolute',
    top: 9,
    right: 9,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 999,
    backgroundColor: '#F6B750',
  },
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  buttonRow: { flexDirection: 'row', gap: 8 },
  monthlyButtons: { width: 92 },
  monthLine: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '43%' },
  lineEnd: {
    position: 'absolute',
    width: 12,
    height: 12,
    marginLeft: -6,
    marginTop: -6,
    borderRadius: 6,
    borderWidth: 2,
  },
  lineKey: {
    position: 'absolute',
    right: 16,
    bottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bars: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 7 },
  column: { flex: 1, height: '100%', justifyContent: 'flex-end', gap: 3 },
  weekday: { alignItems: 'center', marginTop: 2 },
  week: { flexDirection: 'row', gap: 5 },
  weekdays: { marginTop: 6, marginBottom: 4 },
  day: { borderRadius: 12, borderWidth: 2 },
  savingsBar: { flexDirection: 'row', gap: 3, height: 14 },
  pill: { borderRadius: 7 },
  above: { justifyContent: 'flex-end', gap: 3 },
  month: { borderRadius: 9 },
});
