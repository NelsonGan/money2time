import { Pencil, Plus, X } from 'lucide-react-native';
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Card, Input, Text } from '~/components/ui';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { useSelfPerson } from '~/hooks/useSelfPerson';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { cleanPersonName } from '../lib/albumPeople';

/** A person in the list. */
export interface SplitWithRow {
  /** The member's id; null for the user in an offline album or before their member is written. */
  id: string | null;
  name: string;
  isSelf: boolean;
  /** A muted line under the name (You, Joined, Left). */
  caption?: string;
  renamable: boolean;
  removable: boolean;
}

interface SplitWithCardProps {
  rows: readonly SplitWithRow[];
  /** Whether another person can be typed and added inline (offline albums). */
  canAdd?: boolean;
  /** Adds a person by name; returns true when added so the field clears. */
  onAdd?: (name: string) => boolean;
  /** A row's new name, already cleaned and different from the old one. */
  onRename: (id: string, name: string) => void;
  onRemove: (row: SplitWithRow) => void;
  /**
   * The name being typed into a row, or null when none is. For a form that
   * saves with a button: a tap on it does not end the rename first.
   */
  onRenameDraftChange?: (draft: { id: string; name: string } | null) => void;
  /** The name typed into the add row and not yet added, for the same reason. */
  onAddDraftChange?: (name: string) => void;
  /** Rows of a SettingsRowGroup, under its others, instead of a card of their own. */
  inGroup?: boolean;
  /** A last row under the people, such as the invite link. */
  footer?: React.ReactNode;
}

export interface SplitWithCardHandle {
  /** Drops any active rename or add-row draft without firing `onRename` on trailing blur. */
  clearDrafts: () => void;
}

/**
 * The people an album is split with: the user first, then everyone else, with
 * an inline add row for offline albums. A renamable name is edited in place
 * (Return or blur keeps it), and the × removes.
 */
export const SplitWithCard = forwardRef<SplitWithCardHandle, SplitWithCardProps>(
  function SplitWithCardImpl(
    {
      rows,
      canAdd = false,
      onAdd,
      onRename,
      onRemove,
      onRenameDraftChange,
      onAddDraftChange,
      footer,
      inGroup = false,
    },
    ref,
  ) {
    const colors = useThemeColors();
    const selfAvatarUri = useSelfPerson().avatarUri;
    const [newName, setNewName] = useState('');
    const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null);
    const renamingRef = useRef<{ id: string; name: string } | null>(null);
    renamingRef.current = renaming;
    useEffect(() => onRenameDraftChange?.(renaming), [onRenameDraftChange, renaming]);
    useEffect(() => onAddDraftChange?.(newName), [onAddDraftChange, newName]);
    // Once the list is at capacity the add row unmounts: drop any typed draft
    // so callers tracking `onAddDraftChange` never see an unreachable draft.
    useEffect(() => {
      if (!canAdd && newName) setNewName('');
    }, [canAdd, newName]);
    useImperativeHandle(
      ref,
      () => ({
        clearDrafts: () => {
          renamingRef.current = null;
          setRenaming(null);
          setNewName('');
        },
      }),
      [],
    );

    const add = () => {
      if (!onAdd || !newName.trim()) return;
      void triggerHaptic('selection');
      if (onAdd(newName)) setNewName('');
    };

    const endRename = () => {
      const active = renamingRef.current;
      if (!active) return;
      renamingRef.current = null;
      setRenaming(null);
      const name = cleanPersonName(active.name);
      const current = rows.find((row) => row.id === active.id)?.name;
      if (name && name !== current) onRename(active.id, name);
    };

    const content = (
      <>
        {rows.map((row, index) => {
          const editing = renaming !== null && renaming.id === row.id;
          return (
            <View
              key={row.id ?? 'me'}
              className={`flex-row items-center gap-3 px-4 py-3 ${index > 0 || inGroup ? 'border-t border-border/15' : ''}`}
            >
              <PersonAvatar
                name={row.name}
                partyKey={row.isSelf ? null : debtPartyKey(row.name)}
                size={38}
                imageUri={row.isSelf ? selfAvatarUri : null}
              />
              {editing ? (
                <View className="flex-1">
                  <Input
                    testID="album-person-rename"
                    value={renaming.name}
                    onChangeText={(text) => setRenaming({ id: renaming.id, name: text })}
                    autoFocus
                    selectTextOnFocus
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={endRename}
                    onBlur={endRename}
                  />
                </View>
              ) : (
                <Pressable
                  className="flex-1"
                  disabled={!row.id || !row.renamable}
                  onPress={() => row.id && setRenaming({ id: row.id, name: row.name })}
                  accessibilityRole={row.id && row.renamable ? 'button' : 'text'}
                >
                  <Text variant="bodyStrong" numberOfLines={1}>
                    {row.name}
                  </Text>
                  {row.caption ? (
                    <Text variant="caption" tone="muted">
                      {row.caption}
                    </Text>
                  ) : null}
                </Pressable>
              )}
              {row.id && row.renamable && !row.removable && !editing ? (
                <Pressable
                  onPress={() => row.id && setRenaming({ id: row.id, name: row.name })}
                  accessibilityRole="button"
                  accessibilityLabel={`${I18n.t('common.edit')} ${row.name}`}
                  hitSlop={8}
                  className="h-8 w-8 items-center justify-center active:opacity-70"
                >
                  <Pencil size={16} color={colors.textMuted} />
                </Pressable>
              ) : null}
              {row.removable && !editing ? (
                <Pressable
                  onPress={() => {
                    void triggerHaptic('warning');
                    onRemove(row);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${I18n.t('common.remove')} ${row.name}`}
                  hitSlop={8}
                  className="h-8 w-8 items-center justify-center rounded-full bg-secondary/50 active:opacity-70"
                >
                  <X size={15} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>
          );
        })}
        {canAdd && onAdd ? (
          <View className="flex-row items-center gap-3 border-t border-border/15 px-4 py-2.5">
            <View className="h-[38px] w-[38px] items-center justify-center rounded-full bg-primary/15">
              <Plus size={18} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Input
                testID="album-person-name"
                value={newName}
                onChangeText={setNewName}
                placeholder={I18n.t('albums.people.add_person')}
                returnKeyType="done"
                autoCapitalize="words"
                autoCorrect={false}
                onSubmitEditing={add}
                className="border-0 bg-transparent px-0"
              />
            </View>
            {newName.trim().length > 0 ? (
              <Pressable
                testID="album-person-add"
                onPress={add}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('albums.people.add_action')}
                hitSlop={8}
                className="rounded-full bg-primary/15 px-3 py-1.5 active:opacity-70"
              >
                <Text variant="caption" className="font-semibold text-primary">
                  {I18n.t('albums.people.add_action')}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {footer}
      </>
    );
    return inGroup ? (
      <View className="-mx-4">{content}</View>
    ) : (
      <Card className="overflow-hidden p-0">{content}</Card>
    );
  },
);
