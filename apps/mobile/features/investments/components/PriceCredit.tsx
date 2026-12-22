import React from 'react';
import { Linking, Pressable } from 'react-native';

import { Text } from '~/components/ui';
import { marketProvider } from '~/services/marketPrices';

/** Who the prices come from, in the words their terms ask for, so in no other language. */
export function PriceCredit({ provider }: { provider: string }) {
  const credit = marketProvider(provider);
  if (!credit) return null;
  return (
    <Pressable
      onPress={() => void Linking.openURL(credit.url)}
      hitSlop={8}
      accessibilityRole="link"
      className="self-center active:opacity-70"
    >
      <Text variant="caption" tone="muted">
        {`Powered by ${credit.name}`}
      </Text>
    </Pressable>
  );
}
