import {
  Atlas,
  BlendColor,
  LinearGradient,
  Mask,
  Rect,
  useRectBuffer,
  useRSXformBuffer,
  vec,
} from '@shopify/react-native-skia';
import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { useRecapSheets } from '../hooks/useRecapSheets';
import { DIGIT_CELL, digitGlyph } from '../lib/recapArt';
import { RecapCanvas } from './RecapCanvas';

/** Digits sit shoulder to shoulder, as clay ones would. */
const OVERLAP = 0.035;
const COMMA_SCALE = 0.5;
/** Digits on a rolling column, in heights: enough that a waiting one is out of sight. */
const STEP = 1.28;
const ROLL_MS = 1700;
/** Extra turns a column makes before it stops; later columns make more. */
const TURNS = 2;

const FADE = ['transparent', 'black', 'black', 'transparent'];
/** How much of the window's height fades at each end while the digits roll. */
const FADE_EDGE = 0.11;

interface Column {
  /** The digit it stops on, or -1 for the comma. */
  digit: number;
  center: number;
  scale: number;
}

/** Where each glyph goes in a number `height` tall, and how wide it all is. */
function layOut(text: string, height: number): { columns: Column[]; width: number } {
  let x = 0;
  const columns: Column[] = [];
  for (const char of text) {
    const glyph = digitGlyph(char);
    if (!glyph) continue;
    const isComma = char === ',';
    const wide = glyph.aspect * height * (isComma ? COMMA_SCALE : 1);
    columns.push({
      digit: isComma ? -1 : Number(char),
      center: x + wide / 2,
      scale: (height / DIGIT_CELL.glyphHeight) * (isComma ? COMMA_SCALE : 1),
    });
    x += wide - height * OVERLAP;
  }
  return { columns, width: Math.max(0, x + height * OVERLAP) };
}

/**
 * A number in clay digits that roll into place like an odometer. `text` holds
 * digits and commas only. Fills `width` unless that would make it taller than
 * `maxHeight`.
 */
export const ClayNumber = React.memo(function ClayNumberImpl({
  text,
  width,
  maxHeight,
  color,
  delay = 0,
  still = false,
}: {
  text: string;
  width: number;
  maxHeight: number;
  color: string;
  delay?: number;
  /** Shows the number as it is, without rolling. */
  still?: boolean;
}) {
  const { digits } = useRecapSheets();
  const { columns, height, inkWidth } = useMemo(() => {
    const unit = layOut(text, 1).width;
    const tall = Math.min(maxHeight, width / Math.max(unit, 0.01));
    const laid = layOut(text, tall);
    return { columns: laid.columns, height: tall, inkWidth: laid.width };
  }, [maxHeight, text, width]);

  const roll = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) {
      roll.value = 1;
      return;
    }
    roll.value = 0;
    roll.value = withDelay(delay, withTiming(1, { duration: ROLL_MS, easing: Easing.linear }));
  }, [delay, roll, still, text]);

  // Room around the digits for their baked shadow and the comma's tail.
  const margin = height * 0.12;
  const canvasWidth = inkWidth + margin * 2;
  const canvasHeight = height + margin * 2;
  const count = columns.length;

  // Gone once the number has landed, or it would dim the tail of a comma.
  const fadeStops = useDerivedValue(() => {
    const edge = FADE_EDGE * (1 - Math.min(1, Math.max(0, (roll.value - 0.8) / 0.2)));
    return [0, edge, 1 - edge, 1];
  });

  // Two sprites a column: the digit leaving and the one coming in.
  const sprites = useRectBuffer(count * 2, (rect, index) => {
    'worklet';
    const column = columns[Math.floor(index / 2)];
    const cell = column.digit < 0 ? 10 : (digitAt(column, index, count, roll.value) + 10) % 10;
    rect.setXYWH(
      (cell % DIGIT_CELL.columns) * DIGIT_CELL.width,
      Math.floor(cell / DIGIT_CELL.columns) * DIGIT_CELL.height,
      DIGIT_CELL.width,
      DIGIT_CELL.height,
    );
  });
  const transforms = useRSXformBuffer(count * 2, (transform, index) => {
    'worklet';
    const order = Math.floor(index / 2);
    const column = columns[order];
    const incoming = index % 2 === 1;
    const { scale } = column;
    let y = height / 2;
    if (column.digit < 0) {
      // The comma hangs from the baseline and pops up once its neighbours slow.
      const shown = Math.min(1, Math.max(0, (roll.value - 0.55) / 0.2));
      y = height * 0.92 + (1 - shown) * height * 2 + (incoming ? height * 9 : 0);
    } else {
      const position = columnPosition(column, order, count, roll.value);
      const part = position - Math.floor(position);
      y += (incoming ? part - 1 : part) * height * STEP;
    }
    transform.set(
      scale,
      0,
      margin + column.center - (DIGIT_CELL.width / 2) * scale,
      margin + y - (DIGIT_CELL.height / 2) * scale,
    );
  });

  return (
    <View
      style={{ width: inkWidth, height, alignItems: 'center', justifyContent: 'center' }}
      pointerEvents="none"
    >
      <RecapCanvas style={{ width: canvasWidth, height: canvasHeight }}>
        {/* Digits fade as they roll out of the window instead of being cut off. */}
        <Mask
          mask={
            <Rect x={0} y={0} width={canvasWidth} height={canvasHeight}>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(0, canvasHeight)}
                colors={FADE}
                positions={fadeStops}
              />
            </Rect>
          }
        >
          <Atlas image={digits} sprites={sprites} transforms={transforms}>
            <BlendColor color={color} mode="modulate" />
          </Atlas>
        </Mask>
      </RecapCanvas>
    </View>
  );
});

/** How far a column has rolled: whole numbers are digits, fractions are between two. */
function columnPosition(column: Column, order: number, count: number, roll: number): number {
  'worklet';
  // Columns stop one after another, from the left.
  const start = (order / Math.max(count, 1)) * 0.28;
  const t = Math.min(1, Math.max(0, (roll - start) / (1 - 0.28)));
  const eased = 1 - (1 - t) ** 4;
  const travel = TURNS * 10 + order * 3 + column.digit;
  return travel * eased + (column.digit - (travel % 10)) * eased;
}

function digitAt(column: Column, index: number, count: number, roll: number): number {
  'worklet';
  const position = columnPosition(column, Math.floor(index / 2), count, roll);
  return (Math.floor(position) + (index % 2)) % 10;
}
