import { ChevronRight, Plus, Users } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import {
  Card,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { parseSplitPresets } from '~/features/transactions/lib/splitPresets';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/** How many initials a group's card shows before the rest fold into "+n". */
const AVATARS_SHOWN = 6;
const AVATAR_SIZE = 32;

interface FriendGroupsScreenProps {
  onBack: () => void;
  /** Opens the editor: a group's id, or none for a new group. */
  onOpenGroup: (presetId?: string) => void;
}

/**
 * The saved friend groups (split presets) in one place: each group's people at
 * a glance, a tap to edit one, and a new group. The Split Bill page and an
 * album's People page add a group in one tap; this is where they are changed.
 */
export function FriendGroupsScreen({ onBack, onOpenGroup }: FriendGroupsScreenProps) {
  const { settings } = useApp();
  const colors = useThemeColors();
  const { checkLimit } = useProGate();
  const bottomInset = useSettingsBottomNavInset();
  const presets = useMemo(
    () => parseSplitPresets(settings.splitPresetsJson),
    [settings.splitPresetsJson],
  );

  const openNew = () => {
    if (!checkLimit('friend_groups', presets.length)) return;
    void triggerHaptic('selection');
    onOpenGroup();
  };

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={I18n.t('friend_groups.title')}
      />
      <ScrollView
        className="flex-1"
        contentContainerStyle={[
          { paddingHorizontal: SETTINGS_HORIZONTAL_PADDING, gap: 12 },
          bottomInset,
        ]}
      >
        <Text variant="caption" tone="muted" className="px-1 pb-1">
          {I18n.t('friend_groups.intro')}
        </Text>

        {presets.length === 0 ? (
          <Card className="items-center gap-2 px-6 py-8">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-primary/15">
              <Users size={22} color={colors.primary} />
            </View>
            <Text variant="bodyStrong" className="text-center">
              {I18n.t('friend_groups.empty_title')}
            </Text>
            <Text variant="caption" tone="muted" className="text-center">
              {I18n.t('friend_groups.empty_message')}
            </Text>
          </Card>
        ) : (
          presets.map((preset) => {
            const extra = preset.members.length - AVATARS_SHOWN;
            return (
              <Pressable
                key={preset.id}
                testID={`friend-group-${preset.id}`}
                onPress={() => {
                  void triggerHaptic('selection');
                  onOpenGroup(preset.id);
                }}
                accessibilityRole="button"
                accessibilityLabel={`${preset.name}, ${preset.members.join(', ')}`}
                className="active:opacity-70"
              >
                <Card className="flex-row items-center gap-3 px-4 py-4">
                  <View className="min-w-0 flex-1 gap-2">
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {preset.name}
                    </Text>
                    <View className="flex-row items-center">
                      {preset.members.slice(0, AVATARS_SHOWN).map((member, index) => (
                        <View
                          key={member}
                          className="rounded-full border-2 border-card"
                          style={{ marginLeft: index === 0 ? 0 : -8 }}
                        >
                          <PersonAvatar
                            name={member}
                            partyKey={debtPartyKey(member)}
                            size={AVATAR_SIZE}
                          />
                        </View>
                      ))}
                      {extra > 0 ? (
                        <View
                          className="items-center justify-center rounded-full border-2 border-card bg-secondary"
                          style={{
                            marginLeft: -8,
                            width: AVATAR_SIZE + 4,
                            height: AVATAR_SIZE + 4,
                          }}
                        >
                          <Text variant="caption" tone="muted" className="font-semibold">
                            {`+${extra}`}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text variant="caption" tone="muted" numberOfLines={2}>
                      {preset.members.join(', ')}
                    </Text>
                  </View>
                  <ChevronRight size={18} color={colors.textMuted} />
                </Card>
              </Pressable>
            );
          })
        )}

        <Pressable
          testID="friend-group-new"
          onPress={openNew}
          accessibilityRole="button"
          className="mt-1 flex-row items-center justify-center gap-2 rounded-2xl bg-primary/15 py-3.5 active:opacity-70"
        >
          <Plus size={18} color={colors.primary} />
          <Text variant="bodyStrong" className="text-primary">
            {I18n.t('friend_groups.new_group')}
          </Text>
        </Pressable>
      </ScrollView>
    </SettingsPageLayout>
  );
}
