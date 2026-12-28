import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Minus, Plus } from 'lucide-react-native';
import React, { createContext, useContext, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { CategoryEmoji, SubscriptionLogo, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { getThemePalette } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { usePhoneTheme } from '~/context/ThemeContext';
import { roomy } from '~/features/taxRelief/components/TaxUi';
import { getGoalCoverUri } from '~/services/userAssets';
import { changedWidgetPrefs, type WidgetPrefs, widgetPrefsOf } from '~/services/widgets/prefs';
import { GOAL_COVER } from '~/services/widgets/sample';
import {
  buildSampleWidgetSnapshot,
  type Money2TimeWidgetSnapshot,
} from '~/services/widgetSnapshot.shared';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

export type WidgetShowcaseKind =
  | 'monthly'
  | 'quickAdd'
  | 'weekly'
  | 'calendar'
  | 'savings'
  | 'savingsHistory'
  | 'quickCategories'
  | 'today'
  | 'nextBill'
  | 'goal'
  | 'priceInHours'
  | 'budget';

const SAMPLE_COVER = require('../../../assets/news/goal-cover-japan.jpg');

/** The widgets' own colors, which need not be the app's. */
const WidgetColors = createContext(getThemePalette('rosewood', 'light'));

interface WidgetFaceProps {
  snapshot: Money2TimeWidgetSnapshot;
  /** What a title row leaves at its end for the Pro mark. */
  markRoom: number;
}

const FREE: readonly WidgetShowcaseKind[] = ['monthly', 'quickAdd', 'quickCategories'];
/** How wide a medium widget is for its height. */
export const MEDIUM = 338 / 158;
const LARGE = 338 / 354;
const RATIO: Record<WidgetShowcaseKind, number> = {
  monthly: MEDIUM,
  quickAdd: 1,
  weekly: MEDIUM,
  calendar: LARGE,
  savings: MEDIUM,
  savingsHistory: LARGE,
  quickCategories: MEDIUM,
  today: 1,
  nextBill: 1,
  goal: MEDIUM,
  priceInHours: 1,
  budget: 1,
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
      {roomy(children)}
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
  data: Money2TimeWidgetSnapshot['monthlyExpenseQuickLog'];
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
  const last = points(chart.current).at(-1) ?? { x: 0, y: 96 };
  // Its dot is whole on the first and the last day of a month too.
  const end = { x: Math.min(Math.max(last.x, 3.5), 97.5), y: last.y };
  const hasPrevious = chart.previous.length > 1;
  if (!hasPrevious && !chart.current.some((spent) => spent > 0)) return null;
  const dashes = {
    stroke: withColorAlpha(themeColors.textMuted, 0.6),
    strokeWidth: 1.5,
    strokeDasharray: [3, 4],
  };
  return (
    <View style={styles.monthLine}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        {hasPrevious ? (
          <Path
            {...dashes}
            d={line(chart.previous)}
            vectorEffect="non-scaling-stroke"
            fill="none"
          />
        ) : null}
        <Path
          d={`${line(chart.current)}L${last.x} 100L0 100Z`}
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
      {/* Left out, as on the widget, when this month's line runs through there. */}
      {hasPrevious && (end.x < 73 || end.y < 52) ? (
        <View style={styles.lineKey}>
          <Svg width={18} height={2}>
            <Path {...dashes} d="M0 1H18" />
          </Svg>
          <Label size={11}>{previousMonthLabel}</Label>
        </View>
      ) : null}
    </View>
  );
}

function Monthly({ snapshot: { monthlyExpenseQuickLog: data } }: WidgetFaceProps) {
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

function QuickAdd({ snapshot: { quickAddSmall: data } }: WidgetFaceProps) {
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

function Weekly({ snapshot: { weeklyExpense: data, dayKey: today } }: WidgetFaceProps) {
  const themeColors = useContext(WidgetColors);
  return (
    <View style={[styles.pad, styles.row, { gap: 16 }]}>
      <View style={[styles.apart, { width: 104 }]}>
        <Headline label={data.titleLabel} figure={data.totalLabel} size={29} />
        <Label>{data.averageLabel}</Label>
      </View>
      <View style={styles.bars}>
        {data.days.map(({ dayKey, amount, barLabel, weekdayLabel }) => {
          const isToday = dayKey === today;
          return (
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
          );
        })}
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

function Savings({ snapshot: { savingsRate: data } }: WidgetFaceProps) {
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

function SavingsHistory({ snapshot: { savingsHistory: data } }: WidgetFaceProps) {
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
        {months.map(({ monthLabel, saved, savedLabel }, index) => {
          const isLast = index === months.length - 1;
          return (
            <View key={monthLabel} style={styles.fill}>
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

/** What the app stores for a picture the snapshot names, or the emoji it has instead. */
const pictureOf = (
  { artwork }: Money2TimeWidgetSnapshot,
  { icon, emoji }: { icon: string | null; emoji: string },
) => artwork.find(({ name }) => name === icon)?.ref ?? emoji;

/** The hues categories take by their place, as on the widget. */
const TILE_HUES = ['#E58A7B', '#E9B45C', '#7DB69B', '#86A9D6', '#B197D4', '#D98BAE', '#74B6BE'];

function QuickCategories({ snapshot, markRoom }: WidgetFaceProps) {
  const themeColors = useContext(WidgetColors);
  const tiles = snapshot.quickAddSmall.categories;
  if (tiles.length === 0) return <QuickAdd snapshot={snapshot} markRoom={markRoom} />;
  // One more tile than there are categories; two rows from the fifth on.
  const across = tiles.length < 4 ? tiles.length + 1 : Math.ceil((tiles.length + 1) / 2);
  const isRow = across > tiles.length;
  const rows = isRow ? [tiles] : [tiles.slice(0, across), tiles.slice(across)];
  return (
    <View style={styles.tiles}>
      {rows.map((row, index) => (
        <View key={index} style={[styles.row, styles.fill, { gap: 8 }]}>
          {row.map((category, column) => (
            <View
              key={category.url}
              style={[
                styles.tile,
                { backgroundColor: withColorAlpha(TILE_HUES[index * across + column]!, 0.16) },
              ]}
            >
              <CategoryEmoji icon={pictureOf(snapshot, category)} size={isRow ? 38 : 27} />
              <Label size={11.5} color={themeColors.text}>
                {category.name}
              </Label>
            </View>
          ))}
          {index === rows.length - 1 ? (
            <View style={[styles.tile, { backgroundColor: themeColors.primary }]}>
              <Plus size={24} color={themeColors.background} strokeWidth={3.4} />
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

function Today({ snapshot: { today: data } }: WidgetFaceProps) {
  const themeColors = useContext(WidgetColors);
  return (
    <View style={[styles.pad, styles.apart]}>
      <View>
        {/* Clear of the button beside it, which the figure then runs under. */}
        <View style={{ paddingRight: 30, paddingBottom: 5 }}>
          <Label size={13.5}>{data.title}</Label>
        </View>
        <Label size={32} color={themeColors.text} isBold>
          {data.amountLabel}
        </Label>
        {data.timeLabel ? <Label>{data.timeLabel}</Label> : null}
      </View>
      <View style={{ gap: 6 }}>
        <View style={[styles.bar, { backgroundColor: themeColors.surfaceMuted }]}>
          <View
            style={[
              styles.bar,
              { width: `${data.ratio * 100}%`, backgroundColor: themeColors.primary },
            ]}
          />
        </View>
        <Label size={12}>{data.usualLabel}</Label>
      </View>
      <View style={[styles.corner, styles.center, { backgroundColor: themeColors.primary }]}>
        <Plus size={16} color={themeColors.background} strokeWidth={3.4} />
      </View>
    </View>
  );
}

function NextBill({ snapshot }: WidgetFaceProps) {
  const themeColors = useContext(WidgetColors);
  const bill = snapshot.upcomingBills.next[0];
  if (!bill) return null;
  return (
    <View style={[styles.pad, styles.apart]}>
      <SubscriptionLogo logoId={pictureOf(snapshot, bill)} size={44} />
      <View>
        <Label size={22} color={themeColors.text} isBold>
          {bill.whenLabel}
        </Label>
        <Label size={13}>{bill.name}</Label>
        <Label size={15} color={themeColors.text} isBold>
          {bill.amountLabel}
        </Label>
      </View>
    </View>
  );
}

function Goal({ snapshot }: WidgetFaceProps) {
  const themeColors = useContext(WidgetColors);
  const data = snapshot.goal;
  const cover = snapshot.artwork.find(({ name }) => name === data.cover)?.ref;
  const uri = cover === GOAL_COVER ? null : getGoalCoverUri(cover);
  const photo = cover === GOAL_COVER ? SAMPLE_COVER : uri ? { uri } : null;
  const ink = photo ? '#FFFFFF' : themeColors.text;
  return (
    <View style={styles.fill}>
      {photo ? (
        <>
          <Image
            {...REPLAY_PRIVATE}
            source={photo}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.6)']}
            locations={[0.3, 1]}
            style={StyleSheet.absoluteFill}
          />
        </>
      ) : null}
      <View style={[styles.pad, { justifyContent: 'flex-end', gap: 8 }]}>
        {photo ? null : (
          <>
            <CategoryEmoji icon={pictureOf(snapshot, data) || '🎯'} size={44} />
            <View style={styles.fill} />
          </>
        )}
        <View style={[styles.titleRow, { alignItems: 'flex-end' }]}>
          <View style={{ flexShrink: 1 }}>
            <Label size={23} color={ink} isBold>
              {data.name}
            </Label>
          </View>
          <View style={{ flexShrink: 1 }}>
            <Label size={15} color={ink} isBold>
              {data.leftLabel}
            </Label>
          </View>
        </View>
        <View
          style={[
            styles.bar,
            { backgroundColor: photo ? 'rgba(255,255,255,0.34)' : themeColors.surfaceMuted },
          ]}
        >
          <View
            style={[
              styles.bar,
              {
                width: `${data.ratio * 100}%`,
                backgroundColor: photo ? '#FFFFFF' : themeColors.primary,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

function PriceInHours({ snapshot: { priceInHours: data } }: WidgetFaceProps) {
  const themeColors = useContext(WidgetColors);
  return (
    <View style={[styles.pad, styles.apart, { padding: 14 }]}>
      <Label>{data.titleLabel}</Label>
      {data.rows.map(({ price, time }, index) => (
        <View key={index} style={[styles.titleRow, { alignItems: 'center' }]}>
          <View style={{ flexShrink: 1 }}>
            <Label size={13}>{price}</Label>
          </View>
          <View style={{ flexShrink: 1 }}>
            <Label size={14} color={themeColors.primary} isBold>
              {time}
            </Label>
          </View>
        </View>
      ))}
    </View>
  );
}

const RING = 100;
const RING_WIDTH = 9;
const RING_RADIUS = (RING - RING_WIDTH) / 2;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

function Budget({ snapshot: { budgetRing: data } }: WidgetFaceProps) {
  const themeColors = useContext(WidgetColors);
  const color = data.isOver
    ? themeColors.error
    : data.isRunningOut
      ? themeColors.accent
      : themeColors.primary;
  const ring = {
    cx: RING / 2,
    cy: RING / 2,
    r: RING_RADIUS,
    fill: 'none',
    strokeWidth: RING_WIDTH,
    rotation: -90,
    origin: RING / 2,
  };
  return (
    <View style={[styles.fill, styles.center, { padding: 12 }]}>
      <Svg style={StyleSheet.absoluteFill} viewBox={`-9 -9 ${RING + 18} ${RING + 18}`}>
        <Circle {...ring} stroke={themeColors.surfaceMuted} />
        {data.usageRatio > 0 ? (
          <Circle
            {...ring}
            stroke={color}
            strokeLinecap="round"
            strokeDasharray={[Math.min(data.usageRatio, 1) * RING_LENGTH, RING_LENGTH]}
          />
        ) : null}
        {/* Where the period is by now. */}
        <Path
          d={`M${RING / 2} -2V${RING_WIDTH + 2}`}
          stroke={themeColors.text}
          strokeWidth={1.8}
          strokeLinecap="round"
          rotation={data.paceRatio * 360}
          origin={RING / 2}
        />
      </Svg>
      <View style={[styles.center, { width: '66%' }]}>
        <Label size={21} color={data.isOver ? themeColors.error : themeColors.text} isBold>
          {data.remainingLabel}
        </Label>
        <Label size={11}>{data.leftWord}</Label>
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
  quickCategories: QuickCategories,
  today: Today,
  nextBill: NextBill,
  goal: Goal,
  priceInHours: PriceInHours,
  budget: Budget,
};

/**
 * A home screen widget, drawn after the native one in plugins/widgets from the
 * same sample the widget gallery shows, for the announcements about them, or from
 * the user's own figures at the top of Settings > Widgets.
 */
export function WidgetShowcase({
  kind,
  width,
  hidePro = false,
  look,
  snapshot: own,
}: {
  kind: WidgetShowcaseKind;
  width: number;
  hidePro?: boolean;
  /** Shown in place of the look the user set. */
  look?: Partial<Pick<WidgetPrefs, 'theme' | 'color' | 'hideAmounts'>>;
  /** In place of the made-up month. */
  snapshot?: Money2TimeWidgetSnapshot;
}) {
  const { settings: saved } = useApp();
  const phoneTheme = usePhoneTheme();
  const settings = useMemo(
    () => (look ? { ...saved, widgetPrefsJson: changedWidgetPrefs(saved, look) } : saved),
    [saved, look],
  );
  const snapshot = useMemo(() => own ?? buildSampleWidgetSnapshot(settings), [own, settings]);
  const { theme, color } = widgetPrefsOf(settings);
  const themeColors = getThemePalette(
    color ?? settings.themeColor,
    theme === 'system' ? phoneTheme : theme,
  );
  const isPro = !hidePro && !FREE.includes(kind);
  const Widget = WIDGETS[kind];

  // The small widget is a 158pt square on-device; cap it so it doesn't blow up
  // to the full panel width like the medium/large showcases.
  const frameWidth = kind === 'quickAdd' ? Math.min(width, 168) : width;

  return (
    <View
      style={[
        styles.frame,
        {
          width: frameWidth,
          height: frameWidth / RATIO[kind],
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
  corner: { position: 'absolute', top: 11, right: 11, width: 30, height: 30, borderRadius: 15 },
  bar: { height: 9, borderRadius: 5 },
  tiles: { flex: 1, padding: 12, gap: 8 },
  tile: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: 15,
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
