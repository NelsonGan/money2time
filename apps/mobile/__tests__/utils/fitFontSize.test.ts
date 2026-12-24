import { fitFontSize, lineEms } from '~/utils/fitFontSize';

describe('fitFontSize', () => {
  // The paper's inner width on a 402 pt iPhone, and on a 360 pt Android.
  it.each([292, 250])('keeps prices on one line in %i pt', (width) => {
    expect(fitFontSize('RM129.90', width, 44)).toBe(44);
    expect(fitFontSize('$41.99', width, 44)).toBe(44);
    for (const label of ['Rp 759,000.00', 'IDR 759,000.00', 'TZS 114,900.00']) {
      const size = fitFontSize(label, width, 44);
      expect(size).toBeLessThan(44);
      expect(size).toBeGreaterThanOrEqual(26);
    }
  });

  it('shrinks a long headline only where it needs to', () => {
    expect(fitFontSize('Year-End Sale', 250, 25)).toBe(25);
    expect(fitFontSize('Sale zum Jahresende', 250, 25)).toBeLessThan(25);
    expect(fitFontSize('Sale zum Jahresende', 250, 25)).toBeGreaterThanOrEqual(18);
  });

  it('is full size until the paper is measured', () => {
    expect(fitFontSize('Rp 759,000.00', 0, 44)).toBe(44);
  });
});

describe('lineEms', () => {
  it('gives a character of a wide script its whole square', () => {
    expect(lineEms('40h', 0.5)).toBe(1.5);
    expect(lineEms('40時間', 0.5)).toBe(3);
  });
});
