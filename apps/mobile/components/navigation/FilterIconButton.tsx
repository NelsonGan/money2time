import React from 'react';
import { Pressable, View } from 'react-native';

import { ClayIcon, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

export function FilterIconButton({ onPress, count = 0 }: { onPress: () => void; count?: number }) {
  const visibleCount = Math.min(99, Math.max(0, Math.floor(count)));
  const themeColors = useThemeColors();

  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={I18n.t('insights.filters.title')}
      accessibilityValue={visibleCount > 0 ? { text: String(visibleCount) } : undefined}
      className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card active:scale-95"
    >
      {/* Flat: grey at rest like the search and bell buttons beside it, and the
          theme colour while a filter is on. */}
      <ClayIcon
        name="ui/filter-sliders"
        size={26}
        flatSize={16}
        flatColor={visibleCount > 0 ? themeColors.primary : themeColors.textMuted}
      />
      {visibleCount > 0 ? (
        <View className="absolute -right-1.5 -top-1.5 min-w-[20px] h-[20px] rounded-full bg-destructive px-1.5 items-center justify-center shadow-sm">
          <Text variant="label" className="text-white text-[10px]">
            {visibleCount}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
