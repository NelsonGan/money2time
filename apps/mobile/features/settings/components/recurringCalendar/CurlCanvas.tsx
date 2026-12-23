import {
  Canvas,
  Group,
  ImageShader,
  Rect,
  rect,
  Shader,
  Skia,
  type SkRect,
  type SkRuntimeEffect,
} from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { type SharedValue, useDerivedValue } from 'react-native-reanimated';

import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';

import { Binding } from './Binding';
import type { CalendarPaper } from './calendarPaper';
import { type CurlBand, curlBands, type CurlPose, curlPose, PAGE_CURL_SHADER } from './pageCurl';
import type { PageTurn } from './pageTurn';

/** Below the page: the shadow of a sheet that has just lifted. */
const FOOT_ROOM = 14;
const NOTHING: SkRect = { x: 0, y: 0, width: 0, height: 0 };

/** Compiled by the first calendar shown, not at app start, where this file is loaded. */
let compiled: SkRuntimeEffect | null = null;
function curlEffect(): SkRuntimeEffect | null {
  compiled ??= Skia.RuntimeEffect.Make(PAGE_CURL_SHADER);
  return compiled;
}

function CurlLayer({
  turn,
  pose,
  layer,
  area,
  opacity,
  width,
  corner,
  paper,
  rim,
}: {
  turn: PageTurn;
  pose: SharedValue<CurlPose>;
  layer: 0 | 1;
  area: SharedValue<SkRect>;
  opacity: SharedValue<number> | number;
  width: number;
  corner: number;
  paper: readonly number[];
  rim: number;
}) {
  const { pageHeight, image } = turn;
  const uniforms = useDerivedValue(() => {
    const { curl, roll, tilt, fold } = pose.value;
    return { size: [width, pageHeight], corner, curl, roll, tilt, fold, layer, paper, rim };
  });
  const effect = curlEffect();
  if (!effect) return null;
  return (
    <Group opacity={opacity}>
      <Rect rect={area}>
        <Shader source={effect} uniforms={uniforms}>
          <ImageShader image={image} fit="fill" rect={rect(0, 0, width, pageHeight)} />
        </Shader>
      </Rect>
    </Group>
  );
}

/**
 * The calendar's binding and, while a page turns, the sheet going over it.
 * Laid over the pages with room around for the sheet to swing through; at rest
 * it draws the binding alone.
 */
export const CurlCanvas = React.memo(function CurlCanvasImpl({
  turn,
  width,
  bleed,
  paper,
}: {
  turn: PageTurn;
  width: number;
  /** Room at each side of the page. */
  bleed: number;
  paper: CalendarPaper;
}) {
  const { pageHeight, headroom, progress, sheet, imageOf } = turn;
  const canvas = useMemo<SkRect>(
    () => ({
      x: -bleed,
      y: -headroom,
      width: width + bleed * 2,
      height: headroom + pageHeight + FOOT_ROOM,
    }),
    [bleed, headroom, pageHeight, width],
  );
  const turning = useDerivedValue(
    () => imageOf.value === sheet.value && progress.value > 0 && progress.value < 1,
  );
  // At rest one point beside the page still runs the shader, which draws
  // nothing there but keeps it and the next sheet's picture ready on the GPU.
  const idle = useMemo<SkRect>(() => ({ x: canvas.x, y: 0, width: 1, height: 1 }), [canvas.x]);
  const pose = useDerivedValue(() => curlPose(progress.value, pageHeight, headroom));
  const bands = useDerivedValue(() => curlBands(pose.value, width, pageHeight, bleed));
  const over = useDerivedValue(() => pose.value.over);
  /** The part of the canvas a side of the sheet is in: every pixel there runs the shader. */
  const areaOf = (band: CurlBand): SkRect => {
    'worklet';
    const top = Math.max(canvas.y, band.top);
    const bottom = Math.min(canvas.y + canvas.height, band.bottom);
    return bottom > top
      ? { x: canvas.x, y: top, width: canvas.width, height: bottom - top }
      : NOTHING;
  };
  const frontArea = useDerivedValue(() => (turning.value ? areaOf(bands.value.front) : idle));
  const overArea = useDerivedValue(() =>
    turning.value && over.value > 0 ? areaOf(bands.value.back) : NOTHING,
  );
  const behindArea = useDerivedValue(() =>
    turning.value && over.value < 1 ? areaOf(bands.value.back) : NOTHING,
  );

  const layer = {
    turn,
    pose,
    width,
    corner: paper.corner,
    paper: paper.back,
    rim: paper.isDark ? 0.06 : 0,
  };

  return (
    <Canvas
      // Its picture of a page can hold the user's own logos.
      {...REPLAY_PRIVATE}
      colorSpace="srgb"
      pointerEvents="none"
      style={[
        styles.canvas,
        { left: canvas.x, top: canvas.y, width: canvas.width, height: canvas.height },
      ]}
    >
      <Group transform={[{ translateX: bleed }, { translateY: headroom }]}>
        <CurlLayer {...layer} layer={0} area={frontArea} opacity={1} />
        <CurlLayer {...layer} layer={1} area={behindArea} opacity={1} />
        <Binding binding={paper.binding} width={width} />
        <CurlLayer {...layer} layer={1} area={overArea} opacity={over} />
      </Group>
    </Canvas>
  );
});

const styles = StyleSheet.create({
  canvas: {
    position: 'absolute',
    zIndex: 2000,
  },
});
