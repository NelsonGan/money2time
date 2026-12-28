import { Clock, DollarSign } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';

import { INK } from '../lib/palette';
import { useWrappedStory } from '../story';

const UNITS = [
  { unit: 'money', Icon: DollarSign, label: 'settings.section_money' },
  { unit: 'hours', Icon: Clock, label: 'wrapped.card_hours' },
] as const;

/** Money or time, as in Settings, for this story only. Shown to those with an hourly value. */
export function UnitToggle() {
  const { stage, stats, other, setUnit, hold, release, claimTouch, haptic } = useWrappedStory();
  const { u } = stage;
  const cell = { width: 58 * u, height: 40 * u };
  const hours = stats.unit === 'hours';
  const place = useDerivedValue(() => withTiming(hours ? cell.width : 0, { duration: 220 }));
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: place.value }] }));
  if (other === null) return null;
  return (
    <View
      accessibilityRole="radiogroup"
      onTouchStart={claimTouch}
      style={[styles.frame, { width: cell.width * 2 + 4 }]}
    >
      <Animated.View style={[styles.thumb, cell, slide]} />
      {UNITS.map(({ unit, Icon, label }) => {
        const on = stats.unit === unit;
        const pick = () => {
          if (on) return;
          haptic('selection');
          setUnit(unit);
          // A few seconds more to see it before the story moves on.
          hold();
          release();
        };
        return (
          <Pressable
            key={unit}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={I18n.t(label)}
            hitSlop={{ top: 8, bottom: 8 }}
            // As the finger lands: a slower press becomes the story's hold, which
            // cancels `onPress`. That one is for screen readers.
            onPressIn={pick}
            onPress={pick}
            style={[styles.cell, cell]}
          >
            <Icon size={20 * u} color={on ? INK.red : INK.white} strokeWidth={2.6} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flexDirection: 'row', borderWidth: 2, borderColor: INK.white },
  thumb: { position: 'absolute', left: 0, top: 0, backgroundColor: INK.white },
  cell: { alignItems: 'center', justifyContent: 'center' },
});
