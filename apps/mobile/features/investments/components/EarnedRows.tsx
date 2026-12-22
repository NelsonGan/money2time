import React from 'react';
import { View } from 'react-native';

import { CategoryEmoji, Text } from '~/components/ui';
import { paidOutName } from '~/features/investments/lib/payouts';
import { I18n } from '~/lib/i18n';
import type { InvestmentHolding } from '~/types';

/** What an investment paid out, and what was gained by selling it: shown only once there is any. */
export function EarnedRows({
  holding,
  income,
  realisedGain,
  money,
}: {
  holding: Pick<InvestmentHolding, 'kind' | 'unit' | 'assetId'>;
  income: number;
  realisedGain: number;
  /** An amount with its sign. */
  money: (amount: number) => string;
}) {
  const rows = [
    { label: `investments.payout.${paidOutName(holding)}`, icon: 'coins', amount: income },
    { label: 'investments.realised', icon: 'investment-chart', amount: realisedGain },
  ].filter(({ amount }) => amount !== 0);
  if (rows.length === 0) return null;
  return (
    <View className="mt-4 rounded-[20px] border border-border/40 bg-card px-4">
      {rows.map(({ label, icon, amount }, index) => (
        <View
          key={label}
          className={`flex-row items-center gap-3 py-2.5 ${index > 0 ? 'border-t border-border/30' : ''}`}
        >
          <View className="h-10 w-10 items-center justify-center">
            <CategoryEmoji icon={icon} size={32} />
          </View>
          <Text variant="bodyStrong" className="flex-1" numberOfLines={1}>
            {I18n.t(label)}
          </Text>
          <Text variant="mono" className={amount > 0 ? 'text-success' : 'text-destructive'}>
            {money(amount)}
          </Text>
        </View>
      ))}
    </View>
  );
}
