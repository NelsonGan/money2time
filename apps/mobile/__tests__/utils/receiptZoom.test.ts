import {
  clampReceiptTranslate,
  clampReceiptZoom,
  containedSize,
  MAX_RECEIPT_ZOOM,
  MIN_RECEIPT_PINCH_ZOOM,
  receiptPanLimit,
  translateForZoom,
} from '~/utils/receiptZoom';

const VIEWER = { width: 400, height: 800 };

describe('receipt zoom geometry', () => {
  it('contain-fits the photo, or fills the viewer before its size is known', () => {
    // A long receipt fills the height; a wide photo fills the width.
    expect(containedSize(VIEWER, { width: 1000, height: 4000 })).toEqual({
      width: 200,
      height: 800,
    });
    expect(containedSize(VIEWER, { width: 4000, height: 2000 })).toEqual({
      width: 400,
      height: 200,
    });
    expect(containedSize(VIEWER, null)).toEqual(VIEWER);
  });

  it('keeps zoom between the minimum and 5x', () => {
    expect(clampReceiptZoom(0.5)).toBe(1);
    expect(clampReceiptZoom(0.5, MIN_RECEIPT_PINCH_ZOOM)).toBe(MIN_RECEIPT_PINCH_ZOOM);
    expect(clampReceiptZoom(3)).toBe(3);
    expect(clampReceiptZoom(40)).toBe(MAX_RECEIPT_ZOOM);
  });

  it('allows no pan at 1x, and only along a side that overflows', () => {
    const content = { width: 200, height: 800 };
    expect(receiptPanLimit(VIEWER, content, 1)).toEqual({ x: 0, y: 0 });
    // At 2x the 400-wide photo just fills the width; the height overflows by 800.
    expect(receiptPanLimit(VIEWER, content, 2)).toEqual({ x: 0, y: 400 });
    expect(receiptPanLimit(VIEWER, content, 3)).toEqual({ x: 100, y: 800 });
  });

  it('keeps the point under the fingers fixed while zooming', () => {
    const startFocal = { x: 100, y: -200 };
    const translate = translateForZoom({ x: 0, y: 0 }, 1, startFocal, startFocal, 2);
    // The photo point under the fingers was (100, -200) at 1x; at 2x it is
    // drawn at translate + 2 * point, which must still be the focal point.
    expect(translate.x + 2 * 100).toBeCloseTo(startFocal.x);
    expect(translate.y + 2 * -200).toBeCloseTo(startFocal.y);
  });

  it('carries the photo with fingers that move while pinching', () => {
    const translate = translateForZoom({ x: 10, y: 20 }, 2, { x: 0, y: 0 }, { x: 30, y: -40 }, 2);
    expect(translate).toEqual({ x: 40, y: -20 });
  });

  it('clamps a move to the photo edges', () => {
    const content = { width: 200, height: 800 };
    expect(clampReceiptTranslate({ x: 500, y: -2000 }, VIEWER, content, 3)).toEqual({
      x: 100,
      y: -800,
    });
    expect(clampReceiptTranslate({ x: 50, y: 50 }, VIEWER, content, 1)).toEqual({ x: 0, y: 0 });
  });
});
