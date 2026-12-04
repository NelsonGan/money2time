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
 * What one claim counts for: a typed-in amount; part of an entry, never more
 * than the entry; or the whole entry in the profile's currency. Null when the
 * entry is gone or cannot be valued (and no part was set). Pure.
 */
export function claimValue(
  claim: Pick<TaxClaim, 'amount' | 'transactionId'>,
  entryValue: (transactionId: string) => number | null | undefined,
): number | null {
  if (!claim.transactionId) return claim.amount;
  const whole = entryValue(claim.transactionId) ?? null;
  if (claim.amount == null) return whole;
  // Part of an entry never counts for more than the entry (edited down since).
  return whole == null ? claim.amount : Math.min(claim.amount, whole);
}

/** Rounds to whole sen, for sums of money. Pure. */
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
