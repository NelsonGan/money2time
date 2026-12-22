import React from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { AllocationBar } from '~/features/investments/components/AllocationBar';
import { EarnedRows } from '~/features/investments/components/EarnedRows';
import { GainPill } from '~/features/investments/components/GainPill';
import { PricesRow } from '~/features/investments/components/PricesRow';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import type { InvestmentOverview } from '~/features/investments/lib/investmentOverview';
import { I18n } from '~/lib/i18n';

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
  const investmentMoney = useInvestmentMoney();
  const { currency, balance, gain, gainRatio, slices } = overview;
  const money = (amount: number, showSign = false) =>
    hideBalances ? MASKED : investmentMoney.money(amount, currency, showSign);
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
          {/* Hidden balances hide whether they are up or down, too. */}
          {hideBalances || (gain === 0 && gainRatio === null) ? null : (
            <View className="mt-2.5">
              <GainPill amount={money(gain, true)} ratio={gainRatio} />
            </View>
          )}
          {slices.length > 0 ? (
            <View className="mt-5">
              <AllocationBar slices={slices} />
            </View>
          ) : null}
        </View>
        <PricesRow overview={overview} onUpdatePrices={onUpdatePrices} />
      </View>

      <EarnedRows
        income={overview.income}
        realisedGain={overview.realisedGain}
        money={(amount) => money(amount, true)}
        hidden={hideBalances}
      />
    </>
  );
}
