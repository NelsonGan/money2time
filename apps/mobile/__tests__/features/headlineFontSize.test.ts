import { headlineFontSize } from '~/features/items/lib/headlineFontSize';

describe('headlineFontSize', () => {
  it('keeps the full size for an everyday figure on a phone', () => {
    expect(headlineFontSize('RM138,077.98', 262)).toBe(30);
  });

  it('shrinks a long figure to stay on one line', () => {
    const long = headlineFontSize('Rp1,292,871,740.50', 262);
    expect(long).toBeLessThan(30);
    expect(long).toBeGreaterThan(20);
  });

  it('stops at a readable size, and copes with an empty figure', () => {
    expect(headlineFontSize('1'.repeat(60), 180)).toBe(15);
    expect(headlineFontSize('', 262)).toBe(30);
  });
});
