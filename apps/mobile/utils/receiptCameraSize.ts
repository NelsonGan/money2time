/**
 * How tall the receipt viewfinder is, for a window this tall. Receipts are
 * long, so it takes about half the screen in a sheet of its own. The transaction
 * editor has less to spare (below).
 */
export function sheetViewfinderHeight(windowHeight: number): number {
  return Math.round(Math.min(460, Math.max(296, windowHeight * 0.48)));
}

/** What the editor keeps around the viewfinder: its header and some categories, the amount, the controls. */
const EDITOR_CHROME_HEIGHT = 540;

/** `minHeight` is the keypad slot the viewfinder takes over: all it gets on a small phone. */
export function editorViewfinderHeight(windowHeight: number, minHeight: number): number {
  return Math.round(Math.max(minHeight, Math.min(400, windowHeight - EDITOR_CHROME_HEIGHT)));
}
