import { Plus } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { AlbumLineIcon } from '~/features/albums/components/AlbumLineIcon';
import { money } from '~/features/budget/lib/format';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';

interface ShowcaseProps {
  width: number;
}

// The showcases draw the real screens in miniature, with the app's own copy.
// Person names are sample data, the same in every language.

interface SampleGroup {
  name: string;
  icon: string;
  tint: 'sky' | 'lavender';
  people: readonly string[];
  spent: number;
}

/** A group's card on the Groups tab: name, its people, what was spent. */
function MiniGroupCard({ group }: { group: SampleGroup }) {
  const colors = useThemeColors();
  const { settings } = useApp();
  return (
    <View
      className="overflow-hidden rounded-2xl border border-border/40"
      style={{ backgroundColor: withColorAlpha(colors[group.tint], 0.3) }}
    >
      <View className="h-5" />
      <View
        className="flex-row items-center gap-2.5 px-3 py-2"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      >
        <View className="h-7 w-7 items-center justify-center rounded-full border border-white/80 bg-white/90">
          <AlbumLineIcon album={{ name: group.name, icon: group.icon }} size={18} />
        </View>
        <View className="min-w-0 flex-1">
          <Text variant="caption" numberOfLines={1} className="font-semibold text-white">
            {group.name}
          </Text>
          <Text variant="caption" numberOfLines={1} className="text-white/80">
            {money(group.spent, settings)}
          </Text>
        </View>
        <View className="flex-row items-center">
          {group.people.map((name, index) => (
            <View
              key={name}
              style={{ marginLeft: index === 0 ? 0 : -6 }}
              className="rounded-full border-2 border-black/40 bg-card"
            >
              <PersonAvatar name={name} partyKey={debtPartyKey(name)} size={18} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/** The Albums page with its new Groups tab open: the three tabs, the + that
 *  starts a group there, and two groups shared with friends. */
export function GroupsTabShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const groups: SampleGroup[] = [
    {
      name: I18n.t('news.showcase.album_trip'),
      icon: 'plane',
      tint: 'sky',
      people: ['Aisha', 'Ben', 'Chen'],
      spent: 1284.6,
    },
    {
      name: I18n.t('news.showcase.album_celebration'),
      icon: '🎂',
      tint: 'lavender',
      people: ['Dana', 'Eli'],
      spent: 320,
    },
  ];
  const tabs = [
    { key: 'albums', label: I18n.t('albums.title') },
    { key: 'groups', label: I18n.t('albums.tab_groups') },
    { key: 'map', label: I18n.t('albums.tab_map') },
  ];
  return (
    <View
      className="gap-2 rounded-[20px] border border-border/30 bg-background p-3"
      style={{ width }}
    >
      <View className="flex-row items-center">
        <View className="min-w-0 flex-1 flex-row items-end gap-3.5">
          {tabs.map((tab) => {
            const active = tab.key === 'groups';
            return (
              <View key={tab.key} className="shrink">
                <Text
                  numberOfLines={1}
                  className={
                    active
                      ? 'text-[15px] font-bold text-foreground'
                      : 'text-[15px] font-semibold text-muted-foreground'
                  }
                >
                  {tab.label}
                </Text>
                <View
                  className="mt-1 h-0.5 rounded-full"
                  style={{ backgroundColor: active ? colors.primary : 'transparent' }}
                />
              </View>
            );
          })}
        </View>
        <View className="h-7 w-7 items-center justify-center rounded-full bg-primary">
          <Plus size={16} color="#fff" strokeWidth={2.6} />
        </View>
      </View>
      {groups.map((group) => (
        <MiniGroupCard key={group.name} group={group} />
      ))}
    </View>
  );
}
