import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, View } from 'react-native';

import { Text } from '~/components/ui/text';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

export type AssetsTab = 'accounts' | 'investments' | 'goals' | 'items';

interface AssetsTabBarProps {
  active: AssetsTab;
  onChange: (tab: AssetsTab) => void;
  tabs: { value: AssetsTab; label: string }[];
}

/** How much of the tab before the chosen one stays in view. */
const PEEK = 48;

/** Underline tab bar that switches the assets page between its sub-tabs. */
export function AssetsTabBar({ active, onChange, tabs }: AssetsTabBarProps) {
  const themeColors = useThemeColors();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offsets = useRef<Partial<Record<AssetsTab, number>>>({});
  // The row is wider than its place beside the buttons: bring the chosen tab in,
  // with an edge of the one before it, so both neighbours can be seen to exist.
  useEffect(() => {
    const x = offsets.current[active];
    if (x !== undefined) scrollRef.current?.scrollTo({ x: Math.max(0, x - PEEK), animated: true });
  }, [active]);

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      className="flex-1"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 18, paddingHorizontal: 20, paddingTop: 8 }}
    >
      {tabs.map((tab) => {
        const isActive = tab.value === active;
        return (
          <Pressable
            key={tab.value}
            onLayout={(event) => {
              offsets.current[tab.value] = event.nativeEvent.layout.x;
            }}
            onPress={() => {
              if (isActive) return;
              void triggerHaptic('selection');
              onChange(tab.value);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            className="pb-2"
          >
            <Text
              variant="subheading"
              className={cn(
                'tracking-tight',
                isActive ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {tab.label}
            </Text>
            <View
              className="h-0.5 mt-1.5 rounded-full"
              style={{ backgroundColor: isActive ? themeColors.primary : 'transparent' }}
            />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
