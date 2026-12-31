import { Trash2 } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef } from 'react';
import type { KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';

import {
  FormScrollView,
  SETTINGS_FORM_BOTTOM_PADDING,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  SettingsRow,
  SettingsRowGroup,
  ShownSettingScope,
  Text,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import type { CategoryIconPickerSession } from '~/features/settings/lib/categoryIconPickerBridge';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { I18n } from '~/lib/i18n';

import { AlbumArchiveRow } from '../components/AlbumArchiveRow';
import { AlbumDetailsSection } from '../components/AlbumDetailsSection';
import { AlbumPeopleSection } from '../components/AlbumPeopleSection';
import { useAlbumGroup } from '../hooks/useAlbumGroup';
import { useDeleteAlbum } from '../hooks/useDeleteAlbum';

interface AlbumSettingsScreenProps {
  albumId: string;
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
 * One page for an album's settings, each change saved as it is made: what it
 * is called, when and where, then who is in it and what they share. The
 * album's pencil opens it at the top, its people at their section
 * (`setSettingToShow`), as the gears of the Accounts tab do.
 */
export function AlbumSettingsScreen({
  albumId,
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
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);
  const insets = useStableSafeAreaInsets();

  // Back once, whatever asks first: leaving, ending and deleting are
  // each noticed by the effect below too, which would go back a second time.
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
  const requestDelete = useDeleteAlbum(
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
    if (gone) goBack();
  }, [goBack, gone]);

  const isLeaving = useCallback(() => leftRef.current, []);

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
        <FormScrollView
          ref={scrollRef}
          className="flex-1"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{
            paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
            paddingBottom: SETTINGS_FORM_BOTTOM_PADDING + insets.bottom,
          }}
        >
          <ShownSettingScope scrollRef={scrollRef} style={{ gap: 20 }}>
            <AlbumDetailsSection
              album={album}
              shared={group.share !== null}
              onEditTransactions={onEditTransactions}
              onOpenIconPicker={onOpenIconPicker}
              onOpenCategories={onOpenCategories}
            />
            {/* An album in a shared ledger is not split with people. */}
            {group.available ? (
              <AlbumPeopleSection
                album={album}
                onBack={goBack}
                isLeaving={isLeaving}
                onOpenFriendGroups={onOpenFriendGroups}
              />
            ) : null}
            {/* A group is ended or left first, beside its people; its page then deletes it. */}
            {group.share ? null : (
              <SettingsRowGroup>
                <AlbumArchiveRow album={album} />
                <SettingsRow
                  danger
                  icon={Trash2}
                  label={I18n.t('common.delete')}
                  onPress={requestDelete}
                />
              </SettingsRowGroup>
            )}
          </ShownSettingScope>
        </FormScrollView>
      )}
    </SettingsPageLayout>
  );
}
