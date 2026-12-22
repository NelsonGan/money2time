import React from 'react';
import { View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { useRecapSheets } from '../hooks/useRecapSheets';
import { CLAY } from '../lib/recapArt';
import { ClayClock } from './ClayClock';
import { ClayDigit } from './ClayDigit';

const COLORS = [CLAY.terracotta, CLAY.cream, CLAY.mustard, CLAY.teal];

/** The year's second digit is a clock: a 0 until 2100. */
export function yearPart(year: number, index: number): { digit: string; isClock: boolean } {
  const digit = String(year)[index] ?? '0';
  return { digit, isClock: index === 1 && digit === '0' };
}

export function YearPart({
  year,
  index,
  height,
  turn,
}: {
  year: number;
  index: number;
  height: number;
  turn: SharedValue<number>;
}) {
  const { digit, isClock } = yearPart(year, index);
  if (isClock) return <ClayClock size={height} turn={turn} />;
  return <ClayDigit digit={digit} height={height} color={COLORS[index]} />;
}

/** "2026" on one line, `height` tall. */
export function ClayYear({
  year,
  height,
  turn,
}: {
  year: number;
  height: number;
  turn: SharedValue<number>;
}) {
  const { digits } = useRecapSheets();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={String(year)}
      // All of it at once: the clock is drawn sooner than the digits.
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: height * -0.02,
        opacity: digits ? 1 : 0,
      }}
    >
      {[0, 1, 2, 3].map((index) => (
        <YearPart key={index} year={year} index={index} height={height} turn={turn} />
      ))}
    </View>
  );
}
