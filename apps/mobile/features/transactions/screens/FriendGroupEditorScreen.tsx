import { useNavigation, usePreventRemove } from '@react-navigation/native';
import { Trash2 } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import {
  FormFieldError,
  FormScrollView,
  Input,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useFormValidation,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { SplitWithCard, type SplitWithRow } from '~/features/albums/components/SplitWithCard';
import {
  cleanPresetName,
  MAX_SPLIT_PRESET_MEMBERS,
  parseSplitPresets,
  type PresetMemberError,
  type SplitPresetError,
  withPresetMemberAdded,
  withPresetMemberRenamed,
  withSplitPresetAdded,
  withSplitPresetRemoved,
  withSplitPresetUpdated,
} from '~/features/transactions/lib/splitPresets';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import { newId } from '~/utils/id';

interface FriendGroupEditorScreenProps {
  /** The group to edit; none starts a new one. */
  presetId?: string;
  onBack: () => void;
}

function memberErrorMessage(error: PresetMemberError): string | null {
  if (error === 'taken') return I18n.t('albums.people.name_taken');
  if (error === 'full') {
    return I18n.t('albums.people.limit_reached', { max: MAX_SPLIT_PRESET_MEMBERS });
  }
  return null;
}

function presetErrorMessage(error: SplitPresetError): string {
  switch (error) {
    case 'blank_name':
      return I18n.t('transactions.editor.split.preset_name_required');
    case 'no_members':
      return I18n.t('friend_groups.need_member');
    case 'too_many_members':
      return I18n.t('albums.people.limit_reached', { max: MAX_SPLIT_PRESET_MEMBERS });
    case 'name_taken':
      return I18n.t('transactions.editor.split.preset_name_taken');
  }
}

/**
 * One friend group's name and people. Changes are a draft until Save, so a
 * half-edited group never reaches a split bill; leaving with changes asks first.
 */
export function FriendGroupEditorScreen({ presetId, onBack }: FriendGroupEditorScreenProps) {
  const { settings, editSplitPresets } = useApp();
  const { checkLimit } = useProGate();
  const navigation = useNavigation();
  const colors = useThemeColors();
  const bottomInset = useSettingsBottomNavInset();

  const original = useMemo(
    () =>
      presetId
        ? parseSplitPresets(settings.splitPresetsJson).find((preset) => preset.id === presetId)
        : undefined,
    // The draft is seeded once; later writes (our own save) must not reset it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [presetId],
  );
  const [name, setName] = useState(original?.name ?? '');
  const [members, setMembers] = useState<string[]>(original?.members ?? []);
  const [leaving, setLeaving] = useState(false);
  // A rename still being typed counts: Save can be tapped before it is ended.
  const [renameDraft, setRenameDraft] = useState<{ id: string; name: string } | null>(null);
  // So does a name typed into the add row without pressing Return.
  const [addDraft, setAddDraft] = useState('');
  const renamed = renameDraft
    ? withPresetMemberRenamed(members, renameDraft.id, renameDraft.name)
    : members;
  const afterRename = Array.isArray(renamed) ? renamed : members;
  const added = addDraft.trim() ? withPresetMemberAdded(afterRename, addDraft) : afterRename;
  const draftMembers = Array.isArray(added) ? added : afterRename;

  const dirty =
    cleanPresetName(name) !== (original?.name ?? '') ||
    draftMembers.join('\n') !== (original?.members ?? []).join('\n');
  // Save stays tappable once something changed; a missing name or member is
  // said on tap rather than by a greyed-out button.
  const canSave = dirty;
  const form = useFormValidation();
  const saveErrors = {
    name:
      cleanPresetName(name).length === 0 &&
      I18n.t('transactions.editor.split.preset_name_required'),
    members: draftMembers.length === 0 && I18n.t('friend_groups.need_member'),
  };

  usePreventRemove(dirty && !leaving, ({ data }) => {
    Alert.alert(I18n.t('friend_groups.discard_title'), undefined, [
      { text: I18n.t('common.cancel'), style: 'cancel' },
      {
        text: I18n.t('friend_groups.discard'),
        style: 'destructive',
        onPress: () => navigation.dispatch(data.action),
      },
    ]);
  });

  // Leave only after the render that stops guarding the route.
  useEffect(() => {
    if (leaving) onBack();
  }, [leaving, onBack]);

  const rows: SplitWithRow[] = members.map((member) => ({
    id: member,
    name: member,
    isSelf: false,
    renamable: true,
    removable: true,
  }));

  const showMemberError = (result: string[] | PresetMemberError): result is string[] => {
    if (Array.isArray(result)) return true;
    const message = memberErrorMessage(result);
    if (message) Alert.alert(message);
    return false;
  };

  const handleAdd = (memberName: string): boolean => {
    const next = withPresetMemberAdded(members, memberName);
    if (!showMemberError(next)) return false;
    setMembers(next);
    return true;
  };

  const handleRename = (from: string, to: string) => {
    const next = withPresetMemberRenamed(members, from, to);
    if (showMemberError(next)) setMembers(next);
  };

  const handleRemove = ({ id }: SplitWithRow) => {
    setMembers((current) => current.filter((member) => member !== id));
  };

  const handleSave = () => {
    if (!form.validate(saveErrors)) return;
    const saved = parseSplitPresets(settings.splitPresetsJson);
    const isNew = !original || !saved.some((preset) => preset.id === original.id);
    // A free user keeps editing the groups they have; only another one is Pro.
    if (isNew && !checkLimit('friend_groups', saved.length)) return;
    if (!Array.isArray(renamed) && renamed !== 'blank') {
      showMemberError(renamed);
      return;
    }
    if (!Array.isArray(added) && added !== 'taken') {
      showMemberError(added);
      return;
    }
    const input = { name, members: draftMembers };
    const error = editSplitPresets((presets) =>
      original && presets.some((preset) => preset.id === original.id)
        ? withSplitPresetUpdated(presets, original.id, input)
        : withSplitPresetAdded(presets, { id: original?.id ?? newId(), ...input }),
    );
    if (error) {
      Alert.alert(presetErrorMessage(error));
      return;
    }
    void triggerHaptic('success');
    setLeaving(true);
  };

  const handleDelete = () => {
    if (!original) return;
    Alert.alert(
      I18n.t('transactions.editor.split.preset_delete_title', { name: original.name }),
      I18n.t('transactions.editor.split.preset_delete_message'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('common.delete'),
          style: 'destructive',
          onPress: () => {
            editSplitPresets((presets) => withSplitPresetRemoved(presets, original.id));
            setLeaving(true);
          },
        },
      ],
    );
  };

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={I18n.t(original ? 'friend_groups.edit_title' : 'friend_groups.new_group')}
        rightAccessory={
          <Pressable
            testID="friend-group-save"
            onPress={handleSave}
            disabled={!canSave}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSave }}
            className={cn(
              'h-9 items-center justify-center rounded-full px-3.5 active:opacity-70',
              canSave ? 'bg-primary' : 'bg-secondary opacity-50',
            )}
          >
            <Text
              variant="caption"
              className={cn(
                'font-medium',
                canSave ? 'text-primary-foreground' : 'text-muted-foreground',
              )}
            >
              {I18n.t('common.save')}
            </Text>
          </Pressable>
        }
      />
      <FormScrollView
        form={form}
        className="flex-1"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          { paddingHorizontal: SETTINGS_HORIZONTAL_PADDING, gap: 20 },
          bottomInset,
        ]}
      >
        <Input
          ref={form.field('name')}
          testID="friend-group-name"
          label={I18n.t('friend_groups.name_label')}
          required
          error={form.errorFor(saveErrors.name)}
          value={name}
          onChangeText={setName}
          placeholder={I18n.t('transactions.editor.split.preset_name_placeholder')}
          autoCapitalize="words"
          autoCorrect={false}
          autoFocus={!original}
          returnKeyType="done"
          maxLength={40}
        />

        <View ref={form.field('members')} className="gap-2.5">
          <Text variant="label" tone="muted" className="px-1">
            {I18n.t('friend_groups.members_label')}
          </Text>
          <SplitWithCard
            rows={rows}
            canAdd={members.length < MAX_SPLIT_PRESET_MEMBERS}
            onAdd={handleAdd}
            onRename={handleRename}
            onRemove={handleRemove}
            onRenameDraftChange={setRenameDraft}
            onAddDraftChange={setAddDraft}
          />
          <FormFieldError message={form.errorFor(saveErrors.members)} />
        </View>

        {original ? (
          <Pressable
            testID="friend-group-delete"
            onPress={handleDelete}
            accessibilityRole="button"
            className="flex-row items-center justify-center gap-2 py-3 active:opacity-70"
          >
            <Trash2 size={16} color={colors.error} />
            <Text variant="bodyStrong" className="text-destructive">
              {I18n.t('friend_groups.delete')}
            </Text>
          </Pressable>
        ) : null}
      </FormScrollView>
    </SettingsPageLayout>
  );
}
