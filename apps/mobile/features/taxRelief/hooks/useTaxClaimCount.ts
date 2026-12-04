import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';

import { taxCountryRules } from '../countries/core';
import { inTaxYear } from '../lib/entries';

/**
 * How many entries are claimed across the open ledger's profiles, counting
 * only the claims that count (a deleted entry, or one on a line the answers no
 * longer give, does not): what the free claim limit is measured against.
 */
export function useTaxClaimCount(): number {
  const { taxProfiles, taxClaims } = useApp();
  const { transactions } = useTransactions();
  return useMemo(() => {
    const byId = new Map(transactions.map((entry) => [entry.id, entry]));
    const linesByProfile = new Map(
      taxProfiles.map((profile) => {
        const rules = taxCountryRules(profile.country)?.rules(profile.year, profile.answers);
        return [
          profile.id,
          {
            year: profile.year,
            lines: new Map(rules?.lines.map((line) => [line.key, line])),
          },
        ];
      }),
    );
    let count = 0;
    for (const claim of taxClaims) {
      if (!claim.transactionId) continue;
      const profile = linesByProfile.get(claim.profileId);
      const line = profile?.lines.get(claim.reliefKey);
      const entry = byId.get(claim.transactionId);
      if (!profile || !line || !entry) continue;
      if (entry.type !== line.entryType || !inTaxYear(entry, profile.year)) continue;
      count += 1;
    }
    return count;
  }, [taxClaims, taxProfiles, transactions]);
}
