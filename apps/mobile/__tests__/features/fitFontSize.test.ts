import { fitFontSize } from '~/features/items/lib/fitFontSize';

describe('fitFontSize', () => {
  it('keeps the full size for an everyday figure on a phone', () => {
    expect(fitFontSize('RM138,077.98', 262, 30, 15)).toBe(30);
  });

  it('shrinks a long figure to stay on one line', () => {
    const long = fitFontSize('Rp1,292,871,740.50', 262, 30, 15);
    expect(long).toBeLessThan(30);
    expect(long).toBeGreaterThan(20);
  });

  it('stops at a readable size, and copes with an empty figure', () => {
    expect(fitFontSize('1'.repeat(60), 180, 30, 15)).toBe(15);
    expect(fitFontSize('', 262, 30, 15)).toBe(30);
  });
});
