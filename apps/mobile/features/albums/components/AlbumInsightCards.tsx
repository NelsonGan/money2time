import { memo, useCallback, useMemo, useState } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';

import { CategoryEmoji, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { InsightCard } from '~/features/insights/components/InsightCard';
import {
  TrendLineChart,
  type TrendLineChartBucket,
  type TrendLineChartSeries,
} from '~/features/insights/components/TrendLineChart';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

import type { DaySpend, MemberDaySeries, PaidShareRow } from '../lib/albumInsights';
import { distinctPersonColors, type InsightPerson } from '../lib/insightPeople';
import { formatAlbumDay } from '../utils';

export type { InsightPerson } from '../lib/insightPeople';

type Format = (value: number) => string;

function Avatar({
  person,
  selfAvatarUri,
}: {
  person: InsightPerson;
  selfAvatarUri: string | null;
}) {
  return (
    <PersonAvatar
      name={person.name}
      partyKey={person.isSelf ? null : debtPartyKey(person.name)}
      size={30}
      imageUri={person.isSelf ? selfAvatarUri : null}
    />
  );
}

// ---------------------------------------------------------------------------

/** The plot under the tooltip; the tooltip takes a row per person on top of it. */
const LINE_PLOT_HEIGHT = 140;
const LINE_TOOLTIP_ROW = 17;

/**
 * Each person's spending on each day as a line in their own colour, the
 * tooltip over the picked day (the biggest at first) listing everyone's. The
 * legend under it holds each person's total; tapping one shows the tab's
 * other charts for them, their line drawn over the faded others.
 */
function MemberDailyCardView({
  days,
  series,
  totals,
  people,
  formatValue,
  formatAxisValue,
  selectedKey,
  onSelect,
  onScrubChange,
}: {
  days: readonly string[];
  series: readonly MemberDaySeries[];
  /** Each person's spending in the album, all of it (the chart may show only its last days). */
  totals: ReadonlyMap<string, number>;
  people: ReadonlyMap<string, InsightPerson>;
  formatValue: Format;
  formatAxisValue: Format;
  selectedKey: string | null;
  onSelect: (key: string) => void;
  /** A finger scrubbing across the chart: the pages should not scroll under it. */
  onScrubChange: (scrubbing: boolean) => void;
}) {
  const colors = useThemeColors();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const lineColors = useMemo(
    () =>
      distinctPersonColors(
        series.map((row) => people.get(row.key) ?? { key: row.key, name: row.name, isSelf: false }),
        colors.primary,
      ),
    [colors.primary, people, series],
  );
  const colorOf = useCallback(
    (key: string) => lineColors.get(key) ?? colors.primary,
    [colors.primary, lineColors],
  );
  const buckets = useMemo<TrendLineChartBucket[]>(
    () => days.map((day) => ({ key: day, label: formatAlbumDay(day), title: formatAlbumDay(day) })),
    [days],
  );
  const peakDay = useMemo(() => {
    let best = days[0] ?? null;
    let bestValue = -1;
    days.forEach((day, index) => {
      const value = series.reduce((sum, row) => sum + row.values[index], 0);
      if (value > bestValue) {
        best = day;
        bestValue = value;
      }
    });
    return best;
  }, [days, series]);
  // The person picked, when they have a line: someone with nothing spent fades no one.
  const focus = selectedKey && series.some((row) => row.key === selectedKey) ? selectedKey : null;
  const lines = useMemo<TrendLineChartSeries[]>(
    () =>
      series.map((row) => {
        const color = colorOf(row.key);
        return {
          key: row.key,
          label: row.name,
          color: focus && focus !== row.key ? withColorAlpha(color, 0.35) : color,
          values: row.values,
        };
      }),
    [colorOf, focus, series],
  );
  const shownDay = picked && days.includes(picked) ? picked : peakDay;
  const height = LINE_PLOT_HEIGHT + LINE_TOOLTIP_ROW * (series.length + 1) + 56;
  const title = I18n.t('albums.insights.by_member');
  return (
    <InsightCard title={title}>
      <View testID="album-insights-members">
        <View
          style={{ height }}
          onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
          {...REPLAY_PRIVATE}
        >
          {width > 0 && buckets.length > 0 ? (
            <TrendLineChart
              buckets={buckets}
              series={lines}
              width={width}
              height={height}
              selectedKey={shownDay}
              onSelectKey={setPicked}
              onScrubStart={() => onScrubChange(true)}
              onGestureEnd={() => onScrubChange(false)}
              formatValue={formatValue}
              formatAxisValue={formatAxisValue}
              zeroBased
              gridColor={withColorAlpha(colors.border, 0.9)}
              labelColor={colors.textMuted}
              surfaceColor={colors.card}
              tooltipBackground={colors.card}
              tooltipTextColor={colors.text}
              accessibilityLabel={title}
            />
          ) : null}
        </View>
        <View className="mt-3 flex-row flex-wrap gap-2">
          {series.map((row) => {
            const color = colorOf(row.key);
            const selected = focus === row.key;
            const total = totals.get(row.key) ?? 0;
            return (
              <Pressable
                key={row.key}
                onPress={() => {
                  void triggerHaptic('selection');
                  onSelect(row.key);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${row.name}, ${formatValue(total)}`}
                hitSlop={4}
                className="flex-row items-center gap-2 rounded-full px-3 py-1.5 active:opacity-60"
                style={{
                  flexBasis: '45%',
                  flexGrow: 1,
                  borderWidth: selected ? 1.5 : StyleSheet.hairlineWidth,
                  borderColor: selected ? color : colors.border,
                  backgroundColor: withColorAlpha(color, focus && !selected ? 0.04 : 0.1),
                  opacity: focus && !selected ? 0.6 : 1,
                }}
              >
                <View style={[styles.legendDot, { backgroundColor: color }]} />
                <Text
                  variant="caption"
                  numberOfLines={1}
                  className="flex-1"
                  style={{ color: colors.text }}
                >
                  {row.name}
                </Text>
                <Text {...REPLAY_PRIVATE} variant="caption" tone="muted" numberOfLines={1}>
                  {formatValue(total)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </InsightCard>
  );
}
export const MemberDailyCard = memo(MemberDailyCardView);

// ---------------------------------------------------------------------------

const DIVERGING_WIDTH = 64;

/**
 * What each person paid for the group's bills against their share of them:
 * a bar out from the centre line, right (green) for paying more than their
 * share, left (red) for less.
 */
function PaidShareCardView({
  rows,
  people,
  selfAvatarUri,
  formatValue,
  isTimeMode = false,
}: {
  rows: PaidShareRow[];
  people: ReadonlyMap<string, InsightPerson>;
  selfAvatarUri: string | null;
  formatValue: Format;
  isTimeMode?: boolean;
}) {
  const colors = useThemeColors();
  const max = Math.max(...rows.map((row) => Math.abs(row.diff)), 0) || 1;
  const half = DIVERGING_WIDTH / 2;
  const evenThreshold = isTimeMode ? 1e-4 : 0.005;
  return (
    <InsightCard title={I18n.t('albums.insights.paid_vs_share')}>
      <View testID="album-insights-paid">
        {rows.map((row, index) => {
          const person = people.get(row.key) ?? { key: row.key, name: row.name, isSelf: false };
          // Within half a cent (or negligible work-time noise in time mode): even.
          const even = Math.abs(row.diff) < evenThreshold;
          const tint = even ? colors.textMuted : row.diff > 0 ? colors.success : colors.error;
          const length = even ? 0 : Math.max(3, (Math.abs(row.diff) / max) * half);
          const amount = `${row.diff > 0 ? '+' : row.diff < 0 ? '−' : ''}${formatValue(Math.abs(row.diff))}`;
          return (
            <View
              key={row.key}
              className={`flex-row items-center gap-3 py-2.5 ${index > 0 ? 'border-t border-border/25' : ''}`}
            >
              <Avatar person={person} selfAvatarUri={selfAvatarUri} />
              <View className="flex-1">
                <Text variant="bodyStrong" numberOfLines={1}>
                  {row.name}
                </Text>
                <Text {...REPLAY_PRIVATE} variant="caption" tone="muted" numberOfLines={1}>
                  {I18n.t('albums.insights.paid_amount', { value: formatValue(row.paid) })}
                </Text>
                <Text {...REPLAY_PRIVATE} variant="caption" tone="muted" numberOfLines={1}>
                  {I18n.t('albums.insights.share_amount', { value: formatValue(row.share) })}
                </Text>
              </View>
              <View style={{ width: DIVERGING_WIDTH, height: 28 }}>
                <View
                  style={[
                    styles.divergingAxis,
                    { left: half, backgroundColor: withColorAlpha(colors.textMuted, 0.35) },
                  ]}
                />
                {even ? null : (
                  <View
                    style={[
                      styles.divergingBar,
                      {
                        width: length,
                        left: row.diff > 0 ? half : half - length,
                        backgroundColor: withColorAlpha(tint, 0.75),
                      },
                    ]}
                  />
                )}
              </View>
              <View className="items-end" style={styles.diffColumn}>
                <Text
                  {...REPLAY_PRIVATE}
                  variant="bodyStrong"
                  numberOfLines={1}
                  style={{ color: tint }}
                >
                  {even ? formatValue(0) : amount}
                </Text>
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {I18n.t(
                    even
                      ? 'albums.insights.even'
                      : row.diff > 0
                        ? 'albums.insights.paid_more'
                        : 'albums.insights.paid_less',
                  )}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </InsightCard>
  );
}
export const PaidShareCard = memo(PaidShareCardView);

// ---------------------------------------------------------------------------

const CHART_HEIGHT = 128;
const DASH = 4;
const DASH_GAP = 3;

/** A dashed rule: iOS draws a one-sided dashed border solid, so these are drawn. */
function Dashes({ color, count = 60 }: { color: string; count?: number }) {
  return (
    <View style={styles.dashes}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={[styles.dash, { backgroundColor: color }]} />
      ))}
    </View>
  );
}
/** Above this many days only some of them are labelled under the bars. */
const LABEL_EVERY_DAY_UP_TO = 7;

/**
 * Spending on each day of the album as columns, the dashed line the daily
 * average. The biggest day is labelled; tapping a column labels that one.
 */
function DailySpendCardView({
  days,
  average,
  formatValue,
  meta,
}: {
  days: DaySpend[];
  average: number;
  formatValue: Format;
  meta?: string;
}) {
  const colors = useThemeColors();
  const [picked, setPicked] = useState<string | null>(null);
  const max = Math.max(...days.map((day) => day.value), 0) || 1;
  const peak = days.reduce((best, day) => (day.value > best.value ? day : best), days[0]);
  const shown = days.find((day) => day.day === picked) ?? peak;
  const labelStep = days.length <= LABEL_EVERY_DAY_UP_TO ? 1 : Math.ceil(days.length / 5);
  const averageY = CHART_HEIGHT - (average / max) * CHART_HEIGHT;
  return (
    <InsightCard title={I18n.t('albums.insights.per_day_title')} meta={meta}>
      <View testID="album-insights-days">
        <View className="mb-1 flex-row items-baseline justify-between">
          <Text variant="caption" tone="muted">
            {formatAlbumDay(shown.day)}
          </Text>
          <Text {...REPLAY_PRIVATE} variant="bodyStrong">
            {formatValue(shown.value)}
          </Text>
        </View>
        <View style={{ height: CHART_HEIGHT }} className="flex-row items-end gap-1">
          {days.map((day) => {
            const highlighted = day.day === shown.day;
            return (
              <Pressable
                key={day.day}
                className="h-full flex-1 justify-end"
                onPress={() => {
                  void triggerHaptic('selection');
                  setPicked(day.day);
                }}
                accessibilityRole="button"
                accessibilityLabel={`${formatAlbumDay(day.day)}, ${formatValue(day.value)}`}
              >
                <View
                  style={{
                    height: day.value > 0 ? Math.max(3, (day.value / max) * CHART_HEIGHT) : 0,
                    borderTopLeftRadius: 6,
                    borderTopRightRadius: 6,
                    backgroundColor: highlighted
                      ? colors.primary
                      : withColorAlpha(colors.primary, 0.32),
                  }}
                />
              </Pressable>
            );
          })}
          {average > 0 ? (
            <View pointerEvents="none" style={[styles.averageLine, { top: averageY }]}>
              <Dashes color={colors.primary} />
            </View>
          ) : null}
        </View>
        <View className="mt-1.5 flex-row gap-1">
          {days.map((day, index) => (
            <View key={day.day} className="flex-1 items-center">
              {index % labelStep === 0 ? (
                <Text
                  variant="caption"
                  tone="muted"
                  numberOfLines={1}
                  style={styles.dayLabel}
                  allowFontScaling={false}
                >
                  {formatAlbumDay(day.day)}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
        {average > 0 ? (
          <View className="mt-2 flex-row items-center gap-2">
            <View style={styles.legendDash}>
              <Dashes color={colors.primary} count={3} />
            </View>
            <Text {...REPLAY_PRIVATE} variant="caption" tone="muted">
              {I18n.t('albums.insights.average', { value: formatValue(average) })}
            </Text>
          </View>
        ) : null}
      </View>
    </InsightCard>
  );
}
export const DailySpendCard = memo(DailySpendCardView);

// ---------------------------------------------------------------------------

export interface BiggestBillRow {
  id: string;
  title: string;
  icon: string | null;
  /** "Paid by Aisha", or the day for a bill of the user's own. */
  detail: string;
  value: number;
}

/** The album's biggest bills, each opening as a row of the Transactions tab would. */
function BiggestBillsCardView({
  rows,
  formatValue,
  onOpen,
  meta,
}: {
  rows: BiggestBillRow[];
  formatValue: Format;
  onOpen: (id: string) => void;
  meta?: string;
}) {
  return (
    <InsightCard title={I18n.t('albums.insights.biggest')} meta={meta}>
      <View testID="album-insights-biggest">
        {rows.map((row, index) => (
          <Pressable
            key={row.id}
            onPress={() => onOpen(row.id)}
            accessibilityRole="button"
            className={`flex-row items-center gap-3 py-2.5 active:opacity-70 ${index > 0 ? 'border-t border-border/25' : ''}`}
          >
            <CategoryEmoji icon={row.icon} size={30} />
            <View className="flex-1">
              <Text {...REPLAY_PRIVATE} variant="bodyStrong" numberOfLines={1}>
                {row.title}
              </Text>
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {row.detail}
              </Text>
            </View>
            <Text {...REPLAY_PRIVATE} variant="bodyStrong">
              {formatValue(row.value)}
            </Text>
          </Pressable>
        ))}
      </View>
    </InsightCard>
  );
}
export const BiggestBillsCard = memo(BiggestBillsCardView);

const styles = StyleSheet.create({
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  divergingAxis: { position: 'absolute', top: 0, bottom: 0, width: 1 },
  divergingBar: { position: 'absolute', top: 8, height: 12, borderRadius: 6 },
  diffColumn: { minWidth: 84 },
  averageLine: { position: 'absolute', left: 0, right: 0, height: 1.5, overflow: 'hidden' },
  legendDash: { width: 3 * DASH + 2 * DASH_GAP, height: 1.5, overflow: 'hidden' },
  dashes: { flexDirection: 'row', gap: DASH_GAP },
  dash: { width: DASH, height: 1.5, borderRadius: 1 },
  dayLabel: { fontSize: 11 },
});
