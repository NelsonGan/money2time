import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';

export interface HoldingMenuItem {
  key: string;
  label: string;
  icon: LucideIcon;
  onPress: () => void;
}

/** The less common things that happen to an investment, behind the three dots. */
export function HoldingMenuSheet({
  visible,
  title,
  items,
  onClose,
}: {
  visible: boolean;
  title: string;
  items: readonly HoldingMenuItem[];
  onClose: () => void;
}) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  return (
    <BottomSheetModal visible={visible} onClose={onClose} className="px-5 pt-5">
      <View style={{ paddingBottom: insets.bottom + 16 }}>
        <Text variant="subheading" numberOfLines={1} className="mb-3 px-1">
          {title}
        </Text>
        <View className="overflow-hidden rounded-[20px] border border-border/40 bg-card">
          {items.map(({ key, label, icon: Icon, onPress }, index) => (
            <Pressable
              key={key}
              onPress={() => {
                void triggerHaptic('selection');
                onClose();
                onPress();
              }}
              accessibilityRole="button"
              className={`flex-row items-center gap-3 px-4 py-3.5 active:bg-secondary/40 ${index > 0 ? 'border-t border-border/30' : ''}`}
            >
              <View className="h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                <Icon size={17} color={themeColors.primary} />
              </View>
              <Text variant="bodyStrong" className="flex-1">
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </BottomSheetModal>
  );
}
