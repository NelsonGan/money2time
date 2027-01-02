import { ChevronRight, Gift } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Mascot } from '~/components/feedback/Mascot';
import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { cn } from '~/utils';
import { formatMonthDayLong } from '~/utils/formatters';

import {
  type LifetimeSale,
  lifetimeSaleLastDay,
  resolveLifetimeSaleTitle,
} from '../lib/lifetimeSale';

/** In Lifetime's place: its regular price would contradict the sale. */
export function LifetimeSaleRow({
  sale,
  onPress,
  disabled = false,
}: {
  sale: LifetimeSale;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={cn(
        'flex-row items-center gap-3 rounded-[20px] border border-border/50 bg-card px-4 py-4 active:opacity-90',
        disabled && 'opacity-60',
      )}
    >
      {/* Lines up with the paywall plans' radio buttons and chicks. */}
      <View className="w-6 items-center">
        <Gift size={20} color={colors.primary} />
      </View>
      <Mascot size={40} name="premium-lifetime" />
      <View className="flex-1 gap-1">
        <Text className="text-base font-extrabold text-foreground">
          {I18n.t('pro.lifetime')} ·{' '}
          {resolveLifetimeSaleTitle(sale, I18n.locale, I18n.t('pro.lifetime_sale_title'))}
        </Text>
        <Text className="text-xs font-medium text-muted-foreground">
          {I18n.t('pro.lifetime_sale_ends', {
            date: formatMonthDayLong(lifetimeSaleLastDay(sale)),
          })}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </Pressable>
  );
}
