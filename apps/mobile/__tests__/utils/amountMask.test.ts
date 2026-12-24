import { amountMaskOf, nextAmountMask } from '~/utils/amountMask';

const shown = { hideNetAssets: false, hideAccountBalances: false };

describe('the eye on the assets pages', () => {
  it('hides the totals, then every amount, then shows everything again', () => {
    const first = nextAmountMask(shown);
    expect(amountMaskOf(first)).toBe('totals');
    const second = nextAmountMask(first);
    expect(amountMaskOf(second)).toBe('all');
    expect(nextAmountMask(second)).toEqual(shown);
  });

  it('shows everything after both older settings were on', () => {
    const both = { hideNetAssets: true, hideAccountBalances: true };
    expect(amountMaskOf(both)).toBe('all');
    expect(nextAmountMask(both)).toEqual(shown);
  });
});
