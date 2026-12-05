// The merchant a phone wallet names in its payment notification, for the note
// a reviewed notification saves with. Only wallets whose layout is known are
// read; every other app keeps its own name as the note. Pure; covered by
// __tests__/features/autoLog/merchant.test.ts.

import { CURRENCY_TOKEN_PATTERN } from '~/utils/notificationAmounts';

import { normalizeAlertText } from './text';

const SAMSUNG_WALLET = 'com.samsung.android.spay';
const MAX_MERCHANT_LENGTH = 80;

const amount = '-?\\d[\\d.,\\u00a0]*';
/** A line that ends in a labelled amount: "SHAANXI MIAN GUAN (M) SDN MYR 65.00". */
const TRAILING_AMOUNT = new RegExp(
  `^(.*?)(?:^|[\\s:,;·•|\\-–—]+)(?:(?:${CURRENCY_TOKEN_PATTERN})\\s?${amount}|${amount}\\s?(?:${CURRENCY_TOKEN_PATTERN}))$`,
  'iu',
);

function asMerchant(value: string | undefined): string | null {
  const name = value?.replace(/[\s:,;·•|\-–—]+$/u, '').trim();
  return name && /\p{L}/u.test(name) && name.length <= MAX_MERCHANT_LENGTH ? name : null;
}

/**
 * Samsung Wallet titles a payment with the card ("Priority Banking Visa
 * Infinite") and writes the merchant before the amount in the body.
 */
function samsungWalletMerchant(body: string): string | null {
  const lines = normalizeAlertText([body]).text.split('\n');
  for (let index = 0; index < lines.length; index++) {
    const match = TRAILING_AMOUNT.exec(lines[index] ?? '');
    if (!match) continue;
    // The merchant may sit on its own line above the amount.
    return asMerchant(match[1]) ?? (index > 0 ? asMerchant(lines[index - 1]) : null);
  }
  return null;
}

/** The merchant named in a wallet's payment notification, or null when unknown. */
export function notificationMerchant(sourceKey: string, body: string): string | null {
  if (sourceKey === SAMSUNG_WALLET) return samsungWalletMerchant(body);
  return null;
}
