import { ScrollView, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';

import type { Dataset } from '../../engine/types';
import { formatCell } from '../format';

/** Column names read in the app's language where there is a word for them. */
const NUMERIC = new Set(['money', 'signed_money', 'hours', 'count', 'percent']);

/** Any result as a compact table, the columns the model picked (or the dataset's own). */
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
  const rows = dataset.rows.slice(0, limit ?? 12);
  const hourSettings = {
    workdayDisplayEnabled: settings.workdayDisplayEnabled,
    workingHoursPerDay: settings.workingHoursPerDay,
  };
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} {...REPLAY_PRIVATE}>
      <View style={{ minWidth: '100%' }}>
        <View className="flex-row border-b border-border/40 pb-1.5">
          {shown.map((key, i) => (
            <Text
              key={key}
              variant="caption"
              tone="muted"
              numberOfLines={1}
              style={{
                flex: i === 0 ? 1.6 : 1,
                minWidth: i === 0 ? 110 : 74,
                textAlign: NUMERIC.has(known.get(key) ?? 'text') ? 'right' : 'left',
              }}
            >
              {key.replace(/_/g, ' ')}
            </Text>
          ))}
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
