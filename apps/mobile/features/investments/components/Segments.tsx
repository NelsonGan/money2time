import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

/** A few short choices in one pill. */
export function Segments<T extends string>({
  options,
  value,
  onChange,
}: {
  /** With an `icon`, that shows in place of the label. */
  options: readonly { value: T; label: string; icon?: LucideIcon }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const themeColors = useThemeColors();
  return (
    <View className="flex-row self-center rounded-full bg-secondary/50 p-1">
      {options.map(({ icon: Icon, ...option }) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              void triggerHaptic('selection');
              onChange(option.value);
            }}
            accessibilityRole="button"
            hitSlop={{ top: 8, bottom: 8 }}
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            className={cn('justify-center rounded-full px-3.5 py-1.5', selected && 'bg-primary')}
          >
            {Icon ? (
              <Icon size={16} color={selected ? '#FFFFFF' : themeColors.textMuted} />
            ) : (
              <Text
                variant="caption"
                className={selected ? 'text-white' : 'text-muted-foreground'}
                numberOfLines={1}
              >
                {option.label}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
