import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';

import type { Cell, Dataset } from '../../engine/types';
import { formatCell } from '../format';

/** Formats drawn right-aligned, as numbers. */
const NUMERIC = new Set(['money', 'signed_money', 'hours', 'count', 'percent']);

/** Orders cells: numbers by size, text alphabetically, blanks last. */
const isBlank = (cell: Cell | undefined) => cell === null || cell === undefined || cell === '';

export function compareCells(a: Cell | undefined, b: Cell | undefined): number {
  const blankA = isBlank(a);
  const blankB = isBlank(b);
  if (blankA || blankB) return blankA === blankB ? 0 : blankA ? 1 : -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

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
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} {...REPLAY_PRIVATE}>
      <View style={{ minWidth: '100%' }}>
        <View className="flex-row border-b border-border/40 pb-1.5">
          {shown.map((key, i) => {
            const numeric = NUMERIC.has(known.get(key) ?? 'text');
            const active = sort?.key === key;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={key.replace(/_/g, ' ')}
                accessibilityState={{ selected: active }}
                hitSlop={{ top: 8, bottom: 4 }}
                onPress={() => {
                  void triggerHaptic('selection');
                  setSort(
                    active ? { key, dir: sort.dir === 1 ? -1 : 1 } : { key, dir: numeric ? -1 : 1 },
                  );
                }}
                style={{
                  flex: i === 0 ? 1.6 : 1,
                  minWidth: i === 0 ? 110 : 74,
                }}
                className="active:opacity-60"
              >
                <Text
                  variant="caption"
                  numberOfLines={1}
                  style={{
                    color: active ? colors.text : colors.textMuted,
                    textAlign: numeric ? 'right' : 'left',
                  }}
                >
                  {`${key.replace(/_/g, ' ')}${active ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}`}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {rows.map((row, r) => (
          <View
            key={r}
            className="flex-row py-1.5"
            style={{ borderBottomWidth: r < rows.length - 1 ? 0.5 : 0, borderColor: colors.border }}
          >
            {shown.map((key, i) => {
              const format = known.get(key) ?? (typeof row[key] === 'number' ? 'count' : 'text');
              return (
                <Text
                  key={key}
                  variant="caption"
                  numberOfLines={1}
                  style={{
                    flex: i === 0 ? 1.6 : 1,
                    minWidth: i === 0 ? 110 : 74,
                    color: colors.text,
                    textAlign: NUMERIC.has(format) ? 'right' : 'left',
                  }}
                >
                  {formatCell(row[key] ?? null, format, symbol, hourSettings)}
                </Text>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
