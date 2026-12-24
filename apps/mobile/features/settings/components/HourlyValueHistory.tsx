import { Trash2 } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import {
  formatHours,
  formatMonthLabel,
  rateChangePercent,
  WAGE_SUFFIX_KEY,
} from '~/features/settings/lib/wageMonths';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { MonthlyWageSettings } from '~/types';
import { cn } from '~/utils';
import { formatCurrency } from '~/utils/formatters';

interface HourlyValueHistoryProps {
  /** Newest first, one per month. */
  wages: MonthlyWageSettings[];
  currencySymbol: string;
  locale: string;
  onEdit: (wage: MonthlyWageSettings) => void;
  onDelete: (wage: MonthlyWageSettings) => void;
}

/** Every saved month in one list: its pay, its hourly value and the change from the month before. */
export function HourlyValueHistory({
  wages,
  currencySymbol,
  locale,
  onEdit,
  onDelete,
}: HourlyValueHistoryProps) {
  return (
    <View className="mt-6">
      <Text variant="label" tone="muted" className="mb-2 ml-1">
        {I18n.t('settings.hourly_history')}
      </Text>
      <View className="overflow-hidden rounded-3xl border border-border/40 bg-card">
        {wages.map((wage, index) => (
          <HistoryRow
            key={wage.id}
            wage={wage}
            change={rateChangePercent(wage.trueHourlyRate, wages[index + 1]?.trueHourlyRate)}
            first={index === 0}
            currencySymbol={currencySymbol}
            locale={locale}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </View>
    </View>
  );
}

function HistoryRow({
  wage,
  change,
  first,
  currencySymbol,
  locale,
  onEdit,
  onDelete,
}: Omit<HourlyValueHistoryProps, 'wages'> & {
  wage: MonthlyWageSettings;
  change: number | null;
  first: boolean;
}) {
  const { textMuted } = useThemeColors();
  const month = formatMonthLabel(wage.month, locale);
  const rate = formatCurrency(wage.trueHourlyRate, currencySymbol);
  const perHour = I18n.t('settings.hourly_suffix_hourly');
  const pay = `${formatCurrency(wage.wageAmount, currencySymbol)}${I18n.t(WAGE_SUFFIX_KEY[wage.wageType])}`;
  const hours = formatHours(wage.hoursWorkedPerWeek);
  const changeLabel = change === null ? null : `${change > 0 ? '+' : '−'}${Math.abs(change)}%`;

  return (
    <View className="pl-4 pr-2">
      <View className={cn('flex-row items-center', !first && 'border-t border-border/40')}>
        <Pressable
          onPress={() => onEdit(wage)}
          accessibilityRole="button"
          accessibilityLabel={[month, `${rate}${perHour}`, changeLabel, pay, hours]
            .filter(Boolean)
            .join(', ')}
          className="flex-1 flex-row items-center gap-3 py-3 active:opacity-60"
        >
          <View className="flex-1">
            <Text variant="bodyStrong" numberOfLines={1}>
              {month}
            </Text>
            <Text variant="caption" tone="muted">
              {`${pay} · ${hours}`}
            </Text>
          </View>
          <View className="items-end">
            <Text variant="bodyStrong">
              {rate}
              <Text variant="caption" tone="muted">
                {perHour}
              </Text>
            </Text>
            {change !== null ? (
              <Text variant="caption" tone={change > 0 ? 'success' : 'error'}>
                {changeLabel}
              </Text>
            ) : null}
          </View>
        </Pressable>
        <Pressable
          onPress={() => onDelete(wage)}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`${I18n.t('common.delete')}, ${month}`}
          className="ml-1 h-10 w-10 items-center justify-center rounded-full active:bg-secondary/60"
        >
          <Trash2 size={16} color={textMuted} />
        </Pressable>
      </View>
    </View>
  );
}
