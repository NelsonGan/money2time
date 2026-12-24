/**
 * The page a horizontal pager's scroll event settled on, or null when the
 * event is not a page turn. A paging scroll view is always exactly one page
 * wide, so a settle measured at any other width (`layoutMeasurement`) comes
 * from a layout change in flight: an iPad window being resized reports
 * frames from its resize animation, and dividing their offsets by any page
 * width lands months or decades away. Those are skipped; the pager re-snaps
 * to its page when the new width renders (`usePagerWidthResnap`).
 */
export function pageIndexFromOffset(
  offsetX: number,
  measuredWidth: number | undefined,
  pageWidth: number,
): number | null {
  if (measuredWidth && measuredWidth > 0 && Math.abs(measuredWidth - pageWidth) > 0.5) {
    return null;
  }
  return Math.round(offsetX / Math.max(1, pageWidth));
}

/**
 * How far from a page boundary a pager still counts as resting on that page.
 * Native paging lands on whole pixels, so a resting offset can miss the page's
 * exact point value by a fraction of a point.
 */
const PAGE_ALIGNMENT_TOLERANCE = 1;

/**
 * The page a pager that has stopped scrolling rests on, or null when it is
 * between pages (or the frame comes from a resize, as in
 * `pageIndexFromOffset`).
 */
export function restingPageIndex(
  offsetX: number,
  measuredWidth: number | undefined,
  pageWidth: number,
): number | null {
  const index = pageIndexFromOffset(offsetX, measuredWidth, pageWidth);
  if (index === null) return null;
  return Math.abs(offsetX - index * pageWidth) <= PAGE_ALIGNMENT_TOLERANCE ? index : null;
}
