import { Trash2 } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FormScrollView,
  SettingsActionBar,
  SettingsHeader,
  Text,
  type useFormValidation,
} from '~/components/ui';
import {
  KEYBOARD_FOOTER_OFFSET,
  KeyboardFooter,
} from '~/features/investments/components/KeyboardFooter';
import { saveOrExplain } from '~/features/investments/lib/saveOrExplain';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';

const SCROLL_CONTENT = { padding: 20, paddingBottom: 40 } as const;

/** The page every line of a holding's history is recorded or corrected on. */
export function EntryFormLayout({
  title,
  holdingName,
  form,
  onClose,
  onSave,
  onDelete,
  children,
}: {
  title: string;
  holdingName: string;
  form: ReturnType<typeof useFormValidation>;
  onClose: () => void;
  onSave: () => void;
  /** Left out for a new line, or one that cannot go. */
  onDelete?: () => void;
  children: React.ReactNode;
}) {
  const themeColors = useThemeColors();
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onClose}
        title={title}
        subtitle={
          <Text variant="caption" tone="muted" className="text-center" numberOfLines={1}>
            {holdingName}
          </Text>
        }
        rightAccessory={
          onDelete ? (
            <Pressable
              onPress={onDelete}
              hitSlop={8}
              className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card"
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.delete')}
            >
              <Trash2 size={18} color={themeColors.coral} />
            </Pressable>
          ) : undefined
        }
      />
      <FormScrollView
        form={form}
        bottomOffset={KEYBOARD_FOOTER_OFFSET}
        contentContainerStyle={SCROLL_CONTENT}
      >
        <View className="gap-4">{children}</View>
      </FormScrollView>
      <KeyboardFooter>
        <SettingsActionBar onCancel={onClose} onSave={() => saveOrExplain(onSave)} />
      </KeyboardFooter>
    </SafeAreaView>
  );
}
