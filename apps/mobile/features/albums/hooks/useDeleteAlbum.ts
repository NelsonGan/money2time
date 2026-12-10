import { useCallback, useRef, useState } from 'react';
import type { AlertButton } from 'react-native';
import { Alert } from 'react-native';

import { useApp } from '~/context/AppContext';
import { useCloudSync } from '~/features/cloudSync/CloudSyncContext';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { albumSharingMessage } from '../lib/albumMessages';
import { letGoOfSharedAlbum } from '../services/letGoOfSharedAlbum';
import { useAlbumGroup } from './useAlbumGroup';

/**
 * Deleting an album or a group, asked first, with Archive offered beside
 * Delete. Deleting keeps the album's entries, back under their own
 * categories. A shared album is let go first: a member leaves it, its owner
 * ends it for everyone, and the others keep it. One the user is no longer in
 * only goes from here.
 *
 * `deleting` is true while a group is being left or ended, which can take a
 * few seconds (the group's latest comes down first): the page says so and
 * takes no second delete meanwhile.
 */
export function useDeleteAlbum(albumId: string, onDeleted: () => void) {
  const { albums, deleteAlbum, archiveAlbum } = useApp();
  const sync = useCloudSync();
  const album = albums.find((a) => a.id === albumId);
  const group = useAlbumGroup(album);
  const share = group.share;
  const othersJoined = group.people.some((person) => !person.isSelf && person.joined);

  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);
  const deleteShared = useCallback(async () => {
    if (!share || deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    try {
      if (!(await letGoOfSharedAlbum(sync, { id: albumId, name: album?.name ?? '' }, share.role))) {
        return;
      }
      // Let go, whatever a list read in flight saved again since.
      if (deleteAlbum(albumId, { leftShare: true })) onDeleted();
    } catch (error) {
      Alert.alert(albumSharingMessage(error));
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  }, [album?.name, albumId, deleteAlbum, onDeleted, share, sync]);

  const requestDelete = useCallback(() => {
    void triggerHaptic('warning');
    const body = share
      ? share.role === 'member'
        ? I18n.t('albums.delete_body_member')
        : othersJoined
          ? I18n.t('albums.delete_body_owner')
          : I18n.t('albums.groups.delete_body')
      : album?.shareEndedAt
        ? I18n.t('albums.delete_body_ended')
        : I18n.t('albums.delete_body');
    const buttons: AlertButton[] = [{ text: I18n.t('common.cancel'), style: 'cancel' }];
    // Archived already (as an album the user is no longer in always is).
    if (!album?.archivedAt) {
      buttons.push({
        text: I18n.t('albums.archive.action'),
        onPress: () => archiveAlbum(albumId, true),
      });
    }
    buttons.push({
      text: I18n.t('common.delete'),
      style: 'destructive',
      onPress: () => {
        if (share) {
          void deleteShared();
          return;
        }
        if (deleteAlbum(albumId)) onDeleted();
      },
    });
    const isGroup = share !== null || !!album?.shareEndedAt;
    Alert.alert(
      I18n.t(isGroup ? 'albums.groups.delete_title' : 'albums.delete_title'),
      body,
      buttons,
    );
  }, [
    album?.archivedAt,
    album?.shareEndedAt,
    albumId,
    archiveAlbum,
    deleteAlbum,
    deleteShared,
    onDeleted,
    othersJoined,
    share,
  ]);

  return { requestDelete, deleting };
}
