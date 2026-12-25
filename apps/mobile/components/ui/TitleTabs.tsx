import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui/text';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

/**
 * Tabs that stand as a sheet's own title: its words side by side, the open one
 * underlined. The underline is laid over the row so that the words stay
 * centred with whatever is beside them.
 */
export function TitleTabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  const themeColors = useThemeColors();
  return (
    <View accessibilityRole="tablist" className={cn('flex-row gap-6', className)}>
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              if (isActive) return;
              void triggerHaptic('selection');
              onChange(option.value);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            className="relative shrink py-2"
          >
            <Text
              variant="subheading"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className={isActive ? 'text-foreground' : 'text-muted-foreground'}
            >
              {option.label}
            </Text>
            <View
              className="absolute inset-x-0 bottom-0 h-0.5 rounded-full"
              style={{ backgroundColor: isActive ? themeColors.primary : 'transparent' }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
