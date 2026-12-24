import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { type EntryTone, TONE_CIRCLES, toneColor } from '~/features/investments/lib/entryTone';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

export interface CircleAction {
  key: string;
  label: string;
  icon: LucideIcon;
  /** Left out for the main one, which is filled in. */
  tone?: EntryTone;
  disabled?: boolean;
  onPress: () => void;
}

/** What can be recorded, as one row of round buttons with their names below. */
export function ActionCircles({ actions }: { actions: readonly CircleAction[] }) {
  const themeColors = useThemeColors();
  return (
    <View className="mt-5 flex-row">
      {actions.map(({ key, label, icon: Icon, tone, disabled = false, onPress }) => (
        <Pressable
          key={key}
          onPress={() => {
            void triggerHaptic('selection');
            onPress();
          }}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ disabled }}
          className={cn(
            'flex-1 items-center gap-2 px-1 active:opacity-70',
            disabled && 'opacity-40',
          )}
        >
          <View
            className={cn(
              'h-14 w-14 items-center justify-center rounded-full',
              tone ? TONE_CIRCLES[tone] : 'bg-primary',
            )}
          >
            <Icon
              size={23}
              strokeWidth={2.3}
              color={tone ? toneColor(tone, themeColors) : '#FFFFFF'}
            />
          </View>
          <Text variant="caption" className="text-center text-foreground" numberOfLines={2}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
