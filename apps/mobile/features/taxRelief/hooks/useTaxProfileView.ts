import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import type { Account, TransactionWithRelations } from '~/types';

import { taxCountry } from '../countries';
import { claimValue, transactionValueIn } from '../lib/claimMath';
import type { TaxCountryModule, TaxFilingInfo } from '../lib/country';
import { inTaxYear } from '../lib/entries';
import {
  estimateTax,
  parseIncome,
  type TaxEstimate,
  type TaxIncomeFigures,
  type TaxLineResult,
} from '../lib/estimate';
import type { TaxLine, TaxYearRules } from '../lib/rules';
import type { TaxClaim, TaxProfile } from '../types';

/** One claim with the entry it claims (when there is one) and what it counts for. */
export interface TaxClaimView {
  claim: TaxClaim;
  transaction: TransactionWithRelations | null;
  /** In the profile's currency; null when the entry cannot be valued. */
  value: number | null;
  /** A claim on a line that needs receipts, with no receipt photo (on its entry, or its own for an amount typed in). */
  missingReceipt: boolean;
}

export interface TaxProfileView {
  profile: TaxProfile;
  country: TaxCountryModule;
  rules: TaxYearRules;
  filing: TaxFilingInfo;
  income: TaxIncomeFigures;
  estimate: TaxEstimate;
  resultByLine: ReadonlyMap<string, TaxLineResult>;
  claimsByLine: ReadonlyMap<string, TaxClaimView[]>;
  /** Every entry claimed in the profile, on any line. */
  claimedIds: ReadonlySet<string>;
  missingReceipts: TaxClaimView[];
  lineByKey: ReadonlyMap<string, TaxLine>;
}

/**
 * Everything a Tax Relief page shows for one profile, derived from the
 * profile, its claims and the ledger's entries. Null when the profile is gone
 * or its country or year is not supported by this app version.
 */
export function useTaxProfileView(profileId: string | null | undefined): TaxProfileView | null {
  const { taxProfiles, taxClaims, getAccountById } = useApp();
  const { transactions } = useTransactions();

  return useMemo(() => {
    const profile = taxProfiles.find((candidate) => candidate.id === profileId);
    if (!profile) return null;
    const transactionById = new Map(transactions.map((entry) => [entry.id, entry]));
    return buildTaxProfileView(profile, taxClaims, transactionById, getAccountById);
  }, [getAccountById, profileId, taxClaims, taxProfiles, transactions]);
}

/** The views of several profiles at once (the filing history), in the given order. */
export function useTaxProfileViews(profiles: readonly TaxProfile[]): TaxProfileView[] {
  const { taxClaims, getAccountById } = useApp();
  const { transactions } = useTransactions();

  return useMemo(() => {
    if (profiles.length === 0) return [];
    const transactionById = new Map(transactions.map((entry) => [entry.id, entry]));
    return profiles.flatMap((profile) => {
      const view = buildTaxProfileView(profile, taxClaims, transactionById, getAccountById);
      return view ? [view] : [];
    });
  }, [getAccountById, profiles, taxClaims, transactions]);
}

function buildTaxProfileView(
  profile: TaxProfile,
  taxClaims: readonly TaxClaim[],
  transactionById: ReadonlyMap<string, TransactionWithRelations>,
  getAccountById: (id: string) => Account | undefined,
): TaxProfileView | null {
  const country = taxCountry(profile.country);
  const rules = country?.rules(profile.year, profile.answers);
  if (!country || !rules) return null;

  const entryValue = (id: string) => {
    const entry = transactionById.get(id);
    if (!entry) return undefined;
    const accountCurrency = entry.accountId ? getAccountById(entry.accountId)?.currency : null;
    return transactionValueIn(entry, rules.currency, accountCurrency);
  };
  const lineByKey = new Map(rules.lines.map((line) => [line.key, line]));

  const claimsByLine = new Map<string, TaxClaimView[]>();
  const claimedIds = new Set<string>();
  const missingReceipts: TaxClaimView[] = [];
  const claimedByLine = new Map<string, number>();
  for (const claim of taxClaims) {
    if (claim.profileId !== profile.id) continue;
    const line = lineByKey.get(claim.reliefKey);
    const transaction = claim.transactionId
      ? (transactionById.get(claim.transactionId) ?? null)
      : null;
    // A claim counts while its line is one the answers give and its entry
    // still exists, is in the year and is the line's kind (an expense, or
    // income for an income line). Otherwise it is set aside, uncounted, and
    // comes back if the answers or the entry change back.
    if (!line) continue;
    if (claim.transactionId) {
      if (
        !transaction ||
        transaction.type !== line.entryType ||
        !inTaxYear(transaction, profile.year)
      ) {
        continue;
      }
      claimedIds.add(claim.transactionId);
    }
    const value = claimValue(claim, entryValue);
    const view: TaxClaimView = {
      claim,
      transaction,
      value,
      missingReceipt:
        line.needsReceipt && !(transaction ? transaction.receiptUri : claim.receiptUri),
    };
    const list = claimsByLine.get(claim.reliefKey) ?? [];
    list.push(view);
    claimsByLine.set(claim.reliefKey, list);
    if (view.missingReceipt) missingReceipts.push(view);
    claimedByLine.set(claim.reliefKey, (claimedByLine.get(claim.reliefKey) ?? 0) + (value ?? 0));
  }
  for (const list of claimsByLine.values()) {
    list.sort((a, b) => {
      const dateA = a.transaction?.date ?? a.claim.date ?? a.claim.createdAt;
      const dateB = b.transaction?.date ?? b.claim.date ?? b.claim.createdAt;
      return dateA < dateB ? 1 : dateA > dateB ? -1 : 0;
    });
  }

  const income = parseIncome(profile.income);
  const estimate = estimateTax(rules, claimedByLine, income);
  return {
    profile,
    country,
    rules,
    filing: country.filing(profile.year, profile.answers),
    income,
    estimate,
    resultByLine: new Map(estimate.lines.map((result) => [result.line.key, result])),
    claimsByLine,
    claimedIds,
    missingReceipts,
    lineByKey,
  };
}
