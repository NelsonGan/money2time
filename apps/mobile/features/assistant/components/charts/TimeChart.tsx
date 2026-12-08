import { useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { FONT } from '~/utils/fonts';

import type { Dataset } from '../../engine/types';
import { formatLabel, formatMoney, formatMoneyShort } from '../format';

const HEIGHT = 168;
const TOP = 22;
const BOTTOM = 24;

/**
 * A time series: a line (with the average dashed when asked) or columns, and
 * for cashflow income beside expense in each period. Labels thin out so they
 * never overlap; the peak and the last point carry their value.
 */
export function TimeChart({
  dataset,
  mode,
  average,
  symbol,
}: {
  dataset: Dataset;
  mode: 'line' | 'columns';
  average?: boolean;
  symbol: string;
}) {
  const colors = useThemeColors();
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);
  const cashflow = dataset.kind === 'cashflow';
  const valueKey = dataset.columns.some((c) => c.key === 'net_worth') ? 'net_worth' : 'value';
  const labelFormat = dataset.columns.find((c) => c.key === 'label')?.format ?? 'text';
  const rows = dataset.rows;
  const flows = [
    { key: 'income', color: colors.success, values: rows.map((r) => Number(r.income) || 0) },
    { key: 'expense', color: colors.coral, values: rows.map((r) => Number(r.expense) || 0) },
  ];
  // A flow that is zero all along (no income in a category's spending) is
  // left out, so it draws no empty columns and no "↑ RM0.00" in the legend.
  const drawnFlows = flows.filter((flow) => flow.values.some((value) => value !== 0));
  const series = cashflow
    ? drawnFlows.length
      ? drawnFlows
      : flows.slice(1)
    : [{ key: valueKey, color: colors.primary, values: rows.map((r) => Number(r[valueKey]) || 0) }];
  const all = series.flatMap((s) => s.values);
  const min = Math.min(0, ...all);
  const max = Math.max(1, ...all);
  const plotHeight = HEIGHT - TOP - BOTTOM;
  const y = (value: number) => TOP + plotHeight - ((value - min) / (max - min || 1)) * plotHeight;
  const n = rows.length;
  const slot = n ? width / n : 0;
  const x = (index: number) => slot * index + slot / 2;
  const labelEvery = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(width / 46))));
  const avg = typeof dataset.meta.average === 'number' ? dataset.meta.average : null;
  const primary = series[0].values;
  const peakIndex = primary.reduce((best, value, i) => (value > primary[best] ? i : best), 0);
  const shortLabel = (index: number) => formatLabel(rows[index].label, labelFormat, true);

  let content = null;
  if (width > 0 && n > 0) {
    if (mode === 'line' && !cashflow) {
      const points = primary.map((value, i) => [x(i), y(value)] as const);
      const line = points
        .map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`)
        .join(' ');
      const area = `${line} L${points[n - 1][0].toFixed(1)},${y(min)} L${points[0][0].toFixed(1)},${y(min)} Z`;
      const marked = new Set([peakIndex, n - 1]);
      content = (
        <>
          <Defs>
            <LinearGradient id="assistantArea" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.primary} stopOpacity={0.22} />
              <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d={area} fill="url(#assistantArea)" />
          <Path
            d={line}
            stroke={colors.primary}
            strokeWidth={2.5}
            fill="none"
            strokeLinejoin="round"
          />
          {n <= 24
            ? points.map(([px, py], i) => (
                <Circle
                  key={i}
                  cx={px}
                  cy={py}
                  r={marked.has(i) ? 4 : 2.5}
                  fill={colors.card}
                  stroke={colors.primary}
                  strokeWidth={2}
                />
              ))
            : null}
          {[...marked].map((i) => (
            <SvgText
              key={`v${i}`}
              x={Math.min(Math.max(points[i][0], 24), width - 24)}
              y={points[i][1] - 9}
              fontSize={11}
              fontFamily={FONT.semibold}
              fill={colors.text}
              textAnchor="middle"
            >
              {formatMoneyShort(primary[i], symbol)}
            </SvgText>
          ))}
        </>
      );
    } else {
      const groups = series.length;
      const barWidth = Math.max(3, Math.min(26, (slot * 0.64) / groups));
      content = (
        <>
          {rows.map((_, i) =>
            series.map((s, k) => {
              const value = s.values[i];
              const top = y(Math.max(0, value));
              const bottom = y(Math.min(0, value));
              const left = x(i) - (barWidth * groups) / 2 + k * barWidth;
              return (
                <Rect
                  key={`${s.key}-${i}`}
                  x={left + 0.5}
                  y={top}
                  width={barWidth - 1}
                  height={Math.max(1.5, bottom - top)}
                  rx={Math.min(5, barWidth / 2)}
                  fill={s.color}
                  opacity={i === peakIndex || cashflow ? 1 : 0.72}
                />
              );
            }),
          )}
          {!cashflow ? (
            <SvgText
              x={Math.min(Math.max(x(peakIndex), 24), width - 24)}
              y={y(primary[peakIndex]) - 6}
              fontSize={11}
              fontFamily={FONT.semibold}
              fill={colors.text}
              textAnchor="middle"
            >
              {formatMoneyShort(primary[peakIndex], symbol)}
            </SvgText>
          ) : null}
        </>
      );
    }
  }

  return (
    <View>
      {average && avg !== null ? (
        <View className="mb-1 flex-row items-center gap-1.5">
          <View
            style={{
              width: 14,
              borderTopWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: colors.textMuted,
            }}
          />
          <Text {...REPLAY_PRIVATE} variant="caption" tone="muted">
            {formatMoney(avg, symbol)}
          </Text>
        </View>
      ) : null}
      {cashflow && series.length > 1 ? (
        <View className="mb-1 flex-row gap-3">
          {series.map((s) => (
            <View key={s.key} className="flex-row items-center gap-1.5">
              <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <Text variant="caption" tone="muted">
                {s.key === 'income'
                  ? `↑ ${formatMoney(Number(dataset.meta.income) || 0, symbol)}`
                  : `↓ ${formatMoney(Number(dataset.meta.expense) || 0, symbol)}`}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      <View onLayout={onLayout} {...REPLAY_PRIVATE}>
        <Svg width="100%" height={HEIGHT}>
          <Line x1={0} x2={width} y1={y(min)} y2={y(min)} stroke={colors.border} strokeWidth={1} />
          {average && avg !== null && width > 0 ? (
            <Line
              x1={0}
              x2={width}
              y1={y(avg)}
              y2={y(avg)}
              stroke={colors.textMuted}
              strokeWidth={1.2}
              strokeDasharray="5,4"
            />
          ) : null}
          {content}
          {width > 0
            ? rows.map((_, i) => {
                const last = i === n - 1 && (n - 1) % labelEvery >= Math.ceil(labelEvery / 2);
                if (i % labelEvery !== 0 && !last) return null;
                return (
                  <SvgText
                    key={`l${i}`}
                    x={Math.min(Math.max(x(i), 14), width - 14)}
                    y={HEIGHT - 6}
                    fontSize={10.5}
                    fontFamily={FONT.medium}
                    fill={colors.textMuted}
                    textAnchor="middle"
                  >
                    {shortLabel(i)}
                  </SvgText>
                );
              })
            : null}
        </Svg>
      </View>
    </View>
  );
}
