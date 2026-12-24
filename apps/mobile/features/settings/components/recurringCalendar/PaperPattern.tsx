import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { CalendarPaper } from './calendarPaper';

const SPACING = 15;
const STAR_COUNT = 46;

function dotsPath(width: number, height: number): string {
  let path = '';
  for (let y = SPACING; y < height; y += SPACING) {
    for (let x = SPACING; x < width; x += SPACING) path += `M${x} ${y}h0`;
  }
  return path;
}

function gridPath(width: number, height: number): string {
  let path = '';
  for (let x = SPACING; x < width; x += SPACING) path += `M${x} 0V${height}`;
  for (let y = SPACING; y < height; y += SPACING) path += `M0 ${y}H${width}`;
  return path;
}

/** Scattered, but the same sky on every page and every visit. */
function starsPath(width: number, height: number): string {
  let path = '';
  let seed = 41;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < STAR_COUNT; i += 1) {
    path += `M${(next() * width).toFixed(1)} ${(next() * height).toFixed(1)}h0`;
  }
  return path;
}

const PATHS = { dots: dotsPath, grid: gridPath, stars: starsPath };
const STROKES = { dots: 1.7, grid: 0.8, stars: 1.5 };
const OPACITIES = { dots: 1, grid: 1, stars: 0.34 };

/** What a design prints on its paper, under everything else. */
export const PaperPattern = React.memo(function PaperPatternImpl({
  pattern,
  width,
  height,
}: {
  pattern: NonNullable<CalendarPaper['pattern']>;
  width: number;
  height: number;
}) {
  const { kind, color } = pattern;
  const path = useMemo(() => PATHS[kind](width, height), [height, kind, width]);
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path
        d={path}
        stroke={color}
        strokeWidth={STROKES[kind]}
        strokeLinecap="round"
        opacity={OPACITIES[kind]}
      />
    </Svg>
  );
});
