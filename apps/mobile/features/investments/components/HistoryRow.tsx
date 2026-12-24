import { type LucideIcon, Triangle } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { type EntryTone, TONE_CIRCLES, toneColor } from '~/features/investments/lib/entryTone';
import { formatGainRatio } from '~/features/investments/lib/investmentFormat';
import { useThemeColors } from '~/hooks/useThemeColors';
import { cn } from '~/utils';

/** How far something went up or down, as a tinted chip with an arrow. */
function ChangeChip({ ratio }: { ratio: number }) {
  const themeColors = useThemeColors();
  const up = ratio > 0;
  const color = up ? themeColors.success : themeColors.error;
  return (
    <View
      className={cn(
        'flex-row items-center gap-1 rounded-full px-2 py-0.5',
        up ? 'bg-success/15' : 'bg-destructive/10',
      )}
    >
      {/* Turned by the view around it: a transform on the drawing itself hides it. */}
      <View style={{ transform: [{ rotate: up ? '0deg' : '180deg' }] }}>
        <Triangle size={8} color={color} fill={color} />
      </View>
      <Text variant="caption" className={up ? 'text-success' : 'text-destructive'}>
        {formatGainRatio(ratio).replace(/^[+-]/, '')}
      </Text>
    </View>
  );
}

/** One line of a holding's history: what happened, for how much, and what it gained. */
export function HistoryRow({
  icon: Icon,
  tone,
  title,
  date,
  amount,
  gain,
  ratio = null,
  first,
  onPress,
}: {
  icon: LucideIcon;
  tone: EntryTone;
  title: string;
  date: string;
  amount?: string;
  /** The gain or loss it made, signed; `up` says which. */
  gain?: { amount: string; up: boolean };
  /** That gain, or a price's change since the one before it, as a share. */
  ratio?: number | null;
  first: boolean;
  /** Left out for a line that only tells. */
  onPress?: () => void;
}) {
  const themeColors = useThemeColors();
  // Under a tenth of a percent there is no change to show.
  const chip = ratio !== null && Math.abs(ratio) >= 0.0005 ? ratio : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      className={cn(
        'flex-row items-center gap-3 px-4 py-3.5 active:bg-secondary/40',
        !first && 'border-t border-border/30',
      )}
    >
      <View
        className={cn('h-10 w-10 items-center justify-center rounded-full', TONE_CIRCLES[tone])}
      >
        <Icon size={18} strokeWidth={2.3} color={toneColor(tone, themeColors)} />
      </View>
      <View className="min-w-0 flex-1">
        <Text variant="bodyStrong" className="text-[15px]" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="caption" tone="muted" className="mt-0.5" numberOfLines={1}>
          {date}
        </Text>
      </View>
      <View className="items-end gap-1">
        {amount ? (
          <Text variant="mono" className={cn('text-[15px]', tone === 'paid' && 'text-success')}>
            {amount}
          </Text>
        ) : null}
        {gain || chip !== null ? (
          <View className="flex-row items-center gap-1.5">
            {gain ? (
              <Text
                variant={amount ? 'caption' : 'mono'}
                className={cn(
                  !amount && 'text-[15px]',
                  gain.up ? 'text-success' : 'text-destructive',
                )}
              >
                {gain.amount}
              </Text>
            ) : null}
            {chip !== null ? <ChangeChip ratio={chip} /> : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
