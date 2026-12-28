import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useWrappedFont } from '../hooks/useWrappedFont';
import { INK } from '../lib/palette';
import { layOutPoster } from '../lib/posterText';
import { PosterText } from './PosterText';

const W = 100;
const ROWS = Array.from({ length: 12 }, (_, row) => `M7 ${46 + row * 11}H93`).join('');

/** The time card at the size of a thumbnail: its year and its lines, no small print. */
export function BlankCard({ year, width }: { year: number; width: number }) {
  const lettered = useWrappedFont();
  const r = width / W;
  return (
    <View style={{ width, height: 184 * r }}>
      <Svg width={width} height={184 * r} viewBox={`0 0 ${W} 184`} style={StyleSheet.absoluteFill}>
        <Path d={`M9 0H${W}V184H0V9Z`} fill={INK.buff} />
        <Path d="M7 36H93" stroke={INK.print} strokeWidth={1.8} />
        <Path d={ROWS} stroke={INK.print} strokeWidth={0.7} />
      </Svg>
      {lettered ? (
        <View style={{ marginLeft: 7 * r, marginTop: 9 * r }}>
          <PosterText
            layout={layOutPoster(String(year), { width: 80 * r, max: 31 * r })}
            color={INK.print}
          />
        </View>
      ) : null}
    </View>
  );
}
