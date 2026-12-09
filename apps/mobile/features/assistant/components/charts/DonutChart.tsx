import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { chartCategoryColor } from '~/constants/chartColors';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import type { Dataset } from '../../engine/types';
import { formatMoney, formatMoneyShort, formatPercent, toolLabel } from '../format';
import { rowHasIcon, RowIcon } from './RowIcon';

const RADIUS = 64;
const INNER = RADIUS * 0.62;
/** How far a picked slice moves out. */
const POP = 6;
const SIZE = (RADIUS + POP) * 2;

function point(angle: number, radius: number): string {
  const x = SIZE / 2 + radius * Math.cos(angle);
  const y = SIZE / 2 + radius * Math.sin(angle);
  return `${x.toFixed(2)},${y.toFixed(2)}`;
}

/** A ring segment between two angles (radians, 0 = 3 o'clock). */
function ringPath(start: number, end: number): string {
  // A full ring is drawn as two halves: an arc cannot start and end at one point.
  if (end - start >= Math.PI * 2 - 1e-6) {
    const mid = start + Math.PI;
    return `${ringPath(start, mid)} ${ringPath(mid, start + Math.PI * 2 - 1e-6)}`;
  }
  const large = end - start > Math.PI ? 1 : 0;
  return [
    `M${point(start, RADIUS)}`,
    `A${RADIUS},${RADIUS} 0 ${large} 1 ${point(end, RADIUS)}`,
    `L${point(end, INNER)}`,
    `A${INNER},${INNER} 0 ${large} 0 ${point(start, INNER)}`,
    'Z',
  ].join(' ');
}

/**
 * At most `limit` slices: the rest fold into one "Other (n)", so the ring
 * still adds up to the shares the legend shows.
 */
function withinLimit(rows: Dataset['rows'], limit: number): Dataset['rows'] {
  if (rows.length <= limit) return rows;
  const rest = rows.slice(limit - 1);
  const shares = rest.map((row) => row.share);
  // A tool's own "Other (k)" row already stands for k groups.
  const groups = rest.reduce((sum, row) => {
    const folded = /^Other \((\d+)\)$/.exec(String(row.label));
    return sum + (folded ? Number(folded[1]) : 1);
  }, 0);
  return [
    ...rows.slice(0, limit - 1),
    {
      label: `Other (${groups})`,
      value: rest.reduce((sum, row) => sum + Number(row.value), 0),
      ...(shares.every((share) => typeof share === 'number')
        ? { share: shares.reduce<number>((sum, share) => sum + Number(share), 0) }
        : {}),
    },
  ];
}

/**
 * Shares of a total: a donut with the total inside and a legend of amount and
 * share. Tapping a slice or its legend row picks it: the slice moves out, the
 * rest fade, and the middle shows its name, amount and share.
 */
export function DonutChart({
  dataset,
  limit,
  symbol,
}: {
  dataset: Dataset;
  limit?: number;
  symbol: string;
}) {
  const colors = useThemeColors();
  const [picked, setPicked] = useState<number | null>(null);
  const rows = withinLimit(
    dataset.rows.filter((row) => Number(row.value) > 0),
    Math.max(2, limit ?? 8),
  );
  const sum = rows.reduce((s, r) => s + Number(r.value), 0);
  const total = typeof dataset.meta.total === 'number' ? dataset.meta.total : sum;
  const pick = (index: number) => {
    void triggerHaptic('selection');
    setPicked((current) => (current === index ? null : index));
  };
  const gap = rows.length > 1 ? 0.012 : 0;
  let angle = -Math.PI / 2;
  const slices = rows.map((row, index) => {
    const sweep = (Number(row.value) / (sum || 1)) * Math.PI * 2;
    const start = angle;
    angle += sweep;
    return { index, start: start + gap, end: angle - gap, mid: start + sweep / 2 };
  });
  const chosen = picked !== null && picked < rows.length ? rows[picked] : null;
  const share = (index: number) => {
    const value = rows[index].share;
    return typeof value === 'number' ? value : Number(rows[index].value) / (total || 1);
  };

  return (
    <View className="flex-row items-center gap-3" {...REPLAY_PRIVATE}>
      <View style={{ width: SIZE, height: SIZE }}>
        <Svg width={SIZE} height={SIZE}>
          {slices.map((slice) => {
            const on = picked === slice.index;
            const dx = on ? Math.cos(slice.mid) * POP : 0;
            const dy = on ? Math.sin(slice.mid) * POP : 0;
            return (
              <G key={slice.index} x={dx} y={dy}>
                <Path
                  d={ringPath(slice.start, slice.end)}
                  fill={chartCategoryColor(slice.index)}
                  opacity={picked === null || on ? 1 : 0.3}
                  onPress={() => pick(slice.index)}
                />
              </G>
            );
          })}
        </Svg>
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
          {chosen && picked !== null ? (
            <>
              <Text
                variant="caption"
                numberOfLines={1}
                style={{ color: colors.textSoft, maxWidth: INNER * 1.6, fontSize: 11 }}
              >
                {toolLabel(String(chosen.label))}
              </Text>
              <Text
                variant="bodyStrong"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ maxWidth: INNER * 1.7, fontFamily: FONT.bold, fontWeight: '700' }}
              >
                {formatMoneyShort(Number(chosen.value), symbol)}
              </Text>
              <Text
                variant="caption"
                style={{ color: colors.textSoft, fontSize: 11, fontFamily: FONT.semibold }}
              >
                {formatPercent(share(picked))}
              </Text>
            </>
          ) : (
            <>
              <Text
                variant="bodyStrong"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ maxWidth: INNER * 1.7, fontFamily: FONT.bold, fontWeight: '700' }}
              >
                {formatMoneyShort(total, symbol)}
              </Text>
              <Text variant="caption" tone="muted" style={{ fontSize: 11 }}>
                {I18n.t('assistant.chart.total')}
              </Text>
            </>
          )}
        </View>
      </View>
      <View className="min-w-0 flex-1">
        {rows.map((row, index) => {
          const on = picked === index;
          return (
            <Pressable
              key={`${String(row._key ?? row.label)}-${index}`}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => pick(index)}
              className="-mx-1.5 flex-row items-center gap-1.5 rounded-lg px-1.5 py-[5px] active:opacity-60"
              style={{
                backgroundColor: on ? withColorAlpha(chartCategoryColor(index), 0.12) : undefined,
                opacity: picked === null || on ? 1 : 0.55,
              }}
            >
              <View
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: chartCategoryColor(index) }}
              />
              {rowHasIcon(row) ? <RowIcon row={row} size={14} /> : null}
              <Text
                variant="caption"
                numberOfLines={1}
                className="min-w-0 flex-1"
                style={{ color: colors.text }}
              >
                {toolLabel(String(row.label))}
              </Text>
              <Text
                variant="caption"
                style={{ color: on ? colors.text : colors.textSoft, fontVariant: ['tabular-nums'] }}
              >
                {formatMoney(Number(row.value), symbol)}
              </Text>
              <Text
                variant="caption"
                tone="muted"
                style={{
                  minWidth: 30,
                  textAlign: 'right',
                  fontSize: 11,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {formatPercent(share(index))}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
