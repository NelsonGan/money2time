import { Archive, ArchiveRestore } from 'lucide-react-native';
import React from 'react';

import { SettingsRow } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import type { Album } from '~/types';

/** Puts an album away in Archived, or brings it back. In a group, for the user alone. */
export function AlbumArchiveRow({ album, detail }: { album: Album; detail?: string }) {
  const { archiveAlbum } = useApp();
  const archived = !!album.archivedAt;
  return (
    <SettingsRow
      icon={archived ? ArchiveRestore : Archive}
      label={I18n.t(archived ? 'albums.archive.unarchive' : 'albums.archive.action')}
      detail={detail}
      onPress={() => archiveAlbum(album.id, !archived)}
    />
  );
}
