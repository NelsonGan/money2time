import { drawAsPicture, Group, Skia } from '@shopify/react-native-skia';
import React, { useEffect, useState } from 'react';
import { PixelRatio, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Binding } from './Binding';
import type { CalendarBinding } from './calendarPaper';

/** The strip a binding is drawn in, in the page's own points. */
interface BindingFrame {
  pageWidth: number;
  /** Room beside the page, over it, and down it. */
  side: number;
  head: number;
  foot: number;
}

/** Drawn once each: opening the previews again finds them ready. */
const pictures = new Map<string, Promise<string | null>>();

async function drawBinding(
  binding: CalendarBinding,
  { pageWidth, side, head, foot }: BindingFrame,
  scale: number,
): Promise<string | null> {
  try {
    const picture = await drawAsPicture(
      <Group transform={[{ scale }, { translateX: side }, { translateY: head }]}>
        <Binding binding={binding} width={pageWidth} />
      </Group>,
    );
    // Not `drawAsImage`, which draws on the GPU.
    const surface = Skia.Surface.Make(
      Math.ceil((pageWidth + side * 2) * scale),
      Math.ceil((head + foot) * scale),
    );
    if (!surface) return null;
    surface.getCanvas().drawPicture(picture);
    return `data:image/png;base64,${surface.makeImageSnapshot().encodeToBase64()}`;
  } catch {
    return null;
  }
}

/**
 * A calendar's binding as a still picture, for a page that does not turn. A
 * live canvas for each preview made the UI thread wait for the GPU's shaders to
 * be compiled, close to a second the first time; this is drawn off it, without.
 */
export function BindingPicture({
  binding,
  frame,
  shrink,
  fadeMs,
}: {
  binding: CalendarBinding;
  frame: BindingFrame;
  /** The scale the page is shown at, so that no more is drawn than is seen. */
  shrink: number;
  fadeMs: number;
}) {
  const [uri, setUri] = useState<string | null>(null);
  useEffect(() => {
    let isOver = false;
    const scale = shrink * PixelRatio.get();
    const key = JSON.stringify([binding, frame, scale]);
    const drawing = pictures.get(key) ?? drawBinding(binding, frame, scale);
    pictures.set(key, drawing);
    void drawing.then((drawn) => {
      if (!drawn) pictures.delete(key);
      if (!isOver) setUri(drawn);
    });
    return () => {
      isOver = true;
    };
  }, [binding, frame, shrink]);

  if (!uri) return null;
  return (
    <Animated.Image
      source={{ uri }}
      fadeDuration={0}
      entering={FadeIn.duration(fadeMs)}
      style={[
        styles.picture,
        { width: frame.pageWidth + frame.side * 2, height: frame.head + frame.foot },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  picture: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
