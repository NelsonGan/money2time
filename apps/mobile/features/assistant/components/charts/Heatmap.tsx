import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

import { weekdayOf } from '../../engine/data';
import type { Dataset } from '../../engine/types';
import { formatDayKey, formatMoney, formatWeekdayIndex } from '../format';

/**
 * Daily spending as a calendar: one cell per day, darker for more. Tapping a
 * day names it and its amount below; until then the top day is named.
 */
export function Heatmap({ dataset, symbol }: { dataset: Dataset; symbol: string }) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const [picked, setPicked] = useState<string | null>(null);
  const weekStart = settings.weekStartsOn ?? 1;
  const days = dataset.rows
    .map((row) => ({ day: String(row.label), value: Number(row.value) || 0 }))
    .filter((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.day));
  if (!days.length) return null;
  const max = Math.max(1, ...days.map((d) => d.value));
  const lead = (weekdayOf(days[0].day) - weekStart + 7) % 7;
  const cells: ({ day: string; value: number } | null)[] = [...Array(lead).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const peak = days.reduce((best, d) => (d.value > best.value ? d : best), days[0]);
  const shown = days.find((d) => d.day === picked) ?? peak;
  const today =
    typeof dataset.meta.in_progress_until === 'string' ? dataset.meta.in_progress_until : null;

  return (
    <View {...REPLAY_PRIVATE}>
      <View className="mb-1 flex-row gap-1">
        {Array.from({ length: 7 }, (_, i) => (
          <Text key={i} variant="caption" tone="muted" className="flex-1 text-center">
            {formatWeekdayIndex((i + weekStart) % 7, 'narrow')}
          </Text>
        ))}
      </View>
      <View className="gap-1">
        {weeks.map((week, w) => (
          <View key={w} className="flex-row gap-1">
            {week.map((cell, i) => {
              const future = cell && today ? cell.day > today : false;
              const strength = cell && !future ? cell.value / max : 0;
              const on = !!cell && cell.day === shown.day;
              return (
                <Pressable
                  key={i}
                  disabled={!cell || future}
                  // The blank days before the first and after the last are not read out.
                  accessible={!!cell}
                  accessibilityRole="button"
                  accessibilityLabel={
                    cell
                      ? `${formatDayKey(cell.day)}, ${formatMoney(cell.value, symbol)}`
                      : undefined
                  }
                  onPress={() => {
                    if (!cell) return;
                    void triggerHaptic('selection');
                    setPicked(cell.day);
                  }}
                  className="flex-1 items-center justify-center rounded-md"
                  style={{
                    aspectRatio: 1.25,
                    borderWidth: on ? 2 : 0,
                    borderColor: colors.text,
                    backgroundColor: !cell
                      ? 'transparent'
                      : future || cell.value === 0
                        ? withColorAlpha(colors.border, 0.35)
                        : withColorAlpha(colors.primary, 0.12 + strength * 0.88),
                  }}
                >
                  {cell ? (
                    <Text
                      variant="caption"
                      style={{
                        fontSize: 10,
                        color: strength > 0.55 ? colors.background : colors.textMuted,
                      }}
                    >
                      {Number(cell.day.slice(8))}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <View className="mt-2.5 flex-row items-baseline justify-between">
        <Text variant="caption" tone="muted">
          {formatDayKey(shown.day)}
        </Text>
        <Text variant="caption" style={{ color: colors.text, fontVariant: ['tabular-nums'] }}>
          {formatMoney(shown.value, symbol)}
        </Text>
      </View>
    </View>
  );
}
