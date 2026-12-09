import { useCallback, useMemo, useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';

import {
  TrendLineChart,
  type TrendLineChartBucket,
  type TrendLineChartSeries,
} from '~/features/insights/components/TrendLineChart';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';

import type { Dataset } from '../../engine/types';
import { formatLabel, formatMoney, formatMoneyShort, toolLabel } from '../format';
import { LegendChips, seriesColor, toggleHidden } from './ChartParts';
import { seriesLabel } from './ColumnChart';
import { useChartScrollLock } from './interaction';
import { lastReachedIndex } from './selection';

/** The plot itself; the tooltip's rows come on top of it. */
const PLOT_HEIGHT = 150;
const TOOLTIP_ROW = 17;

/**
 * A time series as Insights draws its trends: a line per series with a dot
 * per point, a tooltip and a haptic tick as a finger scrubs, the value axis
 * on the right and the average dashed when asked. A split series draws a
 * line per group, with legend chips to hide and show them.
 */
export function LineChart({
  dataset,
  average,
  symbol,
}: {
  dataset: Dataset;
  average?: boolean;
  symbol: string;
}) {
  const colors = useThemeColors();
  const scroll = useChartScrollLock();
  const [width, setWidth] = useState(0);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const labelFormat = dataset.columns.find((c) => c.key === 'label')?.format ?? 'text';
  const rows = dataset.rows;
  const [selectedKey, setSelectedKey] = useState<string | null>(() => {
    const index = lastReachedIndex(dataset);
    return index >= 0 ? String(rows[index]._key ?? index) : null;
  });
  const balance = dataset.columns.some((c) => c.key === 'net_worth');

  const buckets = useMemo<TrendLineChartBucket[]>(
    () =>
      rows.map((row, i) => ({
        key: String(row._key ?? i),
        label: formatLabel(row.label, labelFormat, true),
        title: formatLabel(row.label, labelFormat),
      })),
    [rows, labelFormat],
  );
  const all = useMemo<TrendLineChartSeries[]>(() => {
    if (dataset.series?.length) {
      return dataset.series.map((info, index) => ({
        key: info.key,
        label: toolLabel(info.key),
        color: seriesColor(info, index, colors.textMuted),
        values: rows.map((row) => Number(row[info.key]) || 0),
      }));
    }
    const key = balance ? 'net_worth' : 'value';
    return [
      {
        key,
        label: seriesLabel(dataset),
        color: colors.primary,
        values: rows.map((row) => Number(row[key]) || 0),
      },
    ];
  }, [balance, colors.primary, colors.textMuted, dataset, rows]);
  const series = useMemo(() => all.filter((s) => !hidden.has(s.key)), [all, hidden]);
  const avg =
    // The average is the total's: never drawn over one group of a split.
    average &&
    !dataset.series?.length &&
    series.length === 1 &&
    !balance &&
    typeof dataset.meta.average === 'number'
      ? dataset.meta.average
      : null;
  const formatValue = useCallback((value: number) => formatMoney(value, symbol), [symbol]);
  const formatAxis = useCallback((value: number) => formatMoneyShort(value, symbol), [symbol]);
  const tooltipRows = series.length + 1;
  const height = PLOT_HEIGHT + TOOLTIP_ROW * tooltipRows + 56;

  return (
    <View>
      <View
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
        style={{ height }}
      >
        {width > 0 && buckets.length ? (
          <TrendLineChart
            buckets={buckets}
            series={series}
            width={width}
            height={height}
            selectedKey={selectedKey}
            onSelectKey={setSelectedKey}
            onScrubStart={scroll.lock}
            onGestureEnd={scroll.unlock}
            formatValue={formatValue}
            formatAxisValue={formatAxis}
            averageValue={avg}
            averageLabel={
              avg !== null
                ? String(I18n.t('insights.trend_stats.average_line', { value: formatAxis(avg) }))
                : undefined
            }
            zeroBased={!balance}
            gridColor={withColorAlpha(colors.border, 0.9)}
            labelColor={colors.textMuted}
            surfaceColor={colors.card}
            tooltipBackground={colors.card}
            tooltipTextColor={colors.text}
            accessibilityLabel={series.map((s) => s.label).join(', ')}
          />
        ) : null}
      </View>
      {all.length > 1 ? (
        <LegendChips
          items={all.map((s) => ({ key: s.key, label: s.label, color: s.color }))}
          hidden={hidden}
          onToggle={(key) =>
            setHidden((current) =>
              toggleHidden(
                current,
                key,
                all.map((s) => s.key),
              ),
            )
          }
        />
      ) : null}
    </View>
  );
}
