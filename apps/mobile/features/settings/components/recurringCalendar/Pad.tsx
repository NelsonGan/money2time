import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { darkenColor } from '~/utils/color';

import type { CalendarPaper } from './calendarPaper';

/** The edges of the sheets left on the pad, showing below the page. */
const EDGES = [
  { inset: 9, drop: 9, shade: 0.09 },
  { inset: 5, drop: 5, shade: 0.045 },
];

/** The sheet a page is printed on. */
export function pageStyleOf(paper: CalendarPaper): ViewStyle {
  return {
    backgroundColor: paper.page,
    borderColor: paper.edge,
    borderRadius: paper.corner,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  };
}

export function PadEdges({ paper, height }: { paper: CalendarPaper; height: number }) {
  return EDGES.map(({ inset, drop, shade }, index) => (
    <View
      key={drop}
      style={[
        styles.edge,
        {
          left: inset,
          right: inset,
          top: drop,
          height,
          borderRadius: paper.corner,
          backgroundColor: darkenColor(paper.page, paper.isDark ? shade * 3 : shade),
        },
        index === 0 && styles.shadow,
      ]}
    />
  ));
}

const styles = StyleSheet.create({
  edge: {
    position: 'absolute',
  },
  shadow: {
    boxShadow: '0 10px 26px rgba(40, 34, 24, 0.13)',
  },
});
