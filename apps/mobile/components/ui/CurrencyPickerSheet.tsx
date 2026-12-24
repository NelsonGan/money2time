import { X } from 'lucide-react-native';
import React from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { CurrencyList, type CurrencyListProps } from '~/components/ui/CurrencyList';
import { Text } from '~/components/ui/text';
import { ThemeModal } from '~/components/ui/theme-modal';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

interface CurrencyPickerSheetProps extends CurrencyListProps {
  visible: boolean;
  onClose: () => void;
  /**
   * Fires after the modal has fully finished dismissing (iOS only, from the
   * underlying `Modal`). Use this to chain follow-up work — e.g. tearing down a
   * parent modal and navigating — so two native modal dismissals never collide
   * in the same frame.
   */
  onDismiss?: () => void;
  title?: string;
}

export function CurrencyPickerSheet({
  visible,
  onClose,
  onDismiss,
  onSelect,
  title,
  ...list
}: CurrencyPickerSheetProps) {
  const sheetColumnStyle = useSheetColumnStyle();
  const themeColors = useThemeColors();

  const handleSelect = (code: string) => {
    void triggerHaptic('selection');
    Keyboard.dismiss();
    onSelect(code);
    onClose();
  };

  const handleClose = () => {
    void triggerHaptic('selection');
    // Blur the search field before the native Modal tears down. Dismissing
    // it while the TextInput still has focus can leave a deferred blur
    // event racing the view teardown, crashing with EXC_BAD_ACCESS on iOS
    // (Sentry MONEY2TIME-6).
    Keyboard.dismiss();
    onClose();
  };

  return (
    <ThemeModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      onDismiss={onDismiss}
    >
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <Pressable onPress={(e) => e.stopPropagation()} style={[styles.sheet, sheetColumnStyle]}>
          {/* The bottom inset pads the list, not the card, so it runs to the
              screen edge and its last row scrolls clear of the home indicator. */}
          <View className="bg-card rounded-t-[28px] flex-1">
            <View className="px-5 pt-5 pb-3 flex-row items-center gap-2">
              <Text variant="subheading" numberOfLines={1} className="shrink">
                {title ?? I18n.t('exchange_rates.choose_currency')}
              </Text>
              <View className="flex-1" />
              <Pressable
                onPress={handleClose}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.close')}
                hitSlop={8}
                className="h-9 w-9 rounded-full items-center justify-center bg-secondary/50 active:opacity-70"
              >
                <X size={18} color={themeColors.textMuted} />
              </Pressable>
            </View>
            <CurrencyList onSelect={handleSelect} {...list} />
          </View>
        </Pressable>
      </Pressable>
    </ThemeModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '80%',
  },
});
