import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';

import type { Dataset } from '../../engine/types';
import { formatCell } from '../format';
import { columnTitle, compareCells, isBlank } from './table';

/** Formats drawn right-aligned, as numbers. */
const NUMERIC = new Set(['money', 'signed_money', 'hours', 'count', 'percent']);
/** The narrowest a name column shrinks to before the table scrolls instead, and its widest. */
const NAME_MIN = 56;
const NAME_MAX = 180;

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
  const [figureWidths, setFigureWidths] = useState<Record<string, number>>({});
  const [rowFrames, setRowFrames] = useState<{ y: number; height: number }[]>([]);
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
  // A key the dataset doesn't declare is a figure when its cells are numbers.
  const formatOf = (key: string) =>
    known.get(key) ?? (dataset.rows.some((row) => typeof row[key] === 'number') ? 'count' : 'text');
  const columnsShown = shown.map((key, i) => ({
    key,
    numeric: NUMERIC.has(formatOf(key)),
    title: columnTitle(key, dataset.meta),
    // The gap sits inside the cells, so the row lines run unbroken.
    pad: i < shown.length - 1 ? 12 : 0,
  }));
  const hasNames = columnsShown.some((column) => !column.numeric);
  const cellText = (row: (typeof rows)[number], key: string) => {
    const format = known.get(key) ?? (typeof row[key] === 'number' ? 'count' : 'text');
    return { format, text: formatCell(row[key] ?? null, format, symbol, hourSettings) };
  };
  // Up to four columns fit the card when their figures leave each name at
  // least NAME_MIN: names shorten, figures never do. Otherwise every figure
  // stays whole (names still stop at NAME_MAX) and the table scrolls sideways.
  const needed = columnsShown.reduce(
    (sum, column) =>
      sum + (column.numeric ? (figureWidths[column.key] ?? 0) : NAME_MIN + column.pad),
    0,
  );
  const fit = shown.length <= 4 && width > 0 && needed <= width;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      onLayout={(event) => setWidth(Math.round(event.nativeEvent.layout.width))}
      contentContainerStyle={fit ? { width } : { flexGrow: 1 }}
      {...REPLAY_PRIVATE}
    >
      {/* Laid out column by column, so every cell of a column shares its width
          and the header sits over its own figures. */}
      <View className="flex-1 flex-row">
        {columnsShown.map(({ key, numeric, title, pad }, i) => {
          const active = sort?.key === key;
          const align = numeric ? 'right' : 'left';
          return (
            <View
              key={key}
              onLayout={
                numeric
                  ? (event) => {
                      const measured = Math.ceil(event.nativeEvent.layout.width);
                      setFigureWidths((prev) =>
                        prev[key] === measured ? prev : { ...prev, [key]: measured },
                      );
                    }
                  : undefined
              }
              style={
                numeric
                  ? // Figures keep their own width, so it can be measured; the
                    // names take the room left over.
                    { flexGrow: hasNames ? 0 : 1, flexShrink: 0 }
                  : {
                      flexGrow: i === 0 ? 1.4 : 1,
                      flexShrink: fit ? 1 : 0,
                      minWidth: NAME_MIN,
                      maxWidth: NAME_MAX,
                    }
              }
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
                    textAlign: align,
                  }}
                >
                  {`${title}${active ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}`}
                </Text>
              </Pressable>
              {rows.map((row, r) => {
                const { format, text } = cellText(row, key);
                return (
                  <Text
                    key={r}
                    variant="caption"
                    numberOfLines={1}
                    className="py-1.5"
                    // Screen readers read whole rows (below), not columns.
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    onLayout={
                      i === 0
                        ? (event) => {
                            const { y, height } = event.nativeEvent.layout;
                            setRowFrames((prev) =>
                              prev[r]?.y === y && prev[r]?.height === height
                                ? prev
                                : Object.assign([...prev], { [r]: { y, height } }),
                            );
                          }
                        : undefined
                    }
                    style={{
                      color: colors.text,
                      textAlign: NUMERIC.has(format) ? 'right' : align,
                      fontVariant: ['tabular-nums'],
                      paddingRight: pad,
                      borderBottomWidth: r < rows.length - 1 ? StyleSheet.hairlineWidth : 0,
                      borderColor: colors.border,
                    }}
                  >
                    {text || ' '}
                  </Text>
                );
              })}
            </View>
          );
        })}
        {/* One accessible element per row over its cells, read as "Name: Shopping, Amount: RM391". */}
        {rows.map((row, r) =>
          rowFrames[r] ? (
            <View
              key={`a11y-${r}`}
              accessible
              accessibilityLabel={columnsShown
                .map(({ key, title }) => `${title}: ${cellText(row, key).text || '–'}`)
                .join(', ')}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: rowFrames[r].y,
                height: rowFrames[r].height,
              }}
            />
          ) : null,
        )}
      </View>
    </ScrollView>
  );
}
