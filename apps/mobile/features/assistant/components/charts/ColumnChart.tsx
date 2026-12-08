import { useMemo, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, Text as RNText, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import {
  axisLabelStep,
  buildTrendLineScale,
  isAxisLabelShown,
  valueToY,
} from '~/features/insights/lib/trendLineGeometry';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import type { Dataset } from '../../engine/types';
import { formatLabel, formatMoney, formatMoneyShort } from '../format';
import {
  ChartTooltip,
  LegendChips,
  seriesColor,
  toggleHidden,
  tooltipHeight,
  type TooltipRow,
} from './ChartParts';
import { useScrub } from './interaction';

const AXIS_WIDTH = 46;
const PLOT_HEIGHT = 150;
const X_AXIS_HEIGHT = 22;
const GAP = 8;
const GRID_DASH = '2,4';

interface Series {
  key: string;
  label: string;
  color: string;
  values: number[];
}

/** The series a dataset holds, by what the rows are. */
export function columnSeries(
  dataset: Dataset,
  colors: { primary: string; success: string; coral: string; textMuted: string },
): { series: Series[]; mode: 'single' | 'grouped' | 'stacked' } {
  const rows = dataset.rows;
  if (dataset.kind === 'cashflow') {
    const flows: Series[] = [
      {
        key: 'income',
        label: I18n.t('assistant.chart.income'),
        color: colors.success,
        values: rows.map((r) => Number(r.income) || 0),
      },
      {
        key: 'expense',
        label: I18n.t('assistant.chart.spending'),
        color: colors.coral,
        values: rows.map((r) => Number(r.expense) || 0),
      },
    ];
    // A flow that is zero all along draws no empty columns.
    const drawn = flows.filter((flow) => flow.values.some((value) => value !== 0));
    return { series: drawn.length ? drawn : flows.slice(1), mode: 'grouped' };
  }
  if (dataset.series?.length) {
    return {
      mode: 'stacked',
      series: dataset.series.map((info, index) => ({
        key: info.key,
        label: info.key,
        color: seriesColor(info, index, colors.textMuted),
        // Raw amounts: a group refunded more than it cost in a period stays
        // negative for the tooltip; only the stacks leave it out.
        values: rows.map((r) => Number(r[info.key]) || 0),
      })),
    };
  }
  const valueKey = dataset.columns.some((c) => c.key === 'net_worth') ? 'net_worth' : 'value';
  return {
    mode: 'single',
    series: [
      {
        key: valueKey,
        label: seriesLabel(dataset),
        color: colors.primary,
        values: rows.map((r) => Number(r[valueKey]) || 0),
      },
    ],
  };
}

/**
 * The bucket picked at first: the last one, or the last one already reached
 * when the range runs on past today (the rest of this year is still empty).
 */
export function lastReachedIndex(dataset: Dataset): number {
  const rows = dataset.rows;
  const today = dataset.meta.in_progress_until;
  const group = dataset.meta.group_by;
  if (typeof today !== 'string' || !['year', 'month', 'week', 'day'].includes(String(group)))
    return rows.length - 1;
  for (let i = rows.length - 1; i >= 0; i--) {
    // Bucket keys (2026, 2026-12, 2026-12-08) start no later than today's day key.
    if (String(rows[i]._key ?? rows[i].label) <= today) return i;
  }
  return rows.length - 1;
}

/** What a single series is: spending, income or net worth. */
export function seriesLabel(dataset: Dataset): string {
  if (dataset.columns.some((c) => c.key === 'net_worth')) return I18n.t('assistant.net_worth');
  return dataset.meta.type === 'income'
    ? I18n.t('assistant.chart.income')
    : I18n.t('assistant.chart.spending');
}

/**
 * Vertical columns over time: one series, income beside spending (cashflow),
 * or a split series stacked. A tap or a sideways drag picks a column, which
 * a tooltip spells out while the others fade; the legend hides and shows
 * series, and the axis rescales to what is shown.
 */
export function ColumnChart({
  dataset,
  average,
  symbol,
  stacked = true,
}: {
  dataset: Dataset;
  average?: boolean;
  symbol: string;
  /** A split series as stacks (true) or as columns side by side. */
  stacked?: boolean;
}) {
  const colors = useThemeColors();
  const [width, setWidth] = useState(0);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const rows = dataset.rows;
  const n = rows.length;
  const [selected, setSelected] = useState(() => lastReachedIndex(dataset));
  const { series: all, mode: rawMode } = useMemo(
    () => columnSeries(dataset, colors),
    [dataset, colors],
  );
  const mode = rawMode === 'stacked' && !stacked ? 'grouped' : rawMode;
  const series = all.filter((s) => !hidden.has(s.key));
  const labelFormat = dataset.columns.find((c) => c.key === 'label')?.format ?? 'text';
  const avg =
    average && mode === 'single' && typeof dataset.meta.average === 'number'
      ? dataset.meta.average
      : null;

  const plotWidth = Math.max(0, width - AXIS_WIDTH);
  // A split's tooltip names only the groups with money in that period, so
  // room is kept for the busiest one.
  const inTooltip = (i: number) =>
    mode === 'stacked' ? series.filter((s) => s.values[i] !== 0) : series;
  const tipRows = mode === 'single' ? 1 : Math.max(1, ...rows.map((_, i) => inTooltip(i).length));
  const top = tooltipHeight(tipRows, mode !== 'single') + GAP;
  const height = top + PLOT_HEIGHT + X_AXIS_HEIGHT;

  const totals = rows.map((_, i) => series.reduce((sum, s) => sum + s.values[i], 0));
  // The stacks' heights: only the groups with money in that period add up.
  const stackTops = rows.map((_, i) =>
    series.reduce((sum, s) => sum + Math.max(0, s.values[i]), 0),
  );
  const scale = buildTrendLineScale(
    [
      ...(mode === 'stacked' ? [stackTops] : series.map((s) => s.values)),
      avg === null ? [] : [avg],
    ],
    { zeroBased: true },
  );
  const y = (value: number) => valueToY(value, scale, top, PLOT_HEIGHT);
  const slot = n ? plotWidth / n : 0;
  const cx = (i: number) => slot * i + slot / 2;
  const labels = rows.map((r) => formatLabel(r.label, labelFormat, true));
  const labelStep = axisLabelStep(labels, plotWidth);
  const scrub = useScrub({ count: n, plotWidth, selected, onSelect: setSelected });

  const groups = mode === 'grouped' ? series.length : 1;
  const barWidth = Math.max(2, Math.min(mode === 'grouped' ? 14 : 28, (slot * 0.66) / groups));
  const pick = selected >= 0 && selected < n ? selected : -1;

  const tooltip = (() => {
    if (pick < 0 || width === 0) return null;
    const title = formatLabel(rows[pick].label, labelFormat);
    const rowsOut: TooltipRow[] = inTooltip(pick).map((s) => ({
      key: s.key,
      label: s.label,
      value: formatMoney(s.values[pick], symbol),
      color: mode === 'single' ? undefined : s.color,
    }));
    const total =
      mode === 'stacked'
        ? { label: I18n.t('assistant.chart.total'), value: formatMoney(totals[pick], symbol) }
        : dataset.kind === 'cashflow' && series.length === 2
          ? {
              label: I18n.t('assistant.chart.net'),
              value: formatMoney(series[0].values[pick] - series[1].values[pick], symbol, {
                signed: true,
              }),
            }
          : mode === 'grouped'
            ? { label: I18n.t('assistant.chart.total'), value: formatMoney(totals[pick], symbol) }
            : undefined;
    return (
      <ChartTooltip
        x={cx(pick)}
        chartWidth={plotWidth}
        title={title}
        rows={rowsOut}
        total={total}
      />
    );
  })();

  return (
    <View>
      <View
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
        style={{ height }}
        {...REPLAY_PRIVATE}
      >
        {width > 0 && n > 0 ? (
          <View style={{ width, height }} pointerEvents="box-only" {...scrub.panHandlers}>
            <Svg width={width} height={height}>
              {scale.ticks.map((tick) => (
                <Line
                  key={`g${tick}`}
                  x1={0}
                  x2={plotWidth}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke={withColorAlpha(colors.border, 0.9)}
                  strokeWidth={1}
                  strokeDasharray={tick === 0 ? undefined : GRID_DASH}
                />
              ))}
              {avg !== null ? (
                <Line
                  x1={0}
                  x2={plotWidth}
                  y1={y(avg)}
                  y2={y(avg)}
                  stroke={withColorAlpha(colors.primary, 0.6)}
                  strokeWidth={1.2}
                  strokeDasharray="6,4"
                />
              ) : null}
              {pick >= 0 ? (
                <Line
                  x1={cx(pick)}
                  x2={cx(pick)}
                  y1={top - GAP + 2}
                  y2={top + PLOT_HEIGHT}
                  stroke={withColorAlpha(colors.textMuted, 0.7)}
                  strokeWidth={1.2}
                  strokeDasharray="3,3"
                />
              ) : null}
              {rows.map((_, i) => {
                const faded = pick >= 0 && i !== pick;
                if (mode === 'stacked') {
                  let base = 0;
                  return series.map((s, k) => {
                    const value = Math.max(0, s.values[i]);
                    const bottom = y(base);
                    base += value;
                    const topY = y(base);
                    if (value <= 0) return null;
                    const isTop = series.slice(k + 1).every((other) => other.values[i] <= 0);
                    return (
                      <Rect
                        key={`${s.key}-${i}`}
                        x={cx(i) - barWidth / 2}
                        y={topY}
                        width={barWidth}
                        height={Math.max(1, bottom - topY - (isTop ? 0 : 1))}
                        rx={isTop ? Math.min(4, barWidth / 3) : 0}
                        fill={s.color}
                        opacity={faded ? 0.3 : 1}
                      />
                    );
                  });
                }
                return series.map((s, k) => {
                  const value = s.values[i];
                  const topY = y(Math.max(0, value));
                  const bottom = y(Math.min(0, value));
                  const left = cx(i) - (barWidth * groups) / 2 + k * barWidth;
                  return (
                    <Rect
                      key={`${s.key}-${i}`}
                      x={left + (groups > 1 ? 0.75 : 0)}
                      y={topY}
                      width={barWidth - (groups > 1 ? 1.5 : 0)}
                      height={Math.max(1.5, bottom - topY)}
                      rx={Math.min(4, barWidth / 3)}
                      fill={s.color}
                      opacity={faded ? 0.3 : 1}
                    />
                  );
                });
              })}
            </Svg>
            {scale.ticks.map((tick) => (
              <RNText
                key={`t${tick}`}
                numberOfLines={1}
                style={[
                  styles.axis,
                  { left: plotWidth + 6, top: y(tick) - 7, color: colors.textMuted },
                ]}
              >
                {formatMoneyShort(tick, symbol)}
              </RNText>
            ))}
            {labels.map((label, i) =>
              isAxisLabelShown(i, n, labelStep) || i === pick ? (
                // The picked column's label always shows; a neighbour that would
                // overlap it steps aside.
                Math.abs(i - pick) < labelStep && i !== pick ? null : (
                  <RNText
                    key={`x${i}`}
                    numberOfLines={1}
                    style={[
                      styles.axis,
                      styles.xLabel,
                      {
                        top: top + PLOT_HEIGHT + 5,
                        left: Math.max(0, Math.min(plotWidth - 44, cx(i) - 22)),
                        color: i === pick ? colors.text : colors.textMuted,
                        fontFamily: i === pick ? FONT.bold : FONT.medium,
                      },
                    ]}
                  >
                    {label}
                  </RNText>
                )
              ) : null,
            )}
            {tooltip}
          </View>
        ) : null}
      </View>
      {mode !== 'single' && all.length > 1 ? (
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

const styles = StyleSheet.create({
  axis: {
    position: 'absolute',
    fontSize: 10,
    lineHeight: 14,
    fontFamily: FONT.medium,
    fontVariant: ['tabular-nums'],
  },
  xLabel: {
    width: 44,
    textAlign: 'center',
  },
});
