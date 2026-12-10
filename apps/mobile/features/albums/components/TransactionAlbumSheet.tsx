import { Ban, Search } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { Album } from '~/types';

import { AlbumTile, AutoAddRow } from './AutoAddAlbumPicker';

/** From this many albums the sheet offers a search field, as the auto-add one does. */
const SEARCH_FROM = 6;
const TILE = 40;

interface TransactionAlbumSheetProps {
  visible: boolean;
  /** The album the editor has the entry in, or null for none. */
  selectedId: string | null;
  /** The user's own albums it can be put in, in their order. */
  albums: readonly Album[];
  /**
   * The group it is in (or an album no longer shared): shown, not changed
   * here. A group's bill is made in the group and taken out on its page.
   */
  locked: Album | null;
  onSelect: (albumId: string | null) => void;
  onClose: () => void;
}

/**
 * Which album an entry is in, from the transaction editor's options: none or
 * one of the user's albums (an entry is in one album at most), or the group
 * it belongs to, which stays.
 */
export function TransactionAlbumSheet({
  visible,
  selectedId,
  albums,
  locked,
  onSelect,
  onClose,
}: TransactionAlbumSheetProps) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const searchable = albums.length >= SEARCH_FROM;

  const close = () => {
    setQuery('');
    onClose();
  };
  const pick = (albumId: string | null) => {
    void triggerHaptic('selection');
    setQuery('');
    onSelect(albumId);
  };
  const explainLocked = (album: Album) => {
    void triggerHaptic('selection');
    if (album.shareEndedAt) {
      Alert.alert(I18n.t('albums.ended.title'), I18n.t('albums.ended.body'));
      return;
    }
    Alert.alert(album.name, I18n.t('albums.bill.in_group'));
  };

  const key = query.trim().toLowerCase();
  const shown = key ? albums.filter((album) => album.name.toLowerCase().includes(key)) : albums;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={close}
      maxHeight="85%"
      // With search, a fixed height: filtering never resizes the sheet.
      style={[
        { paddingBottom: Math.max(insets.bottom, 16) },
        searchable ? { height: Math.round(windowHeight * 0.8) } : null,
      ]}
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <View className="flex-row items-center gap-3 px-5 pb-3 pt-4">
        <Text variant="subheading" className="flex-1">
          {I18n.t('albums.title')}
        </Text>
        <Pressable
          onPress={close}
          accessibilityRole="button"
          hitSlop={8}
          className="rounded-full bg-primary/10 px-4 py-1.5 active:opacity-70"
        >
          <Text variant="label" tone="primary" className="normal-case tracking-normal">
            {I18n.t('common.done')}
          </Text>
        </Pressable>
      </View>

      {searchable ? (
        <View className="mx-4 mb-3 h-11 flex-row items-center gap-2 rounded-2xl border border-border/30 bg-secondary/40 px-3">
          <Search size={16} color={themeColors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={I18n.t('albums.auto_add_search')}
            placeholderTextColor={`${themeColors.mutedForeground}99`}
            autoCorrect={false}
            returnKeyType="search"
            className="flex-1"
            style={[SINGLE_LINE_TEXT_INPUT_STYLE, { color: themeColors.text, fontSize: 15 }]}
          />
        </View>
      ) : null}

      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        className={searchable ? 'flex-1' : 'shrink'}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8 }}
      >
        {locked ? (
          <View>
            <Text variant="label" tone="primary" className="mb-2 px-1">
              {I18n.t('albums.tab_groups')}
            </Text>
            <View className="overflow-hidden rounded-2xl border border-border/40 bg-card">
              <AutoAddRow
                testID={`transaction-album-${locked.id}`}
                locked
                selected
                title={locked.name}
                subtitle={locked.shareEndedAt ? I18n.t('albums.ended.label') : null}
                tile={<AlbumTile album={locked} />}
                onPress={() => explainLocked(locked)}
              />
            </View>
          </View>
        ) : (
          <View className="overflow-hidden rounded-2xl border border-border/40 bg-card">
            {key ? null : (
              <AutoAddRow
                testID="transaction-album-none"
                selected={selectedId === null}
                title={I18n.t('common.none')}
                tile={
                  <View
                    className="items-center justify-center rounded-xl bg-secondary/60"
                    style={{ width: TILE, height: TILE }}
                  >
                    <Ban size={18} color={themeColors.textMuted} />
                  </View>
                }
                onPress={() => pick(null)}
              />
            )}
            {shown.map((album, index) => (
              <AutoAddRow
                key={album.id}
                testID={`transaction-album-${album.id}`}
                selected={album.id === selectedId}
                divider={index > 0 || !key}
                title={album.name}
                subtitle={album.archivedAt ? I18n.t('albums.archive.label') : null}
                tile={<AlbumTile album={album} />}
                onPress={() => pick(album.id)}
              />
            ))}
            {key && shown.length === 0 ? (
              <Text variant="body" tone="muted" className="px-2 py-4 text-center">
                {I18n.t('albums.auto_add_no_matches')}
              </Text>
            ) : null}
          </View>
        )}
      </ScrollView>
    </BottomSheetModal>
  );
}
