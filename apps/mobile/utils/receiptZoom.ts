/**
 * Geometry for zooming a receipt photo in the full-screen receipt viewer.
 *
 * The photo is drawn contain-fitted and centred in the viewer, then scaled by
 * the user's pinch (`zoom`, about the viewer's centre) and moved by
 * `translate` (in viewer points, of the photo's centre from the viewer's
 * centre). Points such as a pinch's focal point are measured from the viewer's
 * centre too. The functions marked 'worklet' also run on the UI thread inside
 * the gesture handlers.
 */

export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export const MIN_RECEIPT_ZOOM = 1;
export const MAX_RECEIPT_ZOOM = 5;
/** How far a pinch may shrink the photo before it springs back to 1x. */
export const MIN_RECEIPT_PINCH_ZOOM = 0.8;
/** The zoom a double tap goes to from 1x. */
export const DOUBLE_TAP_RECEIPT_ZOOM = 2.5;

/** The size the photo is drawn at 1x: contain-fitted in the viewer. */
export function containedSize(viewer: Size, image: Size | null): Size {
  'worklet';
  if (!image || image.width <= 0 || image.height <= 0) return viewer;
  const scale = Math.min(viewer.width / image.width, viewer.height / image.height);
  return { width: image.width * scale, height: image.height * scale };
}

export function clampReceiptZoom(zoom: number, min: number = MIN_RECEIPT_ZOOM): number {
  'worklet';
  return Math.min(MAX_RECEIPT_ZOOM, Math.max(min, zoom));
}

/**
 * Largest move, each way, at this zoom: the photo's edge may reach the
 * viewer's edge but no further, and a side that still fits stays centred.
 */
export function receiptPanLimit(viewer: Size, content: Size, zoom: number): Point {
  'worklet';
  return {
    x: Math.max(0, (content.width * zoom - viewer.width) / 2),
    y: Math.max(0, (content.height * zoom - viewer.height) / 2),
  };
}

export function clampReceiptPan(value: number, limit: number): number {
  'worklet';
  return Math.min(limit, Math.max(-limit, value));
}

/**
 * The move that keeps the point of the photo that was under `startFocal` (at
 * `startZoom`, `startTranslate`) under `focal` at `zoom`. A pinch zooms about
 * the fingers, and moving both fingers carries the photo with them.
 */
export function translateForZoom(
  startTranslate: Point,
  startZoom: number,
  startFocal: Point,
  focal: Point,
  zoom: number,
): Point {
  'worklet';
  const ratio = startZoom > 0 ? zoom / startZoom : 1;
  return {
    x: focal.x - ratio * (startFocal.x - startTranslate.x),
    y: focal.y - ratio * (startFocal.y - startTranslate.y),
  };
}

/** `translate` kept inside the pan limit for this zoom. */
export function clampReceiptTranslate(
  translate: Point,
  viewer: Size,
  content: Size,
  zoom: number,
): Point {
  'worklet';
  const limit = receiptPanLimit(viewer, content, zoom);
  return {
    x: clampReceiptPan(translate.x, limit.x),
    y: clampReceiptPan(translate.y, limit.y),
  };
}
