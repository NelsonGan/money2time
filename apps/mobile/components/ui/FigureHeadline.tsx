import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { ClayIcon, type ClayIconName } from '~/components/ui/ClayIcon';
import { RollingNumber } from '~/components/ui/RollingNumber';
import { Text } from '~/components/ui/text';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';

const FIGURE_SIZE = 46;
const PILL_CLASS =
  'flex-1 flex-row items-center gap-2 rounded-2xl bg-card py-2 pl-2.5 pr-3 shadow-soft';

/** `gap-2.5`: a rem is 14 here. */
const PILL_GAP = 8.75;
const PILL_LABEL_SIZE = 11;
/** What a button pill spends beside its text: the icon, the arrow and the space round them. */
const PILL_CHROME = 75;
/** Rough width of a character of its figure and of its label, in ems. */
const FIGURE_EM = 0.6;
const LABEL_EM = Platform.select({ ios: 0.55, default: 0.61 });

/** A longer figure is set smaller, so a pill holds it on half a phone's width. */
function pillFigureSize(value: string): number {
  if (value.length > 14) return 12;
  return value.length > 11 ? 13.5 : 15;
}

/** The size, up to `largest`, that keeps `text` on one line `room` wide. */
function fittingSize(text: string, room: number, largest: number, characterEm: number): number {
  let ems = 0;
  // A character of a wide script fills its square.
  for (const character of text) ems += character > '\u2fff' ? 1 : characterEm;
  return Math.min(largest, room / Math.max(ems, 1));
}

export interface HeadlineStat {
  icon: ClayIconName;
  value: string;
  label: string;
  /** Read out instead of the label and value, where those are shortened to fit. */
  accessibilityLabel?: string;
  /** Makes it a button, with an arrow at its end. */
  onPress?: () => void;
}

function StatPill({
  icon,
  value,
  label,
  accessibilityLabel,
  onPress,
  width,
}: HeadlineStat & { width: number }) {
  const { textMuted } = useThemeColors();
  const spoken = accessibilityLabel ?? `${label}, ${value}`;
  const room = width - PILL_CHROME;
  const figureSize = pillFigureSize(value);
  const content = (
    <>
      <ClayIcon name={icon} size={30} />
      <View className="flex-1">
        <Text
          variant="mono"
          numberOfLines={1}
          className="leading-[19px]"
          style={{
            fontSize: onPress ? fittingSize(value, room, figureSize, FIGURE_EM) : figureSize,
          }}
        >
          {value}
        </Text>
        <Text
          numberOfLines={1}
          className="leading-[15px] text-muted-foreground"
          style={{
            fontSize: onPress
              ? fittingSize(label, room, PILL_LABEL_SIZE, LABEL_EM)
              : PILL_LABEL_SIZE,
          }}
        >
          {label}
        </Text>
      </View>
      {onPress ? <ChevronRight size={15} color={textMuted} style={{ marginRight: -4 }} /> : null}
    </>
  );
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={spoken} className={PILL_CLASS}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={spoken}
      className={`${PILL_CLASS} active:opacity-70`}
    >
      {content}
    </Pressable>
  );
}

/** Pills side by side over `width`: what stays put on a page while its figure changes. */
export function StatPills({ stats, width }: { stats: readonly HeadlineStat[]; width: number }) {
  return (
    <View className="flex-row gap-2.5" style={{ width }}>
      {stats.map((stat) => (
        <StatPill
          key={stat.label}
          {...stat}
          width={(width - PILL_GAP * (stats.length - 1)) / stats.length}
        />
      ))}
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
      <View className="mt-3">
        <StatPills stats={stats} width={width} />
      </View>
    </View>
  );
}
