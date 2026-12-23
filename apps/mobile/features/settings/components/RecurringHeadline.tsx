import React from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Text } from '~/components/ui';
import { ClayIcon, type ClayIconName } from '~/components/ui/ClayIcon';
import { RollingNumber } from '~/components/ui/RollingNumber';
import { I18n } from '~/lib/i18n';

const FIGURE_SIZE = 46;

/** A longer figure is set smaller, so a pill holds it on half a phone's width. */
function pillFigureSize(value: string): number {
  if (value.length > 14) return 12;
  return value.length > 11 ? 13.5 : 15;
}

function StatPill({ icon, value, label }: { icon: ClayIconName; value: string; label: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}, ${value}`}
      className="flex-1 flex-row items-center gap-2 rounded-2xl bg-card py-2 pl-2.5 pr-3 shadow-soft"
    >
      <ClayIcon name={icon} size={30} />
      <View className="flex-1">
        <Text
          variant="mono"
          numberOfLines={1}
          className="leading-[19px]"
          style={{ fontSize: pillFigureSize(value) }}
        >
          {value}
        </Text>
        <Text numberOfLines={1} className="text-[11px] leading-[15px] text-muted-foreground">
          {label}
        </Text>
      </View>
    </View>
  );
}

/**
 * What the shown month still costs (or did), over the calendar. The figure
 * rolls and the line under it changes as the pages turn; the pills, the
 * monthly average and what is left to pay this year, stay put.
 */
export const RecurringHeadline = React.memo(function RecurringHeadlineImpl({
  amount,
  caption,
  monthlyAverage,
  leftThisYear,
  width,
}: {
  amount: string;
  caption: string;
  monthlyAverage: string;
  leftThisYear: string;
  width: number;
}) {
  return (
    <View className="items-center">
      <RollingNumber value={amount} fontSize={FIGURE_SIZE} maxWidth={width} />
      <Animated.View key={caption} entering={FadeIn.duration(320)} exiting={FadeOut.duration(140)}>
        <Text numberOfLines={1} className="text-[15px] leading-[21px] text-muted-foreground">
          {caption}
        </Text>
      </Animated.View>
      <View className="mt-3 flex-row gap-2.5" style={{ width }}>
        <StatPill
          icon="settings/recurring"
          value={monthlyAverage}
          label={I18n.t('recurring.monthly_average')}
        />
        <StatPill
          icon="insights/calendar-clock"
          value={leftThisYear}
          label={I18n.t('recurring.left_this_year')}
        />
      </View>
    </View>
  );
});
