import React from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import type { PayoutBar } from '~/features/investments/lib/investmentInsights';

const HEIGHT = 96;

/** Money paid out, a bar a month or a year, each with its amount above it. */
export function PayoutBars({
  bars,
  label,
  amount,
}: {
  bars: readonly PayoutBar[];
  label: (key: string) => string;
  /** The amount, short. */
  amount: (value: number) => string;
}) {
  const most = Math.max(...bars.map((bar) => bar.amount), 1e-9);
  return (
    <View className="flex-row items-end gap-1.5">
      {bars.map((bar) => (
        <View key={bar.key} className="flex-1 items-center">
          <Text
            variant="caption"
            className="mb-1 text-[11px]"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          >
            {bar.amount > 0 ? amount(bar.amount) : ''}
          </Text>
          <View className="w-full justify-end" style={{ height: HEIGHT }}>
            <View
              className="w-full rounded-t-[6px]"
              style={{
                height: Math.max(2, (bar.amount / most) * HEIGHT),
                backgroundColor: bar.amount > 0 ? '#E3BE6E' : 'rgba(127, 127, 127, 0.18)',
              }}
            />
          </View>
          <Text variant="caption" tone="muted" className="mt-1.5 text-[11px]" numberOfLines={1}>
            {label(bar.key)}
          </Text>
        </View>
      ))}
    </View>
  );
}
