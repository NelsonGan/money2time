/**
 * The user's net in a shared album as one figure, for a line that reads it at
 * a glance ("You're owed RM98.42"). Pure.
 *
 * The album's Balances keep each currency apart and never convert. One line
 * cannot: a net in one currency is shown as it is, in that currency; nets in
 * several are added in the main currency at today's rates and marked as
 * approximate. A currency with no rate is left out of the sum, never added
 * unconverted.
 */

import type { RateTable } from '~/types';
import { convert } from '~/utils/currency';

export interface GroupNet {
  /** Owed to the user above zero, by them below, 0 when even. */
  amount: number;
  currency: string;
  /** Added from several currencies at today's rates. */
  approx: boolean;
}

export function groupNet(
  byCurrency: readonly { currency: string; amount: number }[],
  mainCurrency: string,
  rateTable: RateTable,
): GroupNet {
  if (byCurrency.length === 0) return { amount: 0, currency: mainCurrency, approx: false };
  if (byCurrency.length === 1) return { ...byCurrency[0], approx: false };
  let total = 0;
  for (const entry of byCurrency) {
    const converted = convert(entry.amount, entry.currency, mainCurrency, rateTable);
    if (converted.rateUsed !== null) total += converted.value;
  }
  return { amount: Math.round(total * 100) / 100, currency: mainCurrency, approx: true };
}
