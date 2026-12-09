// Everyone in a shared album keeps the currencies its bills use among their
// sub-currencies, so each member can record, read and pay back in the same
// ones as the rest of the group. Free or Pro alike: like an account's
// currency, a currency a group uses does not count against the free plan's
// sub-currency limit.

import { ALL_CURRENCIES } from '~/constants/appDefaults';
import type { AlbumExpense, AlbumSettlement } from '~/types';

const KNOWN = new Set(ALL_CURRENCIES.map((currency) => currency.code));

type Dated = Pick<AlbumExpense | AlbumSettlement, 'currency' | 'createdAt' | 'deletedAt'>;

/**
 * The currencies a group's live bills and payments use, oldest use first.
 * Anyone in a group writes its rows, so only a currency the app knows counts.
 */
export function groupCurrenciesInUse(
  expenses: readonly Dated[],
  settlements: readonly Dated[],
): string[] {
  const used = [...expenses, ...settlements]
    .filter((row) => !row.deletedAt && KNOWN.has(row.currency))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((row) => row.currency);
  return [...new Set(used)];
}

/** The `used` currencies the user's list lacks, in order; never the reporting currency. */
export function groupCurrenciesToAdd(
  used: readonly string[],
  reportingCurrency: string,
  current: readonly string[],
): string[] {
  const have = new Set([reportingCurrency, ...current]);
  return used.filter((code) => !have.has(code));
}
