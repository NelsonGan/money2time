import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';

import { taxCountryRules } from '../countries/core';
import { inTaxYear } from '../lib/entries';
import { answersWithPay, parseIncome } from '../lib/estimate';
import { taxPeriod } from '../lib/period';

/**
 * How many entries are tagged to claims across the open ledger's profiles,
 * counting only the claims that count, as useTaxProfileView counts them (a
 * gone entry, or a line the answers no longer give, does not; an older app's
 * claim with no amount also needs its entry in the year and of the line's
 * kind): what the free claim limit is measured against. Amounts typed in with
 * no entry tagged are not limited.
 */
export function useTaxClaimCount(): number {
  const { taxProfiles, taxClaims } = useApp();
  const { transactions } = useTransactions();
  return useMemo(() => {
    const byId = new Map(transactions.map((entry) => [entry.id, entry]));
    const linesByProfile = new Map(
      taxProfiles.map((profile) => {
        const country = taxCountryRules(profile.country);
        const rules = country?.rules(
          profile.year,
          answersWithPay(country, profile.answers, parseIncome(profile.income)),
        );
        return [
          profile.id,
          {
            period: taxPeriod(country, profile.year),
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
      if (
        claim.amount == null &&
        (entry.type !== line.entryType || !inTaxYear(entry, profile.period))
      ) {
        continue;
      }
      count += 1;
    }
    return count;
  }, [taxClaims, taxProfiles, transactions]);
}
