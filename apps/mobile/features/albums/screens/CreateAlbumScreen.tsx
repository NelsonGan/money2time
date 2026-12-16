import { Image } from 'expo-image';
import { ChevronRight, ImageIcon, Users, X } from 'lucide-react-native';
import { type ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import {
  Card,
  FatButton,
  FormScrollView,
  Input,
  SettingsHeader,
  Text,
  useFormValidation,
} from '~/components/ui';
import { CategoryIconField } from '~/components/ui/CategoryIconField';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { useCloudSync } from '~/features/cloudSync/CloudSyncContext';
import { SignInGate, useSignedIn } from '~/features/cloudSync/components/SignInGate';
import { sharedAlbumFor } from '~/features/cloudSync/services/sharedLedgerStore';
import type { CategoryIconPickerSession } from '~/features/settings/lib/categoryIconPickerBridge';
import { missingPresetMembers, parseSplitPresets } from '~/features/transactions/lib/splitPresets';
import { useSelfPerson } from '~/hooks/useSelfPerson';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { pickLibraryImage } from '~/services/libraryImagePicker';
import { deleteAlbumCover, getAlbumCoverUri, saveAlbumCover } from '~/services/userAssets';
import type { AlbumLocation, AlbumPerson } from '~/types';
import { getErrorMessage } from '~/utils/errorHandling';
import { newId } from '~/utils/id';

import { AlbumDateRangeFields } from '../components/AlbumDateRangeFields';
import { AlbumLocationField } from '../components/AlbumLocationField';
import { AlbumMonthPicker } from '../components/AlbumMonthPicker';
import { AlbumSharingCard } from '../components/AlbumSharingCard';
import { SplitWithCard, type SplitWithRow } from '../components/SplitWithCard';
import { useAlbumScope } from '../hooks/useAlbumGroup';
import { useSharedAlbumsAllowed } from '../hooks/useSharedAlbumsAllowed';
import { albumSharingMessage, peopleEditMessage } from '../lib/albumMessages';
import {
  MAX_ALBUM_PEOPLE,
  withPersonAdded,
  withPersonRemoved,
  withPersonRenamed,
  withPresetPeopleAdded,
} from '../lib/albumPeople';
import { albumIconAfterLocationChange } from '../lib/flagEmoji';

interface CreateAlbumScreenProps {
  /**
   * New Group (the Albums page's Groups tab): the album is shared as it is
   * made. Otherwise New Album, one of the user's own.
   */
  group?: boolean;
  initialTransactionIds?: string[];
  onClose: () => void;
  onCreated: (albumId: string) => void;
  onOpenIconPicker: (session: CategoryIconPickerSession) => void;
}

export function CreateAlbumScreen({
  group = false,
  initialTransactionIds,
  onClose,
  onCreated,
  onOpenIconPicker,
}: CreateAlbumScreenProps) {
  const { settings, createAlbum, deleteAlbum, setAlbumSimplifyDebts } = useApp();
  const sync = useCloudSync();
  const me = useSelfPerson();
  // A group is free and needs only an account: asked for in the form.
  const signedIn = useSignedIn();
  // `canShare` holds `canSplit`: only a ledger an album can be split in shares one.
  const { canSplit, canShare } = useAlbumScope();
  const splitPresets = useMemo(
    () => parseSplitPresets(settings.splitPresetsJson),
    [settings.splitPresetsJson],
  );
  // New Group is offered only to users on the shared-albums rollout; anyone
  // can still join a group from a link.
  const rolledOut = useSharedAlbumsAllowed();
  const shareOffered = canShare && rolledOut;
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [coverPath, setCoverPath] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [offlinePeople, setOfflinePeople] = useState<AlbumPerson[]>([]);
  // Create can be tapped mid-edit: a rename or a typed name it has not ended yet.
  const [renameDraft, setRenameDraft] = useState<{ id: string; name: string } | null>(null);
  const [addDraft, setAddDraft] = useState('');
  // A group only holds bills made in it, so it starts empty.
  const [selectedIds, setSelectedIds] = useState<string[]>(
    group ? [] : (initialTransactionIds ?? []),
  );
  const [location, setLocation] = useState<AlbumLocation | null>(null);
  // A place gives the album its country's flag as its icon, unless the user
  // picked another; it stays removable with the icon field's ×.
  const handleChangeLocation = useCallback(
    (next: AlbumLocation | null) => {
      setIcon((current) =>
        albumIconAfterLocationChange(current, location?.countryCode, next?.countryCode),
      );
      setLocation(next);
    },
    [location],
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  // A group is a shared album, chosen by where it is made and never later.
  // It is made only once an account is signed in, and only while groups are
  // offered (that can change while this screen is open: flags reload, the
  // ledger changes).
  const share = group && shareOffered && signedIn;
  // New Group can no longer make one (flags reloaded, the ledger changed,
  // Cloud Sync went off): the form closes rather than sit with a dead Create.
  const closedRef = useRef(false);
  useEffect(() => {
    if (!group || shareOffered || closedRef.current) return;
    closedRef.current = true;
    onClose();
  }, [group, onClose, shareOffered]);
  // Signed out, Create brings the sign-in at the foot of the form into view.
  const scrollRef = useRef<ComponentRef<typeof FormScrollView>>(null);
  // A shared album starts simplified (the Worker makes it so); off is the choice.
  const [simplify, setSimplify] = useState(true);
  const [saving, setSaving] = useState(false);

  const coverUri = useMemo(() => getAlbumCoverUri(coverPath), [coverPath]);
  // Skip a uri that failed to load natively; see CategoryEmoji for why.
  const [brokenCoverUri, setBrokenCoverUri] = useState<string | null>(null);
  const effectiveCoverUri = coverUri !== brokenCoverUri ? coverUri : null;
  const form = useFormValidation();
  const nameError = name.trim().length === 0 && I18n.t('form_errors.name_required');
  // Not a missing field: a group that can no longer be made (flags reloaded,
  // Cloud Sync went off) closes the form, so Create just waits for that.
  const groupUnavailable = group && !shareOffered;

  const pickCover = useCallback(async () => {
    void triggerHaptic('selection');
    await pickLibraryImage(
      (uri) => {
        const previous = coverPath;
        const relativePath = saveAlbumCover(uri);
        setCoverPath(relativePath);
        if (previous) deleteAlbumCover(previous);
      },
      {
        aspect: [3, 2],
        kind: 'cover',
        permissionAlert: {
          title: I18n.t('albums.cover_permission_title'),
          message: I18n.t('albums.cover_permission_body'),
        },
      },
    );
  }, [coverPath]);

  /** The people with any rename or typed name still in progress, as Create sees them. */
  const peopleToSave = (): AlbumPerson[] => {
    let people = offlinePeople;
    if (renameDraft) {
      const renamed = withPersonRenamed(people, renameDraft.id, renameDraft.name);
      if (typeof renamed !== 'string') people = renamed;
    }
    if (addDraft.trim()) {
      const added = withPersonAdded(people, addDraft, newId());
      if (typeof added !== 'string') people = added;
    }
    return people;
  };

  const handleSave = async () => {
    if (saving) return;
    if (!form.validate({ name: nameError })) return;
    if (groupUnavailable) return;
    if (group && !share) {
      void triggerHaptic('warning');
      scrollRef.current?.scrollToEnd({ animated: true });
      return;
    }
    let albumId: string;
    try {
      albumId = createAlbum({
        name: name.trim(),
        coverPhotoUri: coverPath,
        // '' (none) is kept: a flag the user removed is not filled in again.
        icon,
        startDate,
        endDate,
        // A group only holds bills made in it, so it starts empty.
        transactionIds: group ? [] : selectedIds,
        location,
        splitWith: group ? undefined : peopleToSave(),
      });
    } catch (error) {
      Alert.alert(I18n.t('errors.generic_operation_failed'), getErrorMessage(error));
      return;
    }
    if (share) {
      setSaving(true);
      try {
        await sync.shareAlbum({ id: albumId, name: name.trim() });
        if (!simplify) await setAlbumSimplifyDebts(albumId, false);
      } catch (error) {
        Alert.alert(albumSharingMessage(error));
        // Shared but not finished (the join or Simplify failed): it stays a
        // group. A failed join is tried again by the next `syncAlbumGroups`
        // (launch, a ledger opening, every applied sync), which puts an owner
        // missing from the group's list back on it.
        if (!sharedAlbumFor(albumId)) {
          // Never shared: New Group makes no plain album. It is taken back
          // and the form stays open, every field kept, to try again. Deleting
          // it deletes its cover file, so the form keeps a copy of its own.
          const kept = coverUri ? saveAlbumCover(coverUri) : null;
          deleteAlbum(albumId);
          setCoverPath(kept);
          setSaving(false);
          return;
        }
      }
    }
    onCreated(albumId);
  };

  if (pickerOpen) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <TabletContentContainer style={{ flex: 1 }}>
          {/* Compact header — keeps the month pager close to the title */}
          <View className="flex-row items-center gap-2 px-3 pb-0.5 pt-1.5">
            <Pressable
              onPress={() => setPickerOpen(false)}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.close')}
              className="h-9 w-9 items-center justify-center rounded-full border border-border/30 bg-card"
            >
              <X size={18} color={themeColors.textMuted} />
            </Pressable>
            <View className="flex-1">
              <Text variant="bodyStrong" numberOfLines={1}>
                {I18n.t('albums.select_transactions')}
              </Text>
              <Text variant="label" tone="muted">
                {I18n.t('albums.transactions_selected', { count: selectedIds.length })}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                setPickerOpen(false);
              }}
              accessibilityRole="button"
              className="rounded-full bg-primary px-4 py-2"
            >
              <Text variant="caption" className="text-white">
                {I18n.t('common.done')}
              </Text>
            </Pressable>
          </View>
          <AlbumMonthPicker selectedIds={selectedIds} onChange={setSelectedIds} />
        </TabletContentContainer>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TabletContentContainer style={{ flex: 1 }}>
        <SettingsHeader
          className="px-5 pt-5 pb-3"
          title={I18n.t(group ? 'albums.groups.create_title' : 'albums.create_title')}
          onBack={onClose}
        />

        <FormScrollView
          ref={scrollRef}
          form={form}
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          // The name field keeps the keyboard up; a scroll puts it away.
          keyboardDismissMode="on-drag"
        >
          {/* Full-bleed cover picker */}
          <Pressable
            onPress={pickCover}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('albums.add_cover')}
            className="overflow-hidden border-b border-border/40 bg-secondary/40"
            style={{ aspectRatio: 3 / 2, width: '100%' }}
          >
            {effectiveCoverUri ? (
              <Image
                {...REPLAY_PRIVATE}
                source={{ uri: effectiveCoverUri }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                transition={120}
                onError={() => setBrokenCoverUri(effectiveCoverUri)}
              />
            ) : (
              <View className="flex-1 items-center justify-center gap-2">
                <ImageIcon size={30} color={themeColors.textMuted} />
                <Text variant="caption" tone="muted">
                  {I18n.t('albums.add_cover')}
                </Text>
              </View>
            )}
          </Pressable>

          <View className="px-5 pt-5">
            {/* Icon and name share a row, as in the category and goal
                editors: the icon is the album's line in the category lists. */}
            <View className="flex-row items-end gap-3">
              <CategoryIconField
                label={null}
                value={icon}
                onChange={setIcon}
                onOpenIconPicker={onOpenIconPicker}
              />
              <View className="flex-1">
                <Input
                  ref={form.field('name')}
                  label={I18n.t(group ? 'albums.groups.name_label' : 'albums.name_label')}
                  required
                  error={form.errorFor(nameError)}
                  placeholder={I18n.t(
                    group ? 'albums.groups.name_placeholder' : 'albums.name_placeholder',
                  )}
                  value={name}
                  onChangeText={setName}
                  style={{ height: 'auto' }}
                />
              </View>
            </View>

            <Text variant="label" tone="muted" className="mb-2 mt-5 px-1">
              {I18n.t('albums.dates_optional')}
            </Text>
            <AlbumDateRangeFields
              startDate={startDate}
              endDate={endDate}
              onChangeStart={setStartDate}
              onChangeEnd={setEndDate}
            />

            <AlbumLocationField location={location} onChange={handleChangeLocation} />

            {/* A group starts empty: it only holds bills made in it. */}
            {group ? null : (
              <>
                <Pressable
                  onPress={() => {
                    void triggerHaptic('selection');
                    setPickerOpen(true);
                  }}
                  accessibilityRole="button"
                  className="mt-5 flex-row items-center justify-between rounded-2xl border border-border/40 bg-card px-4 py-3.5"
                >
                  <View className="flex-1 pr-3">
                    <Text variant="bodyStrong">{I18n.t('albums.select_transactions')}</Text>
                    <Text variant="caption" tone="muted" className="mt-0.5">
                      {I18n.t('albums.transactions_selected', { count: selectedIds.length })}
                    </Text>
                  </View>
                  <ChevronRight size={20} color={themeColors.textMuted} />
                </Pressable>

                {canSplit ? (
                  <View className="mt-5 gap-2.5">
                    <Text variant="label" tone="muted" className="px-1">
                      {I18n.t('albums.people.split_with_optional')}
                    </Text>
                    <SplitWithCard
                      rows={[
                        {
                          id: null,
                          name: me.name,
                          isSelf: true,
                          caption: I18n.t('albums.people.me_tag'),
                          renamable: false,
                          removable: false,
                        },
                        ...offlinePeople.map(
                          (person): SplitWithRow => ({
                            id: person.id,
                            name: person.name,
                            isSelf: false,
                            renamable: true,
                            removable: true,
                          }),
                        ),
                      ]}
                      canAdd={offlinePeople.length < MAX_ALBUM_PEOPLE}
                      onAdd={(personName) => {
                        const result = withPersonAdded(offlinePeople, personName, newId());
                        if (typeof result === 'string') {
                          const msg = peopleEditMessage(result);
                          if (msg) Alert.alert(msg);
                          return false;
                        }
                        setOfflinePeople(result);
                        return true;
                      }}
                      onRename={(id, nextName) => {
                        const result = withPersonRenamed(offlinePeople, id, nextName);
                        if (typeof result === 'string') {
                          const msg = peopleEditMessage(result);
                          if (msg) Alert.alert(msg);
                          return;
                        }
                        setOfflinePeople(result);
                      }}
                      onRemove={(row) => {
                        if (!row.id) return;
                        setOfflinePeople((prev) => withPersonRemoved(prev, row.id!));
                      }}
                      onRenameDraftChange={setRenameDraft}
                      onAddDraftChange={setAddDraft}
                    />
                    {splitPresets.length > 0 ? (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 8, paddingTop: 2 }}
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
                              onPress={() => {
                                if (applied) return;
                                void triggerHaptic('selection');
                                // All or nothing, as on the album's People page.
                                const result = withPresetPeopleAdded(
                                  offlinePeople,
                                  missing.map((memberName) => ({ id: newId(), name: memberName })),
                                );
                                if (typeof result === 'string') {
                                  const msg = peopleEditMessage(result);
                                  if (msg) Alert.alert(msg);
                                  return;
                                }
                                setOfflinePeople(result);
                              }}
                              disabled={applied}
                              accessibilityRole="button"
                              accessibilityState={{ selected: applied, disabled: applied }}
                              className={`flex-row items-center gap-1.5 rounded-full border px-3 py-1.5 active:opacity-70 ${
                                applied
                                  ? 'border-primary/40 bg-primary/15'
                                  : 'border-border/40 bg-card'
                              }`}
                            >
                              <Users
                                size={13}
                                color={applied ? themeColors.primary : themeColors.textMuted}
                              />
                              <Text
                                variant="caption"
                                className={
                                  applied
                                    ? 'font-semibold text-primary'
                                    : 'font-medium text-foreground'
                                }
                              >
                                {`${preset.name} · ${preset.members.length}`}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    ) : null}
                  </View>
                ) : null}
              </>
            )}

            {group ? (
              <View className="mt-5 gap-5">
                <AlbumSharingCard
                  simplify={{
                    value: simplify,
                    onChange: (next) => {
                      void triggerHaptic('selection');
                      setSimplify(next);
                    },
                  }}
                />
                {/* A group needs an account: the sign-in, until there is one. */}
                {signedIn ? null : (
                  <Card className="p-4">
                    <SignInGate prompt={I18n.t('albums.groups.sign_in')} />
                  </Card>
                )}
              </View>
            ) : null}
          </View>
        </FormScrollView>

        <View
          className="border-t border-border/30 bg-background px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          <FatButton
            label={I18n.t('albums.create')}
            onPress={() => void handleSave()}
            disabled={groupUnavailable}
            loading={saving}
            // A failed save buzzes its own warning instead.
            haptic={(group && !share) || nameError ? 'none' : 'success'}
          />
        </View>
      </TabletContentContainer>
    </View>
  );
}
