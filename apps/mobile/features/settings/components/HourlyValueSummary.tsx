import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { formatHours, WAGE_SUFFIX_KEY } from '~/features/settings/lib/wageMonths';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { MonthlyWageSettings } from '~/types';
import { cn } from '~/utils';
import { computeHourlyRates, formatCurrency } from '~/utils/formatters';

const WEEKS_PER_MONTH = 4.33;
const WEEKS_PER_YEAR = 52;

interface HourlyValueSummaryProps {
  /** The wage the app converts today's amounts with. */
  wage: MonthlyWageSettings;
  currencySymbol: string;
  onEdit: (wage: MonthlyWageSettings) => void;
}

/**
 * What an hour is worth now, the same income a week, month and year, and the
 * pay and hours it comes from. Complete with a single saved month.
 */
export function HourlyValueSummary({ wage, currencySymbol, onEdit }: HourlyValueSummaryProps) {
  const { weeklyIncome, commuteHoursPerWeek } = computeHourlyRates(wage);
  const periods = [
    { label: I18n.t('settings.hourly_period_weekly'), income: weeklyIncome },
    { label: I18n.t('settings.hourly_period_monthly'), income: weeklyIncome * WEEKS_PER_MONTH },
    { label: I18n.t('settings.hourly_period_yearly'), income: weeklyIncome * WEEKS_PER_YEAR },
  ];
  const details = [
    {
      label: I18n.t('wage.pay_label'),
      value: formatCurrency(wage.wageAmount, currencySymbol),
      suffix: I18n.t(WAGE_SUFFIX_KEY[wage.wageType]),
    },
    { label: I18n.t('wage.hours_label'), value: formatHours(wage.hoursWorkedPerWeek) },
    {
      label: I18n.t('wage.extra_title'),
      value: formatHours(commuteHoursPerWeek),
      suffix: I18n.t('settings.hourly_suffix_weekly'),
    },
  ];

  return (
    <View className="gap-4">
      <View className="rounded-3xl border border-border/40 bg-card px-4 py-4">
        <Text variant="caption" tone="muted">
          {I18n.t('wage.rate_label')}
        </Text>
        <Text
          variant="display"
          tone="primary"
          numberOfLines={1}
          adjustsFontSizeToFit
          className="mt-1"
        >
          {formatCurrency(wage.trueHourlyRate, currencySymbol)}
          <Text variant="friendly" tone="muted">
            {I18n.t('settings.hourly_suffix_hourly')}
          </Text>
        </Text>
        <View className="mt-4 flex-row gap-3 border-t border-border/40 pt-3">
          {periods.map(({ label, income }) => (
            <View
              key={label}
              accessible
              accessibilityLabel={`${label} ${formatCurrency(income, currencySymbol)}`}
              className="flex-1"
            >
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {label}
              </Text>
              <Text variant="bodyStrong" numberOfLines={1} adjustsFontSizeToFit>
                {formatCurrency(income, currencySymbol)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View className="overflow-hidden rounded-3xl border border-border/40 bg-card">
        {details.map((detail, index) => (
          <DetailRow
            key={detail.label}
            {...detail}
            first={index === 0}
            onPress={() => onEdit(wage)}
          />
        ))}
      </View>
    </View>
  );
}

function DetailRow({
  label,
  value,
  suffix,
  first,
  onPress,
}: {
  label: string;
  value: string;
  suffix?: string;
  first: boolean;
  onPress: () => void;
}) {
  const { textMuted } = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value}${suffix ?? ''}`}
      className="px-4 active:bg-secondary/50"
    >
      <View
        className={cn(
          'min-h-[52px] flex-row items-center gap-2 py-3',
          !first && 'border-t border-border/40',
        )}
      >
        <Text className="flex-1">{label}</Text>
        <Text variant="bodyStrong">
          {value}
          {suffix ? (
            <Text variant="caption" tone="muted">
              {suffix}
            </Text>
          ) : null}
        </Text>
        <ChevronRight size={18} color={textMuted} />
      </View>
    </Pressable>
  );
}
