import { formatAxisPrice } from '~/features/investments/lib/investmentFormat';

describe('formatAxisPrice', () => {
  it('is short, and keeps close ticks apart', () => {
    expect([100_000, 102_500, 105_000].map((price) => formatAxisPrice(price, 'USD'))).toEqual([
      '$100K',
      '$102.5K',
      '$105K',
    ]);
    expect(formatAxisPrice(1_900_000_000, 'MYR')).toBe('RM1.9B');
    expect(formatAxisPrice(187.25, 'USD')).toBe('$187.25');
    expect(formatAxisPrice(0.0000072, 'USD')).toBe('$0.0000072');
    expect(formatAxisPrice(0, 'USD')).toBe('$0');
  });
});
