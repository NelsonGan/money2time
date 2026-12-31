import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { weekdayName } from '~/features/settings/lib/recurringCadence';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

/** The days of the week as seven buttons, from the day the user's week starts on. */
export function WeekdayPicker({
  selected,
  weekStartsOn,
  onToggle,
}: {
  selected: readonly number[];
  weekStartsOn: number;
  /** 0 for Sunday. */
  onToggle: (day: number) => void;
}) {
  return (
    <View className="flex-row justify-between px-4 pb-3">
      {[0, 1, 2, 3, 4, 5, 6].map((offset) => {
        const day = (weekStartsOn + offset) % 7;
        const isSelected = selected.includes(day);
        return (
          <Pressable
            key={day}
            onPress={() => {
              void triggerHaptic('selection');
              onToggle(day);
            }}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={weekdayName(day, 'long')}
            hitSlop={{ top: 6, bottom: 6, left: 3, right: 3 }}
            testID={`weekday-${day}`}
            className="active:opacity-70"
          >
            <View
              className={cn(
                'h-10 w-10 items-center justify-center rounded-full',
                isSelected ? 'bg-primary' : 'bg-secondary/60',
              )}
            >
              <Text
                variant="bodyStrong"
                className={isSelected ? 'text-primary-foreground' : 'text-muted-foreground'}
              >
                {weekdayName(day, 'narrow')}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
