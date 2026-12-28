import React from 'react';
import { Pressable } from 'react-native';

import { triggerHaptic } from '~/services/haptics';

import { Text } from './text';

/** A small button beside a sheet's title, e.g. Clear. */
export function SheetTitleAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 active:opacity-85"
    >
      <Text variant="caption" className="text-primary font-medium">
        {label}
      </Text>
    </Pressable>
  );
}
