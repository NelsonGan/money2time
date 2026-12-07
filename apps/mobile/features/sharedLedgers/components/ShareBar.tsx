import React from 'react';
import { View } from 'react-native';

import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';

import type { PersonAmount, PersonStyle } from '../lib/personScope';

/** A full-width bar split into each person's part, in their colours. */
export function ShareBar({
  parts,
  styleByKey,
  widthRatio = 1,
  height,
}: {
  parts: PersonAmount[];
  styleByKey: Map<string, PersonStyle>;
  widthRatio?: number;
  height: number;
}) {
  // Someone with nothing would only leave a doubled hairline.
  const shown = parts.filter((part) => part.amount > 0);
  const total = shown.reduce((sum, part) => sum + part.amount, 0);
  return (
    <View
      {...REPLAY_PRIVATE}
      className="flex-row overflow-hidden rounded-full"
      style={{ height, width: `${Math.max(widthRatio, 0.02) * 100}%` }}
      // Read out by the rows beside it.
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      {total > 0
        ? shown.map((part, position) => {
            const color = styleByKey.get(part.personKey)?.person.color ?? '#94A3A0';
            return (
              <View
                key={part.personKey}
                style={{
                  flex: part.amount / total,
                  backgroundColor: color,
                  // A hairline between two people, so equal colours never merge.
                  marginLeft: position === 0 ? 0 : 1.5,
                }}
              />
            );
          })
        : null}
    </View>
  );
}
