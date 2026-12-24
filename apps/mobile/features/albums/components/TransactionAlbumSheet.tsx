import { Alert } from 'react-native';

import { I18n } from '~/lib/i18n';
import type { Album } from '~/types';

import type { AlbumKind } from '../lib/albumTabs';
import { AlbumPickerSheet } from './AutoAddAlbumPicker';

interface TransactionAlbumSheetProps {
  visible: boolean;
  /** The album the editor has the entry in, or null for none. */
  selectedId: string | null;
  /** The albums and groups shown, in the user's order. */
  albums: Record<AlbumKind, readonly Album[]>;
  /**
   * The group it is in (or an album no longer shared): shown alone, not
   * changed here. A group's bill is made in the group and taken out on its page.
   */
  locked: Album | null;
  /** Shown with a lock: a group, which takes only bills made in it. */
  isLocked: (album: Album) => boolean;
  /** Offer None (out of any album); true unless said otherwise. */
  noneOffered?: boolean;
  onSelect: (albumId: string | null) => void;
  onClose: () => void;
}

/**
 * Which album an entry is in, from the transaction editor's options: the
 * auto-add picker's sheet, with None, the user's albums and their groups.
 * An entry is in one album at most; a group is shown, never picked here.
 */
export function TransactionAlbumSheet({
  visible,
  selectedId,
  albums,
  locked,
  isLocked,
  noneOffered = true,
  onSelect,
  onClose,
}: TransactionAlbumSheetProps) {
  const explainLocked = (album: Album) => {
    if (album.shareEndedAt) {
      Alert.alert(I18n.t('albums.ended.title'), I18n.t('albums.ended.body'));
      return;
    }
    Alert.alert(
      album.name,
      I18n.t(album.id === locked?.id ? 'albums.bill.in_group' : 'albums.bill.group_only'),
    );
  };

  return (
    <AlbumPickerSheet
      visible={visible}
      testID="transaction-album"
      title={I18n.t('albums.title')}
      noneLabel={locked || !noneOffered ? null : I18n.t('common.none')}
      value={locked?.id ?? selectedId}
      albums={albums}
      isLocked={isLocked}
      onLockedPress={explainLocked}
      onChange={onSelect}
      onClose={onClose}
    />
  );
}
