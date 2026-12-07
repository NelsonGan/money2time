import { View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { withColorAlpha } from '~/utils/color';

import type { Dataset } from '../../engine/types';
import { formatMoney, formatWeekday } from '../format';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function weekdayOf(dayKey: string): number {
  const [y, m, d] = dayKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Daily spending as a calendar: one cell per day, darker for more. The top day is named below. */
export function Heatmap({ dataset, symbol }: { dataset: Dataset; symbol: string }) {
  const colors = useThemeColors();
  const { settings } = useApp();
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
  const today =
    typeof dataset.meta.in_progress_until === 'string' ? dataset.meta.in_progress_until : null;

  return (
    <View {...REPLAY_PRIVATE}>
      <View className="mb-1 flex-row gap-1">
        {Array.from({ length: 7 }, (_, i) => (
          <Text key={i} variant="caption" tone="muted" className="flex-1 text-center">
            {formatWeekday(WEEKDAYS[(i + weekStart) % 7], 'narrow')}
          </Text>
        ))}
      </View>
      <View className="gap-1">
        {weeks.map((week, w) => (
          <View key={w} className="flex-row gap-1">
            {week.map((cell, i) => {
              const future = cell && today ? cell.day > today : false;
              const strength = cell && !future ? cell.value / max : 0;
              return (
                <View
                  key={i}
                  className="flex-1 items-center justify-center rounded-md"
                  style={{
                    aspectRatio: 1.25,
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
                </View>
              );
            })}
          </View>
        ))}
      </View>
      <Text variant="caption" tone="muted" className="mt-2">
        {`${Number(peak.day.slice(8))} · ${formatMoney(peak.value, symbol)}`}
      </Text>
    </View>
  );
}
