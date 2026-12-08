import { View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';

import type { Dataset } from '../../engine/types';
import { formatLabel, formatMoney, formatPercent } from '../format';
import { ProgressBar } from './ProgressBar';
import { rowHasIcon, RowIcon } from './RowIcon';

const VALUE_KEYS = ['value', 'per_month', 'amount', 'spent', 'balance', 'net_worth', 'expense'];

/**
 * Ranked horizontal bars: a breakdown (each group's total and share), the
 * difference per group of a comparison (diverging: more spent in the warning
 * colour, less in green) or any list with an amount.
 */
export function BarRows({
  dataset,
  limit,
  symbol,
}: {
  dataset: Dataset;
  limit?: number;
  symbol: string;
}) {
  const colors = useThemeColors();
  const comparison = dataset.kind === 'comparison';
  const valueKey = comparison
    ? 'diff'
    : (VALUE_KEYS.find((key) => dataset.columns.some((c) => c.key === key)) ?? 'value');
  const labelKey = dataset.columns.some((c) => c.key === 'label')
    ? 'label'
    : dataset.columns.some((c) => c.key === 'title')
      ? 'title'
      : 'name';
  const labelFormat = dataset.columns.find((c) => c.key === labelKey)?.format ?? 'text';
  const rows = dataset.rows
    .filter((row) => typeof row[valueKey] === 'number')
    .slice(0, limit ?? (comparison ? 8 : 10));
  const max = Math.max(1, ...rows.map((row) => Math.abs(Number(row[valueKey]))));
  const income = dataset.meta.type === 'income';
  // Rows line up: one without an icon ("Other") keeps the icon's room.
  const anyIcon = rows.some(rowHasIcon);

  return (
    <View className="gap-3">
      {rows.map((row, index) => {
        const value = Number(row[valueKey]);
        const fill = Math.max(0.03, Math.abs(value) / max);
        // For spending, more is the warning colour; for income, more is good.
        const good = comparison ? (income ? value > 0 : value < 0) : false;
        const barColor = comparison ? (good ? colors.success : colors.error) : colors.primary;
        const share = typeof row.share === 'number' ? row.share : null;
        return (
          <View
            key={`${String(row._key ?? row[labelKey])}-${index}`}
            className="flex-row items-center gap-2.5"
          >
            {anyIcon ? (
              <View className="h-8 w-8 items-center justify-center">
                {rowHasIcon(row) ? <RowIcon row={row} size={26} /> : null}
              </View>
            ) : null}
            <View className="min-w-0 flex-1 gap-1">
              <View className="flex-row items-baseline gap-2">
                <Text
                  variant="caption"
                  numberOfLines={1}
                  className="min-w-0 flex-1"
                  style={{ color: colors.text }}
                >
                  {formatLabel(row[labelKey], labelFormat)}
                </Text>
                <Text
                  {...REPLAY_PRIVATE}
                  variant="caption"
                  numberOfLines={1}
                  style={{ color: comparison ? barColor : colors.text }}
                >
                  {formatMoney(value, symbol, { signed: comparison })}
                </Text>
                {share !== null ? (
                  <Text variant="caption" tone="muted" style={{ minWidth: 34, textAlign: 'right' }}>
                    {formatPercent(share)}
                  </Text>
                ) : null}
              </View>
              <ProgressBar value={fill} color={barColor} />
            </View>
          </View>
        );
      })}
    </View>
  );
}
