import { centeredOffset, pageLabelFit } from '~/features/money/lib/tabStrip';

it('brings the open page to the middle, within the ends of the row', () => {
  const at = (x: number) => centeredOffset({ x, itemWidth: 100, width: 400, contentWidth: 600 });
  expect(at(16)).toBe(0);
  expect(at(200)).toBe(50);
  expect(at(484)).toBe(200);
  // Nothing to scroll where every page fits.
  expect(centeredOffset({ x: 484, itemWidth: 100, width: 800, contentWidth: 600 })).toBe(0);
});

it('sets a long word smaller, and several words on two lines before they get tiny', () => {
  expect(pageLabelFit('Tax Relief', 78, 12.5)).toEqual({ fontSize: 12.5, lines: 1 });
  const word = pageLabelFit('Ratenzahlungen', 78, 12.5);
  expect(word.lines).toBe(1);
  expect(word.fontSize).toBeLessThan(12.5);
  for (const label of ['Paiements en plusieurs fois', 'Detrazioni fiscali', 'Налоговые вычеты']) {
    const { fontSize, lines } = pageLabelFit(label, 78, 12.5);
    expect(lines).toBe(2);
    expect(fontSize).toBeGreaterThanOrEqual(9);
  }
});
