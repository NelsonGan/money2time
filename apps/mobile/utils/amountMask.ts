import type { UserSettings } from '~/types';

type MaskSettings = Pick<UserSettings, 'hideNetAssets' | 'hideAccountBalances'>;

/** What the eye on the assets pages hides: nothing, the page's top figures, or every amount. */
export type AmountMask = 'none' | 'totals' | 'all';

/** Shown for an amount the eye hides. */
export const MASKED_AMOUNT = '••••';

export function amountMaskOf(settings: MaskSettings): AmountMask {
  if (settings.hideAccountBalances) return 'all';
  return settings.hideNetAssets ? 'totals' : 'none';
}

/** The settings after one more tap on the eye: nothing, the totals, everything, and round again. */
export function nextAmountMask(settings: MaskSettings): MaskSettings {
  const mask = amountMaskOf(settings);
  return {
    hideNetAssets: mask === 'none',
    hideAccountBalances: mask === 'totals',
  };
}
