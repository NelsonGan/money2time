import { Pressable, StyleSheet, Text as RNText, View } from 'react-native';

import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { chartCategoryColor } from '~/constants/chartColors';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import type { SeriesInfo } from '../../engine/types';

/** A split series' colour: the categorical palette in size order, "Other" in grey. */
export function seriesColor(series: SeriesInfo, index: number, muted: string): string {
  return series.other ? muted : chartCategoryColor(index);
}

export const TOOLTIP_ROW = 18;
export const TOOLTIP_PAD = 8;
export const TOOLTIP_WIDTH = 210;

export interface TooltipRow {
  key: string;
  label: string;
  value: string;
  color?: string;
}

/** Height of a tooltip with this many rows (and a total line). */
export function tooltipHeight(rows: number, total: boolean): number {
  return TOOLTIP_PAD * 2 + TOOLTIP_ROW * (rows + 1) + (total ? TOOLTIP_ROW + 5 : 0);
}

/**
 * The card over a picked point: what it is, a row per series with its colour,
 * and the total under a rule when the series add up. It sits centred over the
 * point and slides to stay inside the chart.
 */
export function ChartTooltip({
  x,
  chartWidth,
  title,
  rows,
  total,
}: {
  x: number;
  chartWidth: number;
  title: string;
  rows: TooltipRow[];
  total?: { label: string; value: string };
}) {
  const colors = useThemeColors();
  const width = Math.min(TOOLTIP_WIDTH, chartWidth);
  const left = Math.max(0, Math.min(chartWidth - width, x - width / 2));
  return (
    <View
      pointerEvents="none"
      {...REPLAY_PRIVATE}
      style={[
        styles.tooltip,
        {
          left,
          width,
          backgroundColor: colors.card,
          borderColor: withColorAlpha(colors.border, 0.9),
        },
      ]}
    >
      <RNText numberOfLines={1} style={[styles.title, { color: colors.textMuted }]}>
        {title}
      </RNText>
      {rows.map((row) => (
        <View key={row.key} style={styles.row}>
          {row.color ? <View style={[styles.dot, { backgroundColor: row.color }]} /> : null}
          <RNText numberOfLines={1} style={[styles.label, { color: colors.textSoft }]}>
            {row.label}
          </RNText>
          <RNText numberOfLines={1} style={[styles.value, { color: colors.text }]}>
            {row.value}
          </RNText>
        </View>
      ))}
      {total ? (
        <View
          style={[
            styles.row,
            styles.totalRow,
            { borderTopColor: withColorAlpha(colors.border, 0.9) },
          ]}
        >
          <RNText numberOfLines={1} style={[styles.label, styles.strong, { color: colors.text }]}>
            {total.label}
          </RNText>
          <RNText numberOfLines={1} style={[styles.value, styles.strong, { color: colors.text }]}>
            {total.value}
          </RNText>
        </View>
      ) : null}
    </View>
  );
}

export interface LegendItem {
  key: string;
  label: string;
  color: string;
}

/**
 * The series under a chart as chips. Tapping one hides or shows that series;
 * the last one shown stays, so the chart never goes blank.
 */
export function LegendChips({
  items,
  hidden,
  onToggle,
}: {
  items: LegendItem[];
  hidden: ReadonlySet<string>;
  onToggle: (key: string) => void;
}) {
  const colors = useThemeColors();
  const shown = items.filter((item) => !hidden.has(item.key)).length;
  return (
    <View className="mt-3 flex-row flex-wrap gap-1.5">
      {items.map((item) => {
        const off = hidden.has(item.key);
        return (
          <Pressable
            key={item.key}
            accessibilityRole="switch"
            accessibilityState={{ checked: !off }}
            accessibilityLabel={item.label}
            disabled={!off && shown <= 1}
            hitSlop={4}
            onPress={() => {
              void triggerHaptic('selection');
              onToggle(item.key);
            }}
            className="flex-row items-center gap-1.5 rounded-full px-2.5 py-1 active:opacity-60"
            style={{
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: withColorAlpha(colors.border, off ? 0.6 : 1),
              backgroundColor: off ? 'transparent' : withColorAlpha(item.color, 0.08),
              opacity: off ? 0.5 : 1,
            }}
          >
            <View
              style={[
                styles.chipDot,
                off
                  ? { borderWidth: 1.5, borderColor: item.color }
                  : { backgroundColor: item.color },
              ]}
            />
            <RNText
              numberOfLines={1}
              style={[
                styles.chipText,
                { color: off ? colors.textMuted : colors.text, maxWidth: 140 },
                off ? { textDecorationLine: 'line-through' } : null,
              ]}
            >
              {item.label}
            </RNText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Hides or shows a key, keeping at least one of `all` shown. */
export function toggleHidden(
  hidden: ReadonlySet<string>,
  key: string,
  all: readonly string[],
): Set<string> {
  const next = new Set(hidden);
  if (next.has(key)) next.delete(key);
  else if (all.filter((k) => !next.has(k)).length > 1) next.add(key);
  return next;
}

const styles = StyleSheet.create({
  tooltip: {
    position: 'absolute',
    top: 0,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 10,
    paddingVertical: TOOLTIP_PAD,
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
    zIndex: 2,
  },
  title: {
    fontSize: 11.5,
    lineHeight: TOOLTIP_ROW,
    fontFamily: FONT.semibold,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: TOOLTIP_ROW,
    gap: 6,
  },
  totalRow: {
    marginTop: 4,
    paddingTop: 1,
    height: TOOLTIP_ROW + 1,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    flex: 1,
    minWidth: 0,
    fontSize: 12,
    lineHeight: TOOLTIP_ROW,
    fontFamily: FONT.medium,
  },
  value: {
    fontSize: 12,
    lineHeight: TOOLTIP_ROW,
    fontFamily: FONT.semibold,
    fontVariant: ['tabular-nums'],
  },
  strong: {
    fontFamily: FONT.bold,
    fontWeight: '700',
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: FONT.medium,
  },
});
