import { CalendarDays } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

interface TodayJumpFabProps {
  onPress: () => void;
}

/**
 * Floating "Today" pill on Home. The shell floats it in the bottom-left row,
 * right after the Assistant button (see AssistantFabSlot), so the two never
 * overlap and it slides over when the button is tucked away.
 */
export function TodayJumpFab({ onPress }: TodayJumpFabProps) {
  const themeColors = useThemeColors();

  const handlePress = useCallback(() => {
    void triggerHaptic('selection');
    onPress();
  }, [onPress]);

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={I18n.t('common.today')}
      className="flex-row items-center gap-1.5 rounded-full bg-card border border-border/40 px-3.5 py-2.5 active:opacity-85"
      style={styles.pill}
    >
      <CalendarDays size={15} color={themeColors.primary} />
      <Text variant="caption" style={{ color: themeColors.primary }}>
        {I18n.t('common.today')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
});
