import { Atlas, BlendColor, Skia } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';

import { useRecapSheets } from '../hooks/useRecapSheets';
import { DIGIT_CELL, digitGlyph } from '../lib/recapArt';
import { RecapCanvas } from './RecapCanvas';

/** How much wider and taller a digit's canvas is than the digit, for its shadow. */
const CELL_HEIGHT = DIGIT_CELL.height / DIGIT_CELL.glyphHeight;
const CELL_WIDTH = DIGIT_CELL.width / DIGIT_CELL.glyphHeight;

export function clayDigitAspect(digit: string): number {
  return digitGlyph(digit)?.aspect ?? 0;
}

/** One still clay digit, `height` tall, in any colour. */
export const ClayDigit = React.memo(function ClayDigitImpl({
  digit,
  height,
  color,
}: {
  digit: string;
  height: number;
  color: string;
}) {
  const { digits } = useRecapSheets();
  const cell = digitGlyph(digit)?.cell ?? 0;
  const { sprites, transforms } = useMemo(
    () => ({
      sprites: [
        Skia.XYWHRect(
          (cell % DIGIT_CELL.columns) * DIGIT_CELL.width,
          Math.floor(cell / DIGIT_CELL.columns) * DIGIT_CELL.height,
          DIGIT_CELL.width,
          DIGIT_CELL.height,
        ),
      ],
      transforms: [Skia.RSXform(height / DIGIT_CELL.glyphHeight, 0, 0, 0)],
    }),
    [cell, height],
  );
  const width = CELL_WIDTH * height;
  const tall = CELL_HEIGHT * height;
  const inset = (width - clayDigitAspect(digit) * height) / 2;
  return (
    <RecapCanvas
      style={{
        width,
        height: tall,
        marginHorizontal: -inset,
        marginVertical: -(tall - height) / 2,
      }}
    >
      <Atlas image={digits} sprites={sprites} transforms={transforms}>
        <BlendColor color={color} mode="modulate" />
      </Atlas>
    </RecapCanvas>
  );
});
