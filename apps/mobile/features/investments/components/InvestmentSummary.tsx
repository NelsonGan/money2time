import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { AllocationBar } from '~/features/investments/components/AllocationBar';
import { PricesRow } from '~/features/investments/components/PricesRow';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import { formatGain } from '~/features/investments/lib/investmentFormat';
import type { InvestmentOverview } from '~/features/investments/lib/investmentOverview';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

const MASKED = '••••';

/** What investments come to: one portfolio's, or everything on the Investments tab. */
export function InvestmentSummary({
  overview,
  hideBalances = false,
  onUpdatePrices,
  onOpenInsights,
}: {
  overview: InvestmentOverview;
  hideBalances?: boolean;
  onUpdatePrices: () => void;
  onOpenInsights: () => void;
}) {
  const investmentMoney = useInvestmentMoney();
  const themeColors = useThemeColors();
  const opens = overview.hasHistory;
  const { currency, balance, invested, gain, gainRatio, slices } = overview;
  const money = (amount: number, showSign = false) =>
    hideBalances ? MASKED : investmentMoney.money(amount, currency, showSign);
  return (
    <View className="overflow-hidden rounded-[24px] border border-border/40 bg-card">
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          onOpenInsights();
        }}
        // With nothing ever bought there is nothing to look into.
        disabled={!opens}
        accessibilityRole={opens ? 'button' : undefined}
        accessibilityHint={opens ? String(I18n.t('nav.tab_insights')) : undefined}
        className="p-5 active:bg-secondary/30"
      >
        <View className="flex-row items-center justify-between">
          <Text variant="label" tone="muted">
            {I18n.t('investments.total_value')}
          </Text>
          {opens ? <ChevronRight size={18} color={themeColors.textMuted} /> : null}
        </View>
        <Text variant="title" className="mt-1" adjustsFontSizeToFit numberOfLines={1}>
          {money(balance)}
        </Text>
        {/* Hidden balances hide whether they are up or down, too. */}
        {hideBalances || (gain === 0 && gainRatio === null) ? null : (
          <View className="mt-4 flex-row border-t border-border/40 pt-4">
            <Figure label={String(I18n.t('investments.invested'))} value={money(invested)} />
            <View className="mx-4 w-px bg-border/40" />
            <Figure
              label={String(I18n.t('investments.gain'))}
              value={formatGain(money(gain, true), gainRatio)}
              tone={gain > 0 ? 'text-success' : gain < 0 ? 'text-destructive' : undefined}
              // It has the percent to fit too.
              className="flex-[1.35]"
            />
          </View>
        )}
        {slices.length > 0 ? (
          <View className="mt-5">
            <AllocationBar slices={slices} />
          </View>
        ) : null}
      </Pressable>
      <PricesRow overview={overview} onUpdatePrices={onUpdatePrices} />
    </View>
  );
}

/** One of the two figures the total is made of; a long one shrinks to its half. */
function Figure({
  label,
  value,
  tone,
  className,
}: {
  label: string;
  value: string;
  tone?: string;
  className?: string;
}) {
  return (
    <View className={cn('min-w-0 flex-1', className)}>
      <Text variant="caption" tone="muted" numberOfLines={1}>
        {label}
      </Text>
      <Text
        variant="bodyStrong"
        className={cn('mt-0.5', tone)}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}
