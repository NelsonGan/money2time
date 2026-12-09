// Everyone in a shared album keeps the currencies its bills use among their
// sub-currencies, so each member can record, read and pay back in the same
// ones as the rest of the group. Free or Pro alike: the free plan's
// sub-currency limit counts only the ones a user adds by hand.

import { ALL_CURRENCIES } from '~/constants/appDefaults';
import type { AlbumExpense, AlbumSettlement } from '~/types';

const KNOWN = new Set(ALL_CURRENCIES.map((currency) => currency.code));

/**
 * The currencies the group's live bills and payments use that the user's own
 * list lacks, oldest use first. Anyone in a group writes its rows, so only a
 * currency the app knows is taken; the reporting currency never is.
 */
export function groupCurrenciesToAdd(
  expenses: readonly Pick<AlbumExpense, 'currency' | 'createdAt' | 'deletedAt'>[],
  settlements: readonly Pick<AlbumSettlement, 'currency' | 'createdAt' | 'deletedAt'>[],
  reportingCurrency: string,
  current: readonly string[],
): string[] {
  const have = new Set([reportingCurrency, ...current]);
  const used = [...expenses, ...settlements]
    .filter((row) => !row.deletedAt)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const add: string[] = [];
  for (const { currency } of used) {
    if (have.has(currency) || !KNOWN.has(currency)) continue;
    have.add(currency);
    add.push(currency);
  }
  return add;
}
