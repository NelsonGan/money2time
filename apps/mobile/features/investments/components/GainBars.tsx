import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import type { HoldingResult } from '~/features/investments/lib/investmentInsights';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

export interface GainBar extends HoldingResult {
  madeText: string;
}

/** What each investment gained or lost, best first: bars to either side of a line in the middle. */
export function GainBars({
  bars,
  onPress,
}: {
  bars: readonly GainBar[];
  onPress: (holdingId: string) => void;
}) {
  const biggest = Math.max(...bars.map(({ made }) => Math.abs(made)), 1);
  return (
    <View>
      {bars.map(({ holding, made, madeText }) => (
        <Pressable
          key={holding.id}
          onPress={() => {
            void triggerHaptic('selection');
            onPress(holding.id);
          }}
          accessibilityRole="button"
          accessibilityLabel={`${holding.name}, ${madeText}`}
          className="flex-row items-center gap-2.5 py-1.5 active:opacity-70"
        >
          <InvestmentLogo logoId={holding.logoId} kind={holding.kind} size={30} />
          <Text variant="body" className="w-[76px] text-[14px]" numberOfLines={1}>
            {holding.name}
          </Text>
          <View className="h-7 flex-1 flex-row items-center">
            <View className="flex-1 items-end">
              {made < 0 ? (
                <View
                  className="h-3.5 rounded-l-[5px] bg-destructive/70"
                  style={{ width: `${(-made / biggest) * 100}%`, minWidth: 3 }}
                />
              ) : null}
            </View>
            <View className="h-7 w-px bg-border" />
            <View className="flex-1 items-start">
              {made > 0 ? (
                <View
                  className="h-3.5 rounded-r-[5px] bg-success/70"
                  style={{ width: `${(made / biggest) * 100}%`, minWidth: 3 }}
                />
              ) : null}
            </View>
          </View>
          <Text
            variant="mono"
            className={cn(
              // As wide in every row, so the line in the middle is straight.
              'w-[92px] text-right text-[13px]',
              made > 0 && 'text-success',
              made < 0 && 'text-destructive',
            )}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            {madeText}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
