import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { AllocationBar } from '~/features/investments/components/AllocationBar';
import { GainPill } from '~/features/investments/components/GainPill';
import { PricesRow } from '~/features/investments/components/PricesRow';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import type { InvestmentOverview } from '~/features/investments/lib/investmentOverview';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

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
  const opens = overview.slices.some(({ kind }) => kind !== 'cash');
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
        // With nothing bought yet there is nothing to look into.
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
          <View className="mt-2.5 flex-row flex-wrap items-center gap-x-3 gap-y-1.5">
            <GainPill amount={money(gain, true)} ratio={gainRatio} />
            <Text variant="caption" tone="muted">
              {I18n.t('investments.invested')} {money(invested)}
            </Text>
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
