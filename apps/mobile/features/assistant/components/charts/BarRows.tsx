import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { formatHoursCompact } from '~/utils/formatters';

import type { Dataset, Row } from '../../engine/types';
import { formatLabel, formatMoney, formatPercent, formatRange } from '../format';
import { ProgressBar } from './ProgressBar';
import { rowHasIcon, RowIcon } from './RowIcon';

const VALUE_KEYS = ['value', 'per_month', 'amount', 'spent', 'balance', 'net_worth', 'expense'];

/**
 * Ranked horizontal bars: a breakdown (each group's total and share), a
 * comparison (both periods side by side, the change on the right, more
 * spent in the warning colour and less in green) or any list with an amount.
 * Tapping a row shows what is behind it: its entries and hours of work, or
 * both periods' amounts.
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
  const { settings } = useApp();
  const [open, setOpen] = useState<number | null>(null);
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
  const max = Math.max(
    1,
    ...rows.flatMap((row) =>
      comparison
        ? [Math.abs(Number(row.period) || 0), Math.abs(Number(row.baseline) || 0)]
        : [Math.abs(Number(row[valueKey]))],
    ),
  );
  const income = dataset.meta.type === 'income';
  // Rows line up: one without an icon ("Other") keeps the icon's room.
  const anyIcon = rows.some(rowHasIcon);
  const baselineColor = withColorAlpha(colors.textMuted, 0.4);
  let periodLabel = comparison ? formatRange(dataset.meta.period_from, dataset.meta.period_to) : '';
  let baselineLabel = comparison
    ? formatRange(dataset.meta.baseline_from, dataset.meta.baseline_to)
    : '';
  // The same days a year apart ("1 Dec – 8 Dec" twice) are told apart by their years.
  if (periodLabel && periodLabel === baselineLabel) {
    periodLabel = formatRange(dataset.meta.period_from, dataset.meta.period_to, true);
    baselineLabel = formatRange(dataset.meta.baseline_from, dataset.meta.baseline_to, true);
  }
  const hourSettings = {
    workdayDisplayEnabled: settings.workdayDisplayEnabled,
    workingHoursPerDay: settings.workingHoursPerDay,
  };

  const detail = (row: Row): string => {
    if (comparison) {
      return `${periodLabel} ${formatMoney(Number(row.period) || 0, symbol)} · ${baselineLabel} ${formatMoney(Number(row.baseline) || 0, symbol)}`;
    }
    const parts: string[] = [];
    if (typeof row.count === 'number') {
      parts.push(I18n.t('assistant.chart.entries', { count: row.count }));
    }
    if (typeof row.hours === 'number' && row.hours > 0) {
      parts.push(formatHoursCompact(row.hours, hourSettings));
    }
    return parts.join(' · ');
  };

  return (
    <View className="gap-1">
      {comparison && periodLabel && baselineLabel ? (
        <View className="mb-1.5 flex-row flex-wrap gap-x-3 gap-y-1">
          {[
            { label: periodLabel, color: colors.primary },
            { label: baselineLabel, color: baselineColor },
          ].map((item) => (
            <View key={item.label} className="flex-row items-center gap-1.5">
              <View className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
              <Text variant="caption" tone="muted">
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      {rows.map((row, index) => {
        const value = Number(row[valueKey]);
        // For spending, more is the warning colour; for income, more is good.
        const good = comparison ? (income ? value > 0 : value < 0) : false;
        const diffColor = value === 0 ? colors.textMuted : good ? colors.success : colors.error;
        const share = typeof row.share === 'number' ? row.share : null;
        const change = comparison && typeof row.change === 'number' ? row.change : null;
        const isOpen = open === index;
        const info = isOpen ? detail(row) : '';
        return (
          <Pressable
            key={`${String(row._key ?? row[labelKey])}-${index}`}
            accessibilityRole="button"
            accessibilityState={{ expanded: isOpen }}
            onPress={() => {
              void triggerHaptic('selection');
              setOpen(isOpen ? null : index);
            }}
            className="-mx-2 flex-row items-center gap-2.5 rounded-xl px-2 py-1.5 active:opacity-70"
            style={{
              backgroundColor: isOpen ? withColorAlpha(colors.primary, 0.07) : undefined,
            }}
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
                  style={{ color: comparison ? diffColor : colors.text }}
                >
                  {formatMoney(value, symbol, { signed: comparison })}
                </Text>
                {share !== null || change !== null ? (
                  <Text variant="caption" tone="muted" style={{ minWidth: 34, textAlign: 'right' }}>
                    {share !== null
                      ? formatPercent(share)
                      : formatPercent(change ?? 0, { signed: true })}
                  </Text>
                ) : null}
              </View>
              {comparison ? (
                <View className="gap-[3px]">
                  <ProgressBar
                    value={Math.max(0.02, Math.abs(Number(row.period) || 0) / max)}
                    color={colors.primary}
                    thin
                    track={false}
                  />
                  <ProgressBar
                    value={Math.max(0.02, Math.abs(Number(row.baseline) || 0) / max)}
                    color={baselineColor}
                    thin
                    track={false}
                  />
                </View>
              ) : (
                <ProgressBar value={Math.max(0.03, Math.abs(value) / max)} color={colors.primary} />
              )}
              {info ? (
                <Text {...REPLAY_PRIVATE} variant="caption" tone="muted" style={{ fontSize: 11.5 }}>
                  {info}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
