import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { FONT } from '~/utils/fonts';

import type { Dataset } from '../../engine/types';
import { formatCell } from '../format';
import { columnTitle, compareCells, isBlank } from './table';

/** Formats drawn right-aligned, as numbers. */
const NUMERIC = new Set(['money', 'signed_money', 'hours', 'count', 'percent']);

/**
 * Any result as a compact table, the columns the model picked (or the
 * dataset's own). Tapping a column's header sorts by it (numbers biggest
 * first); tapping again reverses it.
 */
export function DataTable({
  dataset,
  columns,
  limit,
  symbol,
}: {
  dataset: Dataset;
  columns?: string[];
  limit?: number;
  symbol: string;
}) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const known = new Map(dataset.columns.map((column) => [column.key, column.format]));
  const keys = (
    columns?.filter((key) => !key.startsWith('_') && dataset.rows.some((row) => key in row)) ?? []
  ).slice(0, 5);
  const shown = [
    ...new Set(keys.length ? keys : dataset.columns.map((column) => column.key).slice(0, 4)),
  ];
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [width, setWidth] = useState(0);
  const sorted = sort
    ? [...dataset.rows].sort((a, b) => {
        const order = compareCells(a[sort.key], b[sort.key]);
        // Blanks stay last either way.
        const blank = isBlank(a[sort.key]) || isBlank(b[sort.key]);
        return blank ? order : order * sort.dir;
      })
    : dataset.rows;
  const rows = sorted.slice(0, limit ?? 12);
  const hourSettings = {
    workdayDisplayEnabled: settings.workdayDisplayEnabled,
    workingHoursPerDay: settings.workingHoursPerDay,
  };
  // Up to four columns fit the card: names shorten, figures never do. Wider
  // tables keep every cell whole and scroll sideways.
  const fit = shown.length <= 4 && width > 0;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      contentContainerStyle={fit ? { width } : { flexGrow: 1 }}
      {...REPLAY_PRIVATE}
    >
      {/* Laid out column by column, so every cell of a column shares its width
          and the header sits over its own figures. */}
      <View className="flex-1 flex-row">
        {shown.map((key, i) => {
          const numeric = NUMERIC.has(known.get(key) ?? 'text');
          const active = sort?.key === key;
          const title = columnTitle(key, dataset.meta);
          const align = numeric ? 'right' : 'left';
          // The gap sits inside the cells, so the row lines run unbroken.
          const pad = i < shown.length - 1 ? 12 : 0;
          return (
            <View
              key={key}
              style={{
                flexGrow: i === 0 ? 1.4 : 1,
                flexShrink: numeric || !fit ? 0 : 1,
                minWidth: numeric ? undefined : 56,
                maxWidth: numeric ? undefined : 180,
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={title}
                accessibilityState={{ selected: active }}
                hitSlop={{ top: 8, bottom: 4 }}
                onPress={() => {
                  void triggerHaptic('selection');
                  setSort(
                    active ? { key, dir: sort.dir === 1 ? -1 : 1 } : { key, dir: numeric ? -1 : 1 },
                  );
                }}
                className="border-b border-border/40 pb-1.5 active:opacity-60"
                style={{ paddingRight: pad }}
              >
                <Text
                  variant="caption"
                  numberOfLines={1}
                  style={{
                    color: active ? colors.text : colors.textMuted,
                    fontFamily: FONT.semibold,
                    textAlign: align,
                  }}
                >
                  {`${title}${active ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}`}
                </Text>
              </Pressable>
              {rows.map((row, r) => {
                const format = known.get(key) ?? (typeof row[key] === 'number' ? 'count' : 'text');
                return (
                  <Text
                    key={r}
                    variant="caption"
                    numberOfLines={1}
                    className="py-1.5"
                    style={{
                      color: colors.text,
                      textAlign: NUMERIC.has(format) ? 'right' : align,
                      fontVariant: ['tabular-nums'],
                      paddingRight: pad,
                      borderBottomWidth: r < rows.length - 1 ? StyleSheet.hairlineWidth : 0,
                      borderColor: colors.border,
                    }}
                  >
                    {formatCell(row[key] ?? null, format, symbol, hourSettings) || ' '}
                  </Text>
                );
              })}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
