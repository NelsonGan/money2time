import React from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { formatGainRatio } from '~/features/investments/lib/investmentFormat';
import { cn } from '~/utils';

/** A gain or loss as money and percent, green or red; plain when there is none. */
export function GainPill({ amount, ratio }: { amount: string; ratio: number | null }) {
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
        {/* The amount carries the sign for both. */}
        {ratio == null ? amount : `${amount} · ${formatGainRatio(ratio).replace(/^[+-]/, '')}`}
      </Text>
    </View>
  );
}
