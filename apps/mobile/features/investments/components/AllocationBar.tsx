import React from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { ALLOCATION_COLORS } from '~/features/investments/lib/investmentFormat';
import type { AllocationSlice } from '~/features/investments/lib/investmentMath';
import { I18n } from '~/lib/i18n';

function sliceLabel(slice: AllocationSlice): string {
  return String(
    I18n.t(slice.kind === 'cash' ? 'investments.cash' : `investments.kind.${slice.kind}`),
  );
}

/** How an account splits across what it owns; the legend is optional, for tight places. */
export function AllocationBar({
  slices,
  legend = true,
}: {
  slices: readonly AllocationSlice[];
  legend?: boolean;
}) {
  if (slices.length === 0) return null;
  return (
    <View>
      <View className="h-3 flex-row gap-0.5 overflow-hidden rounded-full">
        {slices.map((slice) => (
          <View
            key={slice.kind}
            // A sliver still shows: below 1% it would round away to nothing.
            style={{
              flexGrow: Math.max(slice.ratio, 0.01),
              backgroundColor: ALLOCATION_COLORS[slice.kind],
            }}
          />
        ))}
      </View>
      {legend ? (
        <View className="mt-2.5 flex-row flex-wrap gap-x-3.5 gap-y-1.5">
          {slices.map((slice) => (
            <View key={slice.kind} className="flex-row items-center gap-1.5">
              <View
                className="h-2.5 w-2.5 rounded-[4px]"
                style={{ backgroundColor: ALLOCATION_COLORS[slice.kind] }}
              />
              <Text variant="caption" tone="muted" className="text-[12px]">
                {sliceLabel(slice)} {slice.ratio < 0.01 ? '<1' : Math.round(slice.ratio * 100)}%
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
