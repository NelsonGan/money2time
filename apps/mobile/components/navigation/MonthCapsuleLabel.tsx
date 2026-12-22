import React from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { cn } from '~/utils';

/**
 * The month named in a month capsule. On a month cycle off the calendar the
 * days it covers sit under the name, in line heights tight enough to fit the
 * fixed height of Home's header.
 */
export function MonthCapsuleLabel({
  label,
  rangeLabel,
}: {
  label: string;
  rangeLabel?: string | null;
}) {
  return (
    <View className="items-center">
      <Text
        variant="bodyStrong"
        className={cn('text-foreground tracking-tight', rangeLabel ? 'leading-[20px]' : undefined)}
      >
        {label}
      </Text>
      {rangeLabel ? (
        <Text variant="caption" tone="muted" className="text-[12px] leading-[15px]">
          {rangeLabel}
        </Text>
      ) : null}
    </View>
  );
}
