import { useCallback } from 'react';
import type { AlertButton } from 'react-native';
import { Alert } from 'react-native';

import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/**
 * Deleting an album, or a group the user is no longer in, asked first, with
 * Archive offered beside Delete. Deleting keeps the album's entries, back
 * under their own categories. A group still shared is ended or left first.
 */
export function useDeleteAlbum(albumId: string, onDeleted: () => void): () => void {
  const { albums, deleteAlbum, archiveAlbum } = useApp();
  const album = albums.find((a) => a.id === albumId);
  const ended = !!album?.shareEndedAt;
  const archived = !!album?.archivedAt;

  return useCallback(() => {
    void triggerHaptic('warning');
    const buttons: AlertButton[] = [{ text: I18n.t('common.cancel'), style: 'cancel' }];
    // Archived already (as an album the user is no longer in always is).
    if (!archived) {
      buttons.push({
        text: I18n.t('albums.archive.action'),
        onPress: () => archiveAlbum(albumId, true),
      });
    }
    buttons.push({
      text: I18n.t('common.delete'),
      style: 'destructive',
      onPress: () => {
        if (deleteAlbum(albumId)) onDeleted();
      },
    });
    Alert.alert(
      I18n.t(ended ? 'albums.groups.delete_title' : 'albums.delete_title'),
      I18n.t(ended ? 'albums.delete_body_ended' : 'albums.delete_body'),
      buttons,
    );
  }, [albumId, archiveAlbum, archived, deleteAlbum, ended, onDeleted]);
}
