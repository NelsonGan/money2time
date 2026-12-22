import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { InsightCard } from '~/features/insights/components/InsightCard';
import { TrendLineChart } from '~/features/insights/components/TrendLineChart';
import { KindAreaChart } from '~/features/investments/components/KindAreaChart';
import { Segments } from '~/features/investments/components/Segments';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import {
  ALLOCATION_COLORS,
  ALLOCATION_KINDS,
  allocationLabel,
} from '~/features/investments/lib/investmentFormat';
import type { InsightPoint } from '~/features/investments/lib/investmentInsights';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { cn } from '~/utils';
import { withColorAlpha } from '~/utils/color';
import {
  dateFromDayKeyLocal,
  dayKeyFromDateLocal,
  formatShortDate,
  normalizeMoneyAmount,
} from '~/utils/formatters';

const HEIGHT = 240;
/** Points this many days apart or more are told by month and year. */
const LONG_STEP_DAYS = 25;

/**
 * What investments were worth over a period, against the money put in or by
 * type. The day picked on it is its own, so a finger along it draws only this.
 */
export function WorthCard({
  points,
  made,
  periodLabel,
  currency,
  onScrub,
}: {
  /** Two or more. */
  points: readonly InsightPoint[];
  /** What was made over them, and what to call that time: `1Y`. */
  made: number;
  periodLabel: string;
  currency: string;
  onScrub: (scrubbing: boolean) => void;
}) {
  const { settings } = useApp();
  const { money } = useInvestmentMoney();
  const themeColors = useThemeColors();
  const [byKind, setByKind] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [width, setWidth] = useState(0);

  const buckets = useMemo(() => {
    const step = (Date.parse(points[1]!.day) - Date.parse(points[0]!.day)) / 86_400_000;
    const label = new Intl.DateTimeFormat(
      settings.locale,
      step >= LONG_STEP_DAYS
        ? { month: 'short', year: '2-digit' }
        : { month: 'short', day: 'numeric' },
    );
    return points.map(({ day }) => ({
      key: day,
      label: label.format(dateFromDayKeyLocal(day)),
      title: formatShortDate(day, settings.locale),
    }));
  }, [points, settings.locale]);
  const labels = useMemo(() => buckets.map(({ label }) => label), [buckets]);
  const series = useMemo(
    () => [
      {
        key: 'invested',
        label: String(I18n.t('investments.money_put_in', { locale: settings.locale })),
        color: themeColors.textMuted,
        values: points.map(({ invested }) => invested),
      },
      {
        key: 'worth',
        label: String(I18n.t('investments.worth', { locale: settings.locale })),
        color: themeColors.primary,
        values: points.map(({ worth }) => worth),
      },
    ],
    [points, settings.locale, themeColors.primary, themeColors.textMuted],
  );
  const kinds = useMemo(() => {
    const now = points.at(-1)!.byKind;
    // Cash last, as on the total card.
    return ALLOCATION_KINDS.filter((kind) =>
      points.some((point) => (point.byKind[kind] ?? 0) > 0),
    ).sort((a, b) => Number(a === 'cash') - Number(b === 'cash') || (now[b] ?? 0) - (now[a] ?? 0));
  }, [points]);

  // A day of another period is not on this one.
  const at = points.findIndex(({ day }) => day === picked);
  const selected = at >= 0 ? at : points.length - 1;
  const shown = points[selected]!;
  // Worth less the money put in by that day: today, what the total card says.
  const gainOn = ({ worth, invested }: InsightPoint) => normalizeMoneyAmount(worth - invested);
  const gain = gainOn(shown);
  const gainLabel = String(I18n.t('investments.gain'));
  const isToday = shown.day === dayKeyFromDateLocal(new Date());
  // Over all there is, the two are the same.
  const showMade = made !== gainOn(points.at(-1)!);
  const stacked = byKind && kinds.length > 1;
  const compact = (amount: number) => money(amount, currency, false, true);
  return (
    <InsightCard
      title={String(I18n.t('investments.worth_over_time'))}
      metaNode={
        kinds.length > 1 ? (
          <Segments
            options={[
              { value: 'total', label: String(I18n.t('investments.total')) },
              { value: 'kind', label: String(I18n.t('investments.by_type')) },
            ]}
            value={byKind ? 'kind' : 'total'}
            onChange={(value) => setByKind(value === 'kind')}
          />
        ) : undefined
      }
    >
      <View className="flex-row">
        <GainFigure
          label={isToday ? gainLabel : `${gainLabel} · ${buckets[selected]!.title}`}
          amount={gain}
          text={money(gain, currency, true)}
        />
        {showMade ? (
          <>
            <View className="mx-4 w-px bg-border/40" />
            <GainFigure
              label={`${gainLabel} · ${periodLabel}`}
              amount={made}
              text={money(made, currency, true)}
            />
          </>
        ) : null}
      </View>
      <View
        className="mt-2"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ minHeight: HEIGHT }}
      >
        {width === 0 ? null : stacked ? (
          <KindAreaChart
            points={points}
            kinds={kinds}
            labels={labels}
            width={width}
            height={HEIGHT}
            selected={selected}
            onSelect={(index) => setPicked(points[index]!.day)}
            onScrub={onScrub}
            formatAxisValue={compact}
            accessibilityLabel={String(I18n.t('investments.worth_over_time'))}
            accessibilityValue={`${buckets[selected]!.title}, ${kinds
              .map((kind) => `${allocationLabel(kind)} ${money(shown.byKind[kind] ?? 0, currency)}`)
              .join(', ')}`}
          />
        ) : (
          <TrendLineChart
            buckets={buckets}
            series={series}
            width={width}
            height={HEIGHT}
            selectedKey={shown.day}
            onSelectKey={setPicked}
            onScrubStart={() => onScrub(true)}
            onGestureEnd={() => onScrub(false)}
            formatValue={(value) => money(value, currency)}
            formatAxisValue={compact}
            // The gap between the two is the gain; from zero it would be a hair.
            zeroBased={false}
            // Nothing below it to show, unless cash is overdrawn.
            valueFloor={series.some(({ values }) => Math.min(...values) < 0) ? undefined : 0}
            gridColor={withColorAlpha(themeColors.border, 0.9)}
            labelColor={themeColors.textMuted}
            surfaceColor={themeColors.card}
            tooltipBackground={themeColors.card}
            tooltipTextColor={themeColors.text}
            accessibilityLabel={String(I18n.t('investments.worth_over_time'))}
          />
        )}
      </View>
      {stacked ? (
        <View className="mt-3 gap-2">
          <Text variant="caption" tone="muted">
            {formatShortDate(shown.day, settings.locale)}
          </Text>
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
      ) : null}
    </InsightCard>
  );
}

/** A gain and what it is of; a long one shrinks to its share of the row. */
function GainFigure({ label, amount, text }: { label: string; amount: number; text: string }) {
  return (
    <View className="min-w-0 flex-1">
      <Text variant="caption" tone="muted" numberOfLines={1}>
        {label}
      </Text>
      <Text
        variant="bodyStrong"
        className={cn('mt-0.5', amount > 0 && 'text-success', amount < 0 && 'text-destructive')}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
        numberOfLines={1}
      >
        {text}
      </Text>
    </View>
  );
}
