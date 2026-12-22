import { Canvas, type CanvasProps, useCanvasRef } from '@shopify/react-native-skia';
import React, { useEffect } from 'react';

/** Long enough for the draw that was under way to be over. */
const REPAINT_MS = 120;

/**
 * The recap's canvas. Skia drops a redraw that is asked for while the view is
 * drawing (`RNSkView::requestRedraw`), so art that loaded during the first,
 * empty draw could leave a still digit blank for good. Every new picture is
 * therefore painted once more.
 */
export function RecapCanvas({ children, ...props }: CanvasProps) {
  const ref = useCanvasRef();
  useEffect(() => {
    const timer = setTimeout(() => ref.current?.redraw(), REPAINT_MS);
    return () => clearTimeout(timer);
  }, [children, ref]);
  return (
    // sRGB, like every other view: the default P3 makes the same colours louder.
    <Canvas ref={ref} colorSpace="srgb" pointerEvents="none" {...props}>
      {children}
    </Canvas>
  );
}
