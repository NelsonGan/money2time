import React from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { ClayIcon, type ClayIconName } from '~/components/ui/ClayIcon';
import { RollingNumber } from '~/components/ui/RollingNumber';
import { Text } from '~/components/ui/text';

const FIGURE_SIZE = 46;

/** A longer figure is set smaller, so a pill holds it on half a phone's width. */
function pillFigureSize(value: string): number {
  if (value.length > 14) return 12;
  return value.length > 11 ? 13.5 : 15;
}

export interface HeadlineStat {
  icon: ClayIconName;
  value: string;
  label: string;
}

function StatPill({ icon, value, label }: HeadlineStat) {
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
 * The one amount a page is about, over the thing it draws (a calendar, a pile
 * of cards). The figure rolls and the line under it fades when they change;
 * the pills hold what stays put.
 */
export function FigureHeadline({
  amount,
  caption,
  stats,
  width,
}: {
  /** Already formatted: "RM1,204.50" or "12h 30m". */
  amount: string;
  caption: string;
  stats: readonly HeadlineStat[];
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
        {stats.map((stat) => (
          <StatPill key={stat.label} {...stat} />
        ))}
      </View>
    </View>
  );
}
