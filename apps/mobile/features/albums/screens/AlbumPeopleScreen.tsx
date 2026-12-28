import { type NavigationAction, useNavigation, usePreventRemove } from '@react-navigation/native';
import * as Clipboard from 'expo-clipboard';
import { LogOut, Users } from 'lucide-react-native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import {
  Button,
  FormScrollView,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useCloudSync } from '~/features/cloudSync/CloudSyncContext';
import {
  getInviteLink,
  getLedgerMembers,
  type InviteLink,
  removeMember,
} from '~/features/cloudSync/services/sharedLedgersApi';
import { sharedLedgerSync } from '~/features/cloudSync/services/sharedLedgerSync';
import { missingPresetMembers, parseSplitPresets } from '~/features/transactions/lib/splitPresets';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { newId } from '~/utils/id';

import { AlbumSharingCard } from '../components/AlbumSharingCard';
import {
  SplitWithCard,
  type SplitWithCardHandle,
  type SplitWithRow,
} from '../components/SplitWithCard';
import { useAlbumGroup } from '../hooks/useAlbumGroup';
import { useSharedAlbumNets } from '../hooks/useSharedAlbumNets';
import { albumSharingMessage, peopleEditMessage } from '../lib/albumMessages';
import {
  type AlbumGroupPerson,
  cleanPersonName,
  MAX_ALBUM_PEOPLE,
  type PeopleEditError,
  withPersonAdded,
  withPersonRemoved,
  withPersonRenamed,
  withPresetPeopleAdded,
} from '../lib/albumPeople';
import { groupSimplifiesDebts, subscribeAlbumGroups } from '../services/albumGroupStore';
import { letGoOfSharedAlbum } from '../services/letGoOfSharedAlbum';

interface AlbumPeopleScreenProps {
  albumId: string;
  onBack: () => void;
  /** Opens the saved friend groups, to change them. */
  onOpenFriendGroups?: () => void;
}

/**
 * Who an album is split with.
 *
 * - For a shared album (Group): everyone who joined with its link, plus the
 *   invite link, the Simplify group debts and Share my own spending switches,
 *   and Leave/End controls.
 * - For an offline album: typed friends saved on the album itself
 *   (`Album.splitWith`), with inline add/rename/remove and one-tap quick-add
 *   from saved Split Bill friend presets — no sign-in or invite required.
 */
export function AlbumPeopleScreen({ albumId, onBack, onOpenFriendGroups }: AlbumPeopleScreenProps) {
  const {
    albums,
    settings,
    editAlbumPeople,
    renameAlbumMember,
    setAlbumSimplifyDebts,
    setAlbumOwnSpendingShared,
  } = useApp();
  const navigation = useNavigation();
  const sync = useCloudSync();
  const colors = useThemeColors();
  const bottomInset = useSettingsBottomNavInset();
  const album = albums.find((item) => item.id === albumId) ?? null;
  const group = useAlbumGroup(album);
  const { share } = group;
  const shareId = share?.shareId ?? null;
  const isOwner = share?.role === 'owner';
  const signedOut = sync.status === 'signedOut' || sync.status === 'unavailable';
  const simplifies = useSyncExternalStore(subscribeAlbumGroups, () =>
    share ? groupSimplifiesDebts(share.ledgerId) : false,
  );
  // Whether the user still has bills open here, even ones that come to nothing.
  const openHere = useSharedAlbumNets(settings.currencyCode).has(albumId);
  const splitPresets = useMemo(
    () => parseSplitPresets(settings.splitPresetsJson),
    [settings.splitPresetsJson],
  );

  const [busy, setBusy] = useState<string | null>(null);
  const [link, setLink] = useState<InviteLink | null>(null);
  const [linkFailed, setLinkFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  // The accounts in the share now, as the Worker lists them: someone who left
  // keeps their row and name, and reads as not joined again.
  const [joinedIds, setJoinedIds] = useState<Set<string> | null>(null);

  // Back once, whatever asks first: leaving ends the share too, so the
  // effect below and the Leave that ended it both go back. Unmounting also
  // marks the screen gone so an in-flight Leave/End never pops a second route.
  const goneRef = useRef(false);
  useEffect(
    () => () => {
      goneRef.current = true;
    },
    [],
  );
  const goBack = useCallback(() => {
    if (goneRef.current) return;
    goneRef.current = true;
    onBack();
  }, [onBack]);
  // A share that ends while the page is open (let go, removed remotely, signed
  // out) leaves before the album row shows shareEndedAt: never fall through to
  // the offline editor for an album that was shared here.
  const everSharedRef = useRef(false);
  if (share) everSharedRef.current = true;
  // The album was deleted, or is a frozen ended shared album: nothing to edit.
  const gone = !album || (!share && (!!album.shareEndedAt || everSharedRef.current));
  useEffect(() => {
    if (gone) goBack();
  }, [gone, goBack]);

  const { getSessionToken } = sync;
  const ownerUserId = share?.ownerUserId ?? null;
  const loadJoined = useCallback(async () => {
    if (!shareId || signedOut) return;
    try {
      const listed = await getLedgerMembers(await getSessionToken(), shareId);
      setJoinedIds(
        new Set([...(ownerUserId ? [ownerUserId] : []), ...listed.members.map((m) => m.id)]),
      );
    } catch {
      // Offline: a member with an account reads as joined.
      setJoinedIds(null);
    }
  }, [getSessionToken, ownerUserId, shareId, signedOut]);
  useEffect(() => {
    void loadJoined();
  }, [loadJoined, share?.memberCount]);

  const canInvite = isOwner && !signedOut;
  const albumName = album?.name ?? '';
  const linkRequestRef = useRef(0);
  const fetchLink = useCallback(
    async (rotate = false) => {
      if (!shareId) return;
      const request = ++linkRequestRef.current;
      setLinkFailed(false);
      try {
        const next = await getInviteLink(
          await getSessionToken(),
          shareId,
          { name: albumName, emoji: null },
          { rotate },
        );
        if (request === linkRequestRef.current) setLink(next);
      } catch (error) {
        // Offline, or the account not ready: offered again from the field.
        if (request === linkRequestRef.current) setLinkFailed(true);
        throw error;
      }
    },
    [albumName, getSessionToken, shareId],
  );
  useEffect(() => {
    if (!canInvite) {
      setLink(null);
      return;
    }
    fetchLink().catch(() => undefined);
  }, [canInvite, fetchLink]);

  const run = async (key: string, work: () => Promise<void>) => {
    if (busy) return;
    setBusy(key);
    try {
      await work();
    } catch (error) {
      Alert.alert(albumSharingMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    },
    [],
  );

  // An inline rename or typed name still in progress when the user leaves
  // (Back button, swipe back, or hardware Back) is committed instead of being
  // silently dropped before onBlur runs. Using `usePreventRemove` keeps native
  // iOS swipe-back in sync while a draft is pending or awaiting validation.
  const splitCardRef = useRef<SplitWithCardHandle>(null);
  const [renameDraft, setRenameDraft] = useState<{ id: string; name: string } | null>(null);
  const [addDraft, setAddDraft] = useState('');
  const [leavingAction, setLeavingAction] = useState<NavigationAction | null>(null);

  const showEditError = useCallback((error: PeopleEditError | null) => {
    const message = error ? peopleEditMessage(error) : null;
    if (message) Alert.alert(message);
    return error === null;
  }, []);

  const offlineCanAdd = !share && (album?.splitWith?.length ?? 0) < MAX_ALBUM_PEOPLE;
  const cleanedRenameDraft = renameDraft ? cleanPersonName(renameDraft.name) : '';
  const currentRenameTarget = renameDraft
    ? share
      ? group.self?.name
      : (album?.splitWith ?? []).find((person) => person.id === renameDraft.id)?.name
    : undefined;
  const hasRenameChange =
    renameDraft !== null &&
    cleanedRenameDraft.length > 0 &&
    cleanedRenameDraft !== currentRenameTarget;
  const hasAddChange = offlineCanAdd && addDraft.trim().length > 0;
  const preventRemove = !gone && !leavingAction && (hasRenameChange || hasAddChange);

  usePreventRemove(preventRemove, ({ data }) => {
    if (goneRef.current || gone || !album) return;
    if (!share) {
      const error = editAlbumPeople(album.id, (people) => {
        let next = [...people];
        if (hasRenameChange && renameDraft) {
          const renamed = withPersonRenamed(next, renameDraft.id, cleanedRenameDraft);
          if (typeof renamed === 'string') return renamed;
          next = renamed;
        }
        if (hasAddChange) {
          const added = withPersonAdded(next, addDraft, newId());
          if (typeof added === 'string') {
            if (added !== 'taken' && added !== 'blank') return added;
          } else {
            next = added;
          }
        }
        return next;
      });
      if (error) {
        showEditError(error);
        return;
      }
      splitCardRef.current?.clearDrafts();
      setRenameDraft(null);
      setAddDraft('');
      setLeavingAction(data.action);
      return;
    }

    if (hasRenameChange && renameDraft) {
      const targetId = renameDraft.id;
      const nextName = cleanedRenameDraft;
      void run('rename-on-leave', async () => {
        const error = await renameAlbumMember(album.id, targetId, nextName);
        if (error) {
          showEditError(error);
          return;
        }
        splitCardRef.current?.clearDrafts();
        setRenameDraft(null);
        setLeavingAction(data.action);
      });
    }
  });

  // Replay the blocked navigation action on the render after `usePreventRemove` disengages.
  useEffect(() => {
    if (!leavingAction) return;
    goneRef.current = true;
    navigation.dispatch(leavingAction);
  }, [leavingAction, navigation]);

  if (gone || !album) return <SettingsPageLayout>{null}</SettingsPageLayout>;

  // --- Offline album people editing ---
  const offlinePeople = album.splitWith ?? [];

  const handleAddOfflinePerson = (name: string): boolean => {
    return showEditError(
      editAlbumPeople(album.id, (people) => withPersonAdded(people, name, newId())),
    );
  };

  const handleRenameOfflinePerson = (id: string, name: string) => {
    showEditError(editAlbumPeople(album.id, (people) => withPersonRenamed(people, id, name)));
  };

  const handleRemoveOfflinePerson = ({ id }: SplitWithRow) => {
    if (id) editAlbumPeople(album.id, (people) => withPersonRemoved(people, id));
  };

  const handleApplyPreset = (memberNames: readonly string[]) => {
    void triggerHaptic('selection');
    const additions = memberNames.map((name) => ({ id: newId(), name }));
    showEditError(editAlbumPeople(album.id, (people) => withPresetPeopleAdded(people, additions)));
  };

  // --- Shared album people editing ---
  const renameSharedPerson = (id: string, name: string) => {
    void renameAlbumMember(album.id, id, name).then(showEditError);
  };

  const isJoined = (person: AlbumGroupPerson) => {
    if (!person.joined) return false;
    const member = group.members.find((item) => item.id === person.id);
    return joinedIds && member?.userId ? joinedIds.has(member.userId) : person.joined;
  };

  // The owner takes someone out of the share. Their row and bills stay in
  // the group (nobody's balances change); they only stop seeing it.
  const confirmRemove = (person: AlbumGroupPerson) => {
    const member = group.members.find((item) => item.id === person.id);
    if (!isOwner || !member?.userId) return;
    Alert.alert(
      I18n.t('albums.people.remove_joined_title', { name: person.name }),
      I18n.t('albums.people.remove_joined_message'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('common.remove'),
          style: 'destructive',
          onPress: () =>
            void run(`remove:${member.id}`, async () => {
              if (!shareId || !member.userId) return;
              // The Worker marks them as left in the group, and logs it.
              await removeMember(await getSessionToken(), shareId, member.userId);
              // Removing someone rotated the album's tokens: this phone's too.
              sharedLedgerSync.forgetCredentials(shareId);
              setLink(null);
              void trackEvent(AnalyticsEvents.ALBUM_MEMBER_REMOVED);
              await loadJoined();
              fetchLink().catch(() => undefined);
            }),
        },
      ],
    );
  };

  const confirmLeave = () => {
    void triggerHaptic('warning');
    Alert.alert(
      I18n.t('albums.share.leave_title', { name: album.name }),
      // Leaving with money still open: say so first.
      [
        openHere ? I18n.t('albums.share.leave_open_balance') : null,
        I18n.t('albums.share.leave_message'),
      ]
        .filter(Boolean)
        .join('\n\n'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('albums.share.leave'),
          style: 'destructive',
          onPress: () =>
            void run('leave', async () => {
              // Left, the album is kept frozen and archived: it has no people page.
              if (await letGoOfSharedAlbum(sync, album, 'member')) goBack();
            }),
        },
      ],
    );
  };

  // The owner ends the album for everyone: each person keeps it as it is
  // now, archived and read-only.
  const confirmEnd = () => {
    void triggerHaptic('warning');
    Alert.alert(
      I18n.t('albums.share.end_title', { name: album.name }),
      I18n.t('albums.share.end_message'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('albums.share.end'),
          style: 'destructive',
          onPress: () =>
            void run('leave', async () => {
              await letGoOfSharedAlbum(sync, album, 'owner');
              goBack();
            }),
        },
      ],
    );
  };

  const copyLink = async () => {
    if (!link) return;
    await Clipboard.setStringAsync(link.url);
    void triggerHaptic('success');
    setCopied(true);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 1600);
  };

  const confirmNewLink = () => {
    Alert.alert(
      I18n.t('shared_ledgers.new_link_title'),
      I18n.t('shared_ledgers.new_link_message'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('shared_ledgers.new_link'),
          onPress: () => void run('link', () => fetchLink(true)),
        },
      ],
    );
  };

  const rows: SplitWithRow[] = share
    ? group.people.map((person): SplitWithRow => {
        const joined = isJoined(person);
        return {
          id: person.id,
          // The user reads as the others see them, and can change that name.
          name: person.isSelf && group.self ? group.self.name : person.name,
          isSelf: person.isSelf,
          caption: person.isSelf
            ? I18n.t('albums.people.me_tag')
            : joined
              ? I18n.t('albums.people.joined')
              : I18n.t('albums.people.left'),
          renamable: person.isSelf && !!group.self,
          removable: !person.isSelf && isOwner && joined,
        };
      })
    : group.people.map(
        (person): SplitWithRow => ({
          id: person.id,
          name: person.name,
          isSelf: person.isSelf,
          caption: person.isSelf ? I18n.t('albums.people.me_tag') : undefined,
          renamable: !person.isSelf,
          removable: !person.isSelf,
        }),
      );

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={I18n.t('albums.people.title')}
      />
      <FormScrollView
        className="flex-1"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          { paddingHorizontal: SETTINGS_HORIZONTAL_PADDING, gap: 16 },
          bottomInset,
        ]}
      >
        {!share ? (
          <Text variant="body" tone="muted" className="px-1">
            {I18n.t('albums.people.offline_intro', { name: album.name })}
          </Text>
        ) : null}

        <View>
          <Text variant="label" tone="muted" className="mb-2.5 px-1">
            {I18n.t('albums.people.split_with')}
          </Text>
          <SplitWithCard
            ref={splitCardRef}
            rows={rows}
            canAdd={!share && offlinePeople.length < MAX_ALBUM_PEOPLE}
            onAdd={share ? undefined : handleAddOfflinePerson}
            onRename={share ? renameSharedPerson : handleRenameOfflinePerson}
            onRemove={(row) => {
              if (!share) {
                handleRemoveOfflinePerson(row);
                return;
              }
              const person = group.people.find((item) => item.id === row.id);
              if (person) confirmRemove(person);
            }}
            onRenameDraftChange={setRenameDraft}
            onAddDraftChange={share ? undefined : setAddDraft}
          />
        </View>

        {!share && splitPresets.length > 0 ? (
          <View>
            <View className="mb-2.5 flex-row items-center justify-between px-1">
              <Text variant="label" tone="muted">
                {I18n.t('albums.people.quick_add_groups')}
              </Text>
              {onOpenFriendGroups ? (
                <Pressable
                  testID="album-people-manage-groups"
                  onPress={onOpenFriendGroups}
                  accessibilityRole="button"
                  hitSlop={8}
                  className="active:opacity-70"
                >
                  <Text variant="caption" className="font-semibold text-primary">
                    {I18n.t('friend_groups.manage')}
                  </Text>
                </Pressable>
              ) : null}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingHorizontal: 2 }}
            >
              {splitPresets.map((preset) => {
                const missing = missingPresetMembers(
                  preset,
                  offlinePeople.map((person) => person.name),
                );
                const applied = missing.length === 0;
                return (
                  <Pressable
                    key={preset.id}
                    testID={`album-people-preset-${preset.id}`}
                    onPress={() => handleApplyPreset(preset.members)}
                    disabled={applied}
                    accessibilityRole="button"
                    accessibilityState={{ selected: applied, disabled: applied }}
                    className={`flex-row items-center gap-1.5 rounded-full border px-3.5 py-2 active:opacity-70 ${
                      applied ? 'border-primary/40 bg-primary/15' : 'border-border/40 bg-card'
                    }`}
                  >
                    <Users size={14} color={applied ? colors.primary : colors.textMuted} />
                    <Text
                      variant="caption"
                      className={
                        applied ? 'font-semibold text-primary' : 'font-medium text-foreground'
                      }
                    >
                      {`${preset.name} · ${preset.members.length}`}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {!share ? (
          <Text variant="caption" tone="muted" className="px-1">
            {I18n.t('albums.people.offline_note')}
          </Text>
        ) : null}

        {share ? (
          <>
            <AlbumSharingCard
              simplify={
                group.self
                  ? {
                      value: simplifies,
                      onChange: (next) => {
                        void triggerHaptic('selection');
                        void setAlbumSimplifyDebts(album.id, next);
                      },
                    }
                  : null
              }
              ownSpending={
                group.self
                  ? {
                      value: !group.self.hidesOwnSpending,
                      onChange: (next) => {
                        void triggerHaptic('selection');
                        void setAlbumOwnSpendingShared(album.id, next);
                      },
                    }
                  : null
              }
              link={
                canInvite
                  ? {
                      url: link?.url ?? null,
                      failed: linkFailed,
                      copied,
                      disabled: busy !== null,
                      onCopy: () => void copyLink(),
                      onNewLink: confirmNewLink,
                      onRetry: () => fetchLink().catch(() => undefined),
                    }
                  : null
              }
            />

            <Button
              variant="secondary"
              onPress={isOwner ? confirmEnd : confirmLeave}
              disabled={busy !== null}
            >
              <View className="flex-row items-center gap-2">
                <LogOut size={16} color={colors.error} />
                <Text className="text-destructive">
                  {I18n.t(isOwner ? 'albums.share.end' : 'albums.share.leave')}
                </Text>
              </View>
            </Button>
          </>
        ) : null}
      </FormScrollView>
    </SettingsPageLayout>
  );
}
