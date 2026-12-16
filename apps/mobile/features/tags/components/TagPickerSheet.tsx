import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { I18n } from '~/lib/i18n';
import { editTags, sameTags } from '~/utils/tags';

import { TagEditor } from './TagEditor';

interface TagPickerSheetProps {
  visible: boolean;
  /** The entry's tags when the sheet opens. */
  value: readonly string[];
  onClose: () => void;
  /** The tags when the user is done (Done, return on an empty field, or a tap outside). */
  onChange: (tags: string[]) => void;
}

/**
 * The editor's tag sheet: the entry's tags, a field for a new one, and the
 * tags already in use. Edits apply when the sheet closes, however it closes.
 */
export function TagPickerSheet({ visible, value, onClose, onChange }: TagPickerSheetProps) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<string[]>(() => [...value]);
  // A tag typed without a space or return after it, added on close too.
  const [pending, setPending] = useState<string | null>(null);

  // Each open starts from the entry's tags.
  useEffect(() => {
    if (visible) setDraft([...value]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on open
  }, [visible]);

  const finish = () => {
    const tags = pending ? editTags(draft, [pending]) : draft;
    if (!sameTags(tags, value)) onChange(tags);
    onClose();
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={finish}
      avoidKeyboard
      maxHeight="85%"
      style={{ paddingBottom: Math.max(insets.bottom, 16) + 4 }}
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <View className="flex-row items-center justify-between px-5 pb-3 pt-3">
        <Text variant="subheading">{I18n.t('tags.title')}</Text>
        <Pressable
          onPress={finish}
          accessibilityRole="button"
          accessibilityLabel={I18n.t('common.done')}
          hitSlop={8}
          className="rounded-full bg-primary px-4 py-2 active:opacity-80"
        >
          <Text variant="caption" tone="inverse">
            {I18n.t('common.done')}
          </Text>
        </Pressable>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8 }}
      >
        <TagEditor
          value={draft}
          onChange={setDraft}
          autoFocus
          onDone={finish}
          onPendingChange={setPending}
        />
      </ScrollView>
    </BottomSheetModal>
  );
}
