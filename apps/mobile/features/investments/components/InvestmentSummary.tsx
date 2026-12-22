import { ChevronRight, RefreshCw } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { AllocationBar } from '~/features/investments/components/AllocationBar';
import { GainPill } from '~/features/investments/components/GainPill';
import type { InvestmentOverview } from '~/features/investments/lib/investmentOverview';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { formatAmount, formatRelativeDate } from '~/utils/formatters';

const MASKED = '••••';

/** What investments come to: one portfolio's, or everything on the Investments tab. */
export function InvestmentSummary({
  overview,
  hideBalances = false,
  onUpdatePrices,
}: {
  overview: InvestmentOverview;
  hideBalances?: boolean;
  onUpdatePrices: () => void;
}) {
  const { settings, currentMonthWage } = useApp();
  const themeColors = useThemeColors();
  const { currency, balance, gain, gainRatio, slices, hasPrices, oldestPriceDate } = overview;
  const money = (amount: number, showSign = false) =>
    hideBalances
      ? MASKED
      : formatAmount(amount, settings, {
          showSign,
          currencyCode: currency,
          trueHourlyRate: currentMonthWage?.trueHourlyRate ?? 0,
        });
  const earned = [
    { label: 'insights.filters.income', amount: overview.income },
    { label: 'investments.realised', amount: overview.realisedGain },
  ].filter(({ amount }) => amount !== 0);

  return (
    <>
      <View className="overflow-hidden rounded-[24px] border border-border/40 bg-card">
        <View className="p-5">
          <Text variant="label" tone="muted">
            {I18n.t('investments.total_value')}
          </Text>
          <Text variant="title" className="mt-1" adjustsFontSizeToFit numberOfLines={1}>
            {money(balance)}
          </Text>
          {slices.length > 0 ? (
            <>
              {/* Hidden balances hide whether they are up or down, too. */}
              {hideBalances || (gain === 0 && gainRatio === null) ? null : (
                <View className="mt-2.5">
                  <GainPill amount={money(gain, true)} ratio={gainRatio} />
                </View>
              )}
              <View className="mt-5">
                <AllocationBar slices={slices} />
              </View>
            </>
          ) : null}
        </View>
        {hasPrices ? (
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              onUpdatePrices();
            }}
            accessibilityRole="button"
            className="flex-row items-center gap-2.5 border-t border-border/30 px-5 py-3.5 active:bg-secondary/40"
          >
            <RefreshCw size={16} strokeWidth={2.4} color={themeColors.primary} />
            <Text variant="bodyStrong" tone="primary" className="flex-1" numberOfLines={1}>
              {I18n.t('investments.update_prices')}
            </Text>
            {oldestPriceDate ? (
              <Text variant="caption" tone="muted" className="shrink" numberOfLines={1}>
                {I18n.t('investments.oldest_price', {
                  date: formatRelativeDate(oldestPriceDate, settings.locale),
                })}
              </Text>
            ) : null}
            <ChevronRight size={16} color={themeColors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {earned.length > 0 ? (
        <View className="mt-4 flex-row rounded-[20px] border border-border/40 bg-card">
          {earned.map(({ label, amount }, index) => (
            <View
              key={label}
              className={`flex-1 px-4 py-3.5 ${index > 0 ? 'border-l border-border/30' : ''}`}
            >
              <Text variant="label" tone="muted" numberOfLines={1}>
                {I18n.t(label)}
              </Text>
              <Text variant="mono" className="mt-1.5" adjustsFontSizeToFit numberOfLines={1}>
                {money(amount, true)}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </>
  );
}
