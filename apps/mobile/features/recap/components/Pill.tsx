import React from 'react';
import { StyleSheet, View } from 'react-native';

import { clayShadow } from '../lib/clay';
import { CLAY } from '../lib/recapArt';
import { useRecapStory } from '../story';
import { HeavyText } from './RecapText';

/** A small fact under the hero, on a clay chip that reads on any sky. */
export function Pill({ text }: { text: string }) {
  const { stage } = useRecapStory();
  const size = stage.column * 0.044;
  return (
    <View
      style={[
        styles.pill,
        {
          paddingHorizontal: size * 1.3,
          paddingVertical: size * 0.62,
          boxShadow: clayShadow(size * 2.4),
        },
      ]}
    >
      <HeavyText size={size} color={CLAY.ink} width={stage.column * 0.94 - size * 2.6}>
        {text}
      </HeavyText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { borderRadius: 999, backgroundColor: CLAY.cream },
});
