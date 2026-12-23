import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Text, TimeValueInline } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { TrendLineChart } from '~/features/insights/components/TrendLineChart';
import { TrendHeadline } from '~/features/insights/components/TrendSummary';
import { KindAreaChart } from '~/features/investments/components/KindAreaChart';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import {
  ALLOCATION_COLORS,
  ALLOCATION_KINDS,
  allocationLabel,
} from '~/features/investments/lib/investmentFormat';
import type { InvestmentInsights } from '~/features/investments/lib/investmentInsights';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';
import { dateFromDayKeyLocal, formatShortDate, normalizeMoneyAmount } from '~/utils/formatters';

/** Points this many days apart or more are told by month and year. */
const LONG_STEP_DAYS = 25;

/** The least two short amounts must differ by to read differently: RM37.1K and RM37.2K. */
function compactStep(amount: number): number | undefined {
  if (amount >= 1_000_000) return 100_000;
  return amount >= 1000 ? 100 : undefined;
}

/**
 * What investments were worth over a period, against the money put in or by
 * type: the headline and chart of the Trends pages. The day picked on it is its
 * own, so a finger along it draws only this.
 */
export function WorthTrend({
  insights,
  currency,
  byKind,
  width,
  height,
  onScrub,
}: {
  insights: InvestmentInsights;
  currency: string;
  /** By type instead of one total. */
  byKind: boolean;
  width: number;
  height: number;
  onScrub: (scrubbing: boolean) => void;
}) {
  const { days, monthly, points, start } = insights;
  const { settings } = useApp();
  const { money, inHours } = useInvestmentMoney();
  const themeColors = useThemeColors();
  const [picked, setPicked] = useState<string | null>(null);

  const buckets = useMemo(() => {
    const step = days.length > 1 ? (Date.parse(days[1]!) - Date.parse(days[0]!)) / 86_400_000 : 0;
    const format = (options: Intl.DateTimeFormatOptions) => {
      const formatter = new Intl.DateTimeFormat(settings.locale, options);
      return (day: string) => formatter.format(dateFromDayKeyLocal(day));
    };
    const label = format(
      monthly
        ? { month: 'short' }
        : step >= LONG_STEP_DAYS
          ? { month: 'short', year: '2-digit' }
          : { month: 'short', day: 'numeric' },
    );
    const title = monthly
      ? format({ month: 'short', year: 'numeric' })
      : (day: string) => formatShortDate(day, settings.locale);
    return days.map((day) => ({ key: day, label: label(day), title: title(day) }));
  }, [days, monthly, settings.locale]);
  const labels = useMemo(() => buckets.map(({ label }) => label), [buckets]);
  const series = useMemo(() => {
    // Nothing on the days before the first purchase, and on those to come.
    const along = (of: (point: (typeof points)[number]) => number) =>
      days.map((_, index) => {
        const point = points[index - start];
        return point ? of(point) : null;
      });
    return [
      {
        key: 'invested',
        label: String(I18n.t('investments.money_put_in', { locale: settings.locale })),
        color: themeColors.textMuted,
        values: along(({ invested }) => invested),
      },
      {
        key: 'worth',
        label: String(I18n.t('investments.worth', { locale: settings.locale })),
        color: themeColors.primary,
        values: along(({ worth }) => worth),
      },
    ];
  }, [days, points, settings.locale, start, themeColors.primary, themeColors.textMuted]);
  const kinds = useMemo(() => {
    const now = points.at(-1)!.byKind;
    // Cash last, as on the total card.
    return ALLOCATION_KINDS.filter((kind) =>
      points.some((point) => (point.byKind[kind] ?? 0) > 0),
    ).sort((a, b) => Number(a === 'cash') - Number(b === 'cash') || (now[b] ?? 0) - (now[a] ?? 0));
  }, [points]);

  // A day of another period is not on this one.
  const at = points.findIndex(({ day }) => day === picked);
  const shownAt = at >= 0 ? at : points.length - 1;
  const shown = points[shownAt]!;
  const bucket = buckets[start + shownAt]!;
  // Worth less the money put in by that day: today, what the total card says.
  const gain = normalizeMoneyAmount(shown.worth - shown.invested);
  // One day alone has no width to stack over. A single type still shows as
  // itself, or picking By type would change nothing.
  const stacked = byKind && kinds.length > 0 && points.length > 1;
  const compact = (amount: number) => money(amount, currency, false, true);
  const worthColor = shown.worth < 0 ? themeColors.error : themeColors.primary;
  const worthText = money(shown.worth, currency);
  return (
    <>
      <TrendHeadline
        title={bucket.title}
        value={
          inHours ? (
            <TimeValueInline
              value={worthText}
              variant="heading"
              textClassName="text-[28px] leading-[36px] font-black tracking-tight"
              iconColor={worthColor}
              iconSize={22}
              style={{ color: worthColor }}
            />
          ) : (
            <Text
              variant="heading"
              className="text-[28px] leading-[36px] font-black tracking-tight"
              style={{ color: worthColor }}
            >
              {worthText}
            </Text>
          )
        }
        badge={{
          text: `${I18n.t('investments.gain')} ${money(gain, currency, true)}`,
          color:
            gain === 0 ? themeColors.textMuted : gain > 0 ? themeColors.success : themeColors.error,
          direction: gain === 0 ? null : gain > 0 ? 'up' : 'down',
        }}
      />
      {stacked ? (
        <>
          <KindAreaChart
            points={points}
            start={start}
            kinds={kinds}
            labels={labels}
            width={width}
            height={height}
            selected={start + shownAt}
            onSelect={(index) => setPicked(days[index]!)}
            onScrub={onScrub}
            formatAxisValue={compact}
            accessibilityLabel={String(I18n.t('investments.worth_over_time'))}
            accessibilityValue={`${bucket.title}, ${kinds
              .map((kind) => `${allocationLabel(kind)} ${money(shown.byKind[kind] ?? 0, currency)}`)
              .join(', ')}`}
          />
          <View className="mt-3 gap-2 px-3">
            {kinds.map((kind) => (
              <View key={kind} className="flex-row items-center gap-2">
                <View
                  className="h-2.5 w-2.5 rounded-[4px]"
                  style={{ backgroundColor: ALLOCATION_COLORS[kind] }}
                />
                <Text variant="body" className="flex-1 text-[14px]" numberOfLines={1}>
                  {allocationLabel(kind)}
                </Text>
                <Text variant="mono" className="text-[14px]">
                  {money(shown.byKind[kind] ?? 0, currency)}
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <TrendLineChart
          buckets={buckets}
          series={series}
          width={width}
          height={height}
          selectedKey={shown.day}
          onSelectKey={(day) => {
            if (points.some((point) => point.day === day)) setPicked(day);
          }}
          onScrubStart={() => onScrub(true)}
          onGestureEnd={() => onScrub(false)}
          formatValue={(value) => money(value, currency)}
          formatAxisValue={compact}
          // The gap between the two is the gain; from zero it would be a hair.
          zeroBased={false}
          minTickStep={inHours ? undefined : compactStep(shown.worth)}
          // Nothing below it to show, unless cash is overdrawn.
          valueFloor={
            points.some(({ worth, invested }) => Math.min(worth, invested) < 0) ? undefined : 0
          }
          gridColor={withColorAlpha(themeColors.border, 0.9)}
          labelColor={themeColors.textMuted}
          surfaceColor={themeColors.background}
          tooltipBackground={themeColors.card}
          tooltipTextColor={themeColors.text}
          accessibilityLabel={String(I18n.t('investments.worth_over_time'))}
        />
      )}
    </>
  );
}
