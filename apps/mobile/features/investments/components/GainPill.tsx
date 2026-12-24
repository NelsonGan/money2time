import React from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { formatGain, formatGainRatio } from '~/features/investments/lib/investmentFormat';
import { cn } from '~/utils';

/** A gain or loss as money and percent, green or red; plain when there is none. */
export function GainPill({
  amount,
  ratio,
}:
  | { amount: string; ratio: number | null }
  // The percent alone, where the money is told elsewhere.
  | { amount?: undefined; ratio: number }) {
  const tone = !ratio ? 'flat' : ratio > 0 ? 'up' : 'down';
  return (
    <View
      className={cn(
        'self-start rounded-full px-3 py-1',
        tone === 'up' && 'bg-success/15',
        tone === 'down' && 'bg-destructive/10',
        tone === 'flat' && 'bg-secondary/60',
      )}
    >
      <Text
        variant="bodyStrong"
        className={cn(
          'text-[14px]',
          tone === 'up' && 'text-success',
          tone === 'down' && 'text-destructive',
          tone === 'flat' && 'text-muted-foreground',
        )}
      >
        {amount === undefined ? formatGainRatio(ratio) : formatGain(amount, ratio)}
      </Text>
    </View>
  );
}
