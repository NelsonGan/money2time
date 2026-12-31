import { SlidersHorizontal, Users } from 'lucide-react-native';
import React, { useCallback, useEffect } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { SETTINGS_HORIZONTAL_PADDING, Text } from '~/components/ui';
import { springPresets } from '~/constants/motion';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

export type AlbumSettingsTab = 'details' | 'people';

const TABS = [
  { key: 'details', icon: SlidersHorizontal, label: 'albums.settings.details' },
  { key: 'people', icon: Users, label: 'albums.people.title' },
] as const;

/** The track's padding on each side. */
const TRACK_INSET = 4;

interface AlbumSettingsTabsProps {
  value: AlbumSettingsTab;
  onChange: (tab: AlbumSettingsTab) => void;
  /** How many are in the album, the user included; hidden while it is only them. */
  peopleCount: number;
}

/** Details | People, over the album's Settings: a raised pill slides to the open one. */
export function AlbumSettingsTabs({ value, onChange, peopleCount }: AlbumSettingsTabsProps) {
  const colors = useThemeColors();
  // The lighter surface is the raised one, and which that is turns with the theme.
  const night = useResolvedTheme() === 'dark';
  const activeIndex = TABS.findIndex((tab) => tab.key === value);
  const tabWidth = useSharedValue(0);
  const position = useSharedValue(activeIndex);

  useEffect(() => {
    position.value = withSpring(activeIndex, springPresets.snappy);
  }, [activeIndex, position]);

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      tabWidth.value = (event.nativeEvent.layout.width - TRACK_INSET * 2) / TABS.length;
    },
    [tabWidth],
  );

  const pillStyle = useAnimatedStyle(() => ({
    width: tabWidth.value,
    transform: [{ translateX: position.value * tabWidth.value }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      onLayout={handleLayout}
      className={`mb-4 flex-row rounded-full ${night ? 'bg-card' : 'bg-secondary'}`}
      style={{ marginHorizontal: SETTINGS_HORIZONTAL_PADDING, padding: TRACK_INSET }}
    >
      <Animated.View
        className={`absolute rounded-full border border-border/20 shadow-soft ${
          night ? 'bg-secondary' : 'bg-card'
        }`}
        style={[{ top: TRACK_INSET, bottom: TRACK_INSET, left: TRACK_INSET }, pillStyle]}
      />
      {TABS.map(({ key, icon: Icon, label }) => {
        const active = key === value;
        return (
          <Pressable
            key={key}
            testID={`album-settings-tab-${key}`}
            onPress={() => {
              if (active) return;
              void triggerHaptic('selection');
              onChange(key);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            className="min-h-[46px] flex-1 flex-row items-center justify-center gap-2 px-3 active:opacity-70"
          >
            <Icon
              size={17}
              strokeWidth={active ? 2.4 : 2}
              color={active ? colors.primary : colors.textMuted}
            />
            <Text
              variant="bodyStrong"
              numberOfLines={1}
              className={`shrink ${active ? 'text-primary' : 'text-muted-foreground'}`}
            >
              {I18n.t(label)}
            </Text>
            {key === 'people' && peopleCount > 1 ? (
              <View
                className={`min-w-[22px] items-center rounded-full px-1.5 py-0.5 ${
                  active ? 'bg-primary/15' : 'bg-border/40'
                }`}
              >
                <Text variant="label" className={active ? 'text-primary' : 'text-muted-foreground'}>
                  {peopleCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
