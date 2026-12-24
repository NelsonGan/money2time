import type { TaxClaim } from '../types';

/** The amounts an entry froze when it was written (a `Transaction`'s fields). */
export interface EntryAmounts {
  amount: number;
  currency: string;
  reportingCurrency: string | null;
  reportingAmount: number | null;
  accountAmount: number | null;
}

/**
 * An entry's value in `currency`, from what the entry froze when it was
 * written: its own amount, its reporting-currency snapshot, or its value in
 * its account's currency. Null when none of them is in that currency (a claim
 * then needs an amount typed in). Pure.
 */
export function transactionValueIn(
  transaction: EntryAmounts,
  currency: string,
  accountCurrency?: string | null,
): number | null {
  if (transaction.currency === currency) return Math.abs(transaction.amount);
  if (transaction.reportingCurrency === currency && transaction.reportingAmount != null) {
    return Math.abs(transaction.reportingAmount);
  }
  if (accountCurrency === currency && transaction.accountAmount != null) {
    return Math.abs(transaction.accountAmount);
  }
  return null;
}

/**
 * What one claim counts for. Every claim is an amount: typed in, or filled in
 * once from the entry tagged to it, and it does not follow later edits to the
 * entry. A claim from an older app version may still have no amount; it
 * counts for its whole entry, as it did there. Null when that entry cannot be
 * valued in the profile's currency. Pure.
 */
export function claimValue(
  claim: Pick<TaxClaim, 'amount' | 'transactionId'>,
  entryValue: (transactionId: string) => number | null | undefined,
): number | null {
  if (claim.amount != null || !claim.transactionId) return claim.amount;
  return entryValue(claim.transactionId) ?? null;
}

/** How an entry reads as a claim's description: its title, else its category. */
export function entryClaimLabel(entry: { note: string | null; categoryName?: string | null }) {
  return entry.note?.trim() || entry.categoryName?.trim() || null;
}

/** Rounds to whole sen, for sums of money. Pure. */
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
