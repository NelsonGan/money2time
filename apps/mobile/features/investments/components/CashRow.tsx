import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { CategoryEmoji, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/** The money in an investment account that is not invested; opens what moved it. */
export function CashRow({
  amount,
  negative = false,
  onPress,
}: {
  amount: string;
  negative?: boolean;
  onPress: () => void;
}) {
  const themeColors = useThemeColors();
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      accessibilityRole="button"
      className="mt-4 flex-row items-center gap-3 rounded-[20px] border border-border/40 bg-card px-4 py-3.5 active:opacity-80"
    >
      <View className="h-10 w-10 items-center justify-center">
        <CategoryEmoji icon="cash" size={32} />
      </View>
      <Text variant="bodyStrong" className="flex-1">
        {I18n.t('investments.cash')}
      </Text>
      <Text variant="mono" className={negative ? 'text-destructive' : undefined}>
        {amount}
      </Text>
      <ChevronRight size={16} color={themeColors.textMuted} />
    </Pressable>
  );
}
