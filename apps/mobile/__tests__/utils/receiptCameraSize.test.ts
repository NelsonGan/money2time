import { editorViewfinderHeight, sheetViewfinderHeight } from '~/utils/receiptCameraSize';

describe('receipt viewfinder height', () => {
  it('grows with the phone and stops growing on an iPad', () => {
    expect(sheetViewfinderHeight(568)).toBe(296);
    expect(sheetViewfinderHeight(874)).toBe(420);
    expect(sheetViewfinderHeight(1366)).toBe(460);
    expect(editorViewfinderHeight(874, 222)).toBe(334);
    expect(editorViewfinderHeight(1366, 236)).toBe(400);
  });

  it('is never shorter in the editor than the keypad it replaces', () => {
    expect(editorViewfinderHeight(667, 180)).toBe(180);
  });

  it('leaves room for the rest of the sheet on a small phone', () => {
    // Title row, controls, gaps and the bottom inset take about 180 points.
    for (const height of [568, 667, 736]) {
      expect(sheetViewfinderHeight(height) + 180).toBeLessThan(height);
    }
  });
});
