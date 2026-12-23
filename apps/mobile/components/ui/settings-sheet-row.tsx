import { X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';

import { BottomSheetModal } from './bottom-sheet-modal';
import { Button } from './button';
import { SettingsRow } from './settings-rows';
import { Text } from './text';

/**
 * A row whose value is picked on wheels, in a sheet: on the page itself, a
 * scroll that starts on a wheel would turn it. Nothing changes until Done.
 */
export function SettingsSheetRow({
  onOpen,
  onDone,
  onOpenChange,
  children,
  ...row
}: Pick<React.ComponentProps<typeof SettingsRow>, 'icon' | 'label' | 'value' | 'detail'> & {
  /** Sets the draft that `children` edit from what is saved. */
  onOpen: () => void;
  /** Saves the draft. */
  onDone: () => void;
  /** For a page that redraws by itself, which would make the wheels stutter. */
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  return (
    <>
      <SettingsRow
        {...row}
        onPress={() => {
          onOpen();
          setOpen(true);
        }}
      />
      <BottomSheetModal
        visible={open}
        onClose={() => setOpen(false)}
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <View className="flex-row items-center justify-between px-5 pb-2 pt-5">
          <Text variant="subheading">{row.label}</Text>
          <Pressable
            onPress={() => setOpen(false)}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.close')}
            hitSlop={8}
            className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60"
          >
            <X size={14} color={themeColors.textSoft} />
          </Pressable>
        </View>
        <View className="gap-4 px-5 pt-2">
          {children}
          <Button
            haptic="selection"
            onPress={() => {
              onDone();
              setOpen(false);
            }}
          >
            <Text>{I18n.t('common.done')}</Text>
          </Button>
        </View>
      </BottomSheetModal>
    </>
  );
}
