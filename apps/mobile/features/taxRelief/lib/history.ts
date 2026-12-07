import type { TaxProfile } from '../types';
import type { TaxEstimate } from './estimate';

/** The returns marked as filed, newest tax year first, then the latest filed. Pure. */
export function filedTaxProfiles(profiles: readonly TaxProfile[]): TaxProfile[] {
  return profiles
    .filter((profile) => !!profile.filedAt)
    .sort(
      (a, b) =>
        b.year - a.year ||
        (b.filedAt ?? '').localeCompare(a.filedAt ?? '') ||
        a.sortOrder - b.sortOrder,
    );
}

export type TaxHistoryFigureKind = 'refund' | 'due' | 'even' | 'claimed';

/**
 * The one figure a filed return shows in the history: its refund or the tax
 * it left to pay, with Pro and income to estimate from; else the reliefs it
 * claimed, which every plan sees. Pure.
 */
export function taxHistoryFigure(
  estimate: Pick<TaxEstimate, 'balance' | 'hasIncome' | 'claimedReliefs'>,
  isPro: boolean,
): { kind: TaxHistoryFigureKind; amount: number } {
  if (!isPro || !estimate.hasIncome) {
    return { kind: 'claimed', amount: estimate.claimedReliefs };
  }
  if (estimate.balance < 0) return { kind: 'refund', amount: -estimate.balance };
  if (estimate.balance > 0) return { kind: 'due', amount: estimate.balance };
  return { kind: 'even', amount: 0 };
}
