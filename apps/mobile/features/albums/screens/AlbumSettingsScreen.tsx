import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';

import { ImportingOverlay } from '~/components/feedback/ImportingOverlay';
import { SettingsHeader, SettingsPageLayout, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import type { CategoryIconPickerSession } from '~/features/settings/lib/categoryIconPickerBridge';
import { I18n } from '~/lib/i18n';

import { AlbumDetailsPanel } from '../components/AlbumDetailsPanel';
import { AlbumPeoplePanel } from '../components/AlbumPeoplePanel';
import { type AlbumSettingsTab, AlbumSettingsTabs } from '../components/AlbumSettingsTabs';
import { useAlbumGroup } from '../hooks/useAlbumGroup';
import { useDeleteAlbum } from '../hooks/useDeleteAlbum';

interface AlbumSettingsScreenProps {
  albumId: string;
  initialTab?: AlbumSettingsTab;
  onBack: () => void;
  /** The group was left or ended: closes this page, and any opened over it. */
  onGone: () => void;
  onEditTransactions: (albumId: string) => void;
  onOpenIconPicker: (session: CategoryIconPickerSession) => void;
  /** A shared album's categories, the same for everyone in it. */
  onOpenCategories: (albumId: string) => void;
  /** Opens the saved friend groups, to change them. */
  onOpenFriendGroups: () => void;
  /** The album is gone: back past its page too. */
  onDeleted: () => void;
}

/**
 * An album's settings, each change saved as it is made: Details (what it is
 * called, when, where, its categories and rates) and People (who is in it,
 * and what they share). The album's pencil opens the first, its people the
 * second.
 */
export function AlbumSettingsScreen({
  albumId,
  initialTab = 'details',
  onBack,
  onGone,
  onEditTransactions,
  onOpenIconPicker,
  onOpenCategories,
  onOpenFriendGroups,
  onDeleted,
}: AlbumSettingsScreenProps) {
  const { albums } = useApp();
  const album = albums.find((item) => item.id === albumId) ?? null;
  const group = useAlbumGroup(album);
  const [tab, setTab] = useState(initialTab);
  // A tab stays mounted once opened, so what is typed in it is kept. People
  // waits for its first visit: it fetches the invite link.
  const [opened, setOpened] = useState<ReadonlySet<AlbumSettingsTab>>(() => new Set([initialTab]));

  // Back once, whatever asks first: leaving, ending and deleting all end the
  // share too, which the effect below would answer with a second Back.
  const leftRef = useRef(false);
  useEffect(
    () => () => {
      leftRef.current = true;
    },
    [],
  );
  const leaveOnce = useCallback((go: () => void) => {
    if (leftRef.current) return;
    leftRef.current = true;
    go();
  }, []);
  const goBack = useCallback(() => leaveOnce(onGone), [leaveOnce, onGone]);
  const { requestDelete, deleting } = useDeleteAlbum(
    albumId,
    useCallback(() => leaveOnce(onDeleted), [leaveOnce, onDeleted]),
  );

  // A share that ends while the page is open (let go, removed remotely, signed
  // out) leaves before the album row shows shareEndedAt: never fall through to
  // the offline editor for an album that was shared here.
  const everSharedRef = useRef(false);
  if (group.share) everSharedRef.current = true;
  const gone = !album || (!group.share && (!!album.shareEndedAt || everSharedRef.current));
  useEffect(() => {
    if (gone && !deleting) goBack();
  }, [deleting, goBack, gone]);

  const isLeaving = useCallback(() => leftRef.current, []);

  const openTab = (next: AlbumSettingsTab) => {
    // Ends a name being typed, which saves it.
    Keyboard.dismiss();
    setOpened((current) => new Set([...current, next]));
    setTab(next);
  };

  const panel = (key: AlbumSettingsTab, content: React.ReactNode) =>
    opened.has(key) ? (
      <View key={key} className="flex-1" style={tab === key ? undefined : { display: 'none' }}>
        {content}
      </View>
    ) : null;

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pb-4 pt-5"
        onBack={onBack}
        title={I18n.t('settings.title')}
        subtitle={
          album ? (
            <Text variant="caption" tone="muted" numberOfLines={1} className="text-center">
              {album.name}
            </Text>
          ) : undefined
        }
      />
      {gone || !album ? null : (
        <>
          {/* An album in a shared ledger is not split with people: Details alone. */}
          {group.available ? (
            <AlbumSettingsTabs value={tab} onChange={openTab} peopleCount={group.people.length} />
          ) : null}
          {panel(
            'details',
            <AlbumDetailsPanel
              album={album}
              shared={group.share !== null}
              onEditTransactions={onEditTransactions}
              onOpenIconPicker={onOpenIconPicker}
              onOpenCategories={onOpenCategories}
              onDelete={requestDelete}
            />,
          )}
          {panel(
            'people',
            <AlbumPeoplePanel
              album={album}
              onBack={goBack}
              isLeaving={isLeaving}
              onOpenFriendGroups={onOpenFriendGroups}
            />,
          )}
        </>
      )}
      <ImportingOverlay
        visible={deleting}
        title={I18n.t('albums.groups.deleting')}
        mascot="thinking"
      />
    </SettingsPageLayout>
  );
}
