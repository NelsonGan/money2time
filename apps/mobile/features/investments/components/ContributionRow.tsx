import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { CategoryEmoji, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/** The money an investment is given by itself: how much, and when next. Opens it to change. */
export function ContributionRow({
  amount,
  when,
  onPress,
}: {
  amount: string;
  when: string;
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
      className="mt-4 flex-row items-center gap-3 rounded-[20px] border border-border/40 bg-card px-4 py-3 active:opacity-80"
    >
      <View className="h-10 w-10 items-center justify-center">
        <CategoryEmoji icon="bill-calendar" size={32} />
      </View>
      <View className="flex-1">
        <Text variant="bodyStrong" numberOfLines={2}>
          {I18n.t('investments.next_contribution')}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {when}
        </Text>
      </View>
      <Text variant="mono" className="text-success">
        {amount}
      </Text>
      <ChevronRight size={16} color={themeColors.textMuted} />
    </Pressable>
  );
}
