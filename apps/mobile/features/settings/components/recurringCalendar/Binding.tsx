import {
  Circle,
  Group,
  LinearGradient,
  Oval,
  Path,
  RoundedRect,
  vec,
} from '@shopify/react-native-skia';
import React from 'react';

import type { CalendarBinding } from './calendarPaper';

const SHINE = [0, 0.35, 0.7, 1];
/** Between the two wires of a twin ring. */
const TWIN_GAP = 3.4;
const TIN_OVERHANG = 2;
const TIN_TOP = -8;
const TIN_HEIGHT = 14;
const HANGER_RADIUS = 6;
const CLIP_WIDTH = 46;
/** Where the two clips sit, as shares of the page's width. */
const CLIP_PLACES = [0.24, 0.76];

function Rings({
  binding,
  width,
}: {
  binding: Extract<CalendarBinding, { kind: 'rings' }>;
  width: number;
}) {
  const { count, inset, hole, metal, isTwin } = binding;
  const step = (width - inset * 2) / (count - 1);
  const wires = isTwin ? [-TWIN_GAP / 2, TWIN_GAP / 2] : [0];
  return Array.from({ length: count }, (_, index) => {
    const x = inset + index * step;
    return (
      <Group key={index}>
        <Oval
          x={x - hole.size / 2}
          y={hole.top}
          width={hole.size}
          height={isTwin ? hole.size * 0.72 : hole.size}
          color={hole.color}
        />
        {wires.map((shift) => {
          const left = x + shift - binding.width / 2;
          return (
            <RoundedRect
              key={shift}
              x={left}
              y={binding.top}
              width={binding.width}
              height={binding.height}
              r={binding.width / 2}
            >
              <LinearGradient
                start={vec(left, 0)}
                end={vec(left + binding.width, 0)}
                colors={[...metal]}
                positions={SHINE}
              />
            </RoundedRect>
          );
        })}
      </Group>
    );
  });
}

/** A bulldog clip: the wire handles standing over a black jaw. */
function Clip({ binding, x }: { binding: Extract<CalendarBinding, { kind: 'clips' }>; x: number }) {
  const half = CLIP_WIDTH / 2;
  return (
    <Group transform={[{ translateX: x }]}>
      <Path
        path="M -9 -6 C -12 -22 -7 -23 0 -23 C 7 -23 12 -22 9 -6"
        style="stroke"
        strokeWidth={2.2}
        strokeCap="round"
        color={binding.wire}
      />
      <Path
        path={`M ${-half + 5} -7 L ${half - 5} -7 L ${half} 11 Q ${half} 14 ${half - 3} 14 L ${
          -half + 3
        } 14 Q ${-half} 14 ${-half} 11 Z`}
      >
        <LinearGradient start={vec(0, -7)} end={vec(0, 14)} colors={[...binding.body]} />
      </Path>
      <RoundedRect
        x={-half + 7}
        y={-4.5}
        width={CLIP_WIDTH - 14}
        height={1.6}
        r={0.8}
        color="rgba(255,255,255,0.24)"
      />
    </Group>
  );
}

/** The pressed tin edge of a printed wall calendar, with the eye it hangs by. */
function Tin({
  binding,
  width,
}: {
  binding: Extract<CalendarBinding, { kind: 'tin' }>;
  width: number;
}) {
  return (
    <>
      <Circle
        cx={width / 2}
        cy={TIN_TOP - HANGER_RADIUS + 2}
        r={HANGER_RADIUS}
        style="stroke"
        strokeWidth={2.4}
        color={binding.metal[2]!}
      />
      <RoundedRect
        x={-TIN_OVERHANG}
        y={TIN_TOP}
        width={width + TIN_OVERHANG * 2}
        height={TIN_HEIGHT}
        r={2.5}
      >
        <LinearGradient
          start={vec(0, TIN_TOP)}
          end={vec(0, TIN_TOP + TIN_HEIGHT)}
          colors={[...binding.metal]}
          positions={SHINE}
        />
      </RoundedRect>
    </>
  );
}

/** What holds the pages, drawn from the page's top left corner. */
export function Binding({ binding, width }: { binding: CalendarBinding; width: number }) {
  switch (binding.kind) {
    case 'rings':
      return <Rings binding={binding} width={width} />;
    case 'clips':
      return CLIP_PLACES.map((place) => <Clip key={place} binding={binding} x={width * place} />);
    case 'tin':
      return <Tin binding={binding} width={width} />;
  }
}
