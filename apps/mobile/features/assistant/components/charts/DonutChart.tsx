import { View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { chartCategoryColor } from '~/constants/chartColors';
import { useThemeColors } from '~/hooks/useThemeColors';
import { withColorAlpha } from '~/utils/color';

import type { Dataset } from '../../engine/types';
import { formatMoney, formatMoneyShort, formatPercent } from '../format';
import { rowHasIcon, RowIcon } from './RowIcon';

const RADIUS = 62;

/** Shares of a total: a donut with the total inside and a legend of amount and share. */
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
  const rows = dataset.rows.filter((row) => Number(row.value) > 0).slice(0, limit ?? 8);
  const total =
    typeof dataset.meta.total === 'number'
      ? dataset.meta.total
      : rows.reduce((s, r) => s + Number(r.value), 0);
  const data = rows.map((row, index) => ({
    value: Number(row.value),
    color: chartCategoryColor(index),
  }));
  return (
    <View className="flex-row items-center gap-4" {...REPLAY_PRIVATE}>
      <PieChart
        data={data}
        donut
        radius={RADIUS}
        innerRadius={RADIUS * 0.62}
        innerCircleColor={colors.card}
        strokeWidth={1.5}
        strokeColor={colors.card}
        centerLabelComponent={() => (
          <View className="items-center">
            <Text
              variant="bodyStrong"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ maxWidth: RADIUS * 1.1 }}
            >
              {formatMoneyShort(total, symbol)}
            </Text>
          </View>
        )}
      />
      <View className="min-w-0 flex-1 gap-1.5">
        {rows.map((row, index) => (
          <View
            key={`${String(row._key ?? row.label)}-${index}`}
            className="flex-row items-center gap-1.5"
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
              {String(row.label)}
            </Text>
            <Text variant="caption" tone="muted">
              {formatMoney(Number(row.value), symbol)}
            </Text>
            {typeof row.share === 'number' ? (
              <View
                className="rounded-full px-1.5"
                style={{
                  backgroundColor: withColorAlpha(chartCategoryColor(index), 0.16),
                  minWidth: 34,
                }}
              >
                <Text
                  variant="caption"
                  style={{ color: colors.text, textAlign: 'center', fontSize: 11 }}
                >
                  {formatPercent(row.share)}
                </Text>
              </View>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}
