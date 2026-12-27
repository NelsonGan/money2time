import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import type { Account, TransactionWithRelations } from '~/types';
import { allReceipts } from '~/utils/receiptList';

import { taxCountry } from '../countries';
import { claimValue, transactionValueIn } from '../lib/claimMath';
import type { TaxCountryModule, TaxFilingInfo } from '../lib/country';
import { inTaxYear } from '../lib/entries';
import {
  answersWithPay,
  estimateTax,
  parseIncome,
  type TaxEstimate,
  type TaxIncomeFigures,
  type TaxLineResult,
} from '../lib/estimate';
import { type TaxPeriod, taxPeriod } from '../lib/period';
import type { TaxLine, TaxYearRules } from '../lib/rules';
import type { TaxClaim, TaxProfile } from '../types';

/** One claim (an amount), the entry tagged to it (when there is one) and what it counts for. */
export interface TaxClaimView {
  claim: TaxClaim;
  transaction: TransactionWithRelations | null;
  /** In the profile's currency; null when an older app's claim has an entry that cannot be valued. */
  value: number | null;
  /**
   * Every receipt behind the claim: the tagged entry's own first (they are
   * the entry's to change), then the claim's.
   */
  receipts: { path: string; linked: boolean }[];
  /** A claim on a line that needs receipts, with none (its own or its entry's). */
  missingReceipt: boolean;
}

export interface TaxProfileView {
  profile: TaxProfile;
  country: TaxCountryModule;
  /** The days its tax year covers. */
  period: TaxPeriod;
  rules: TaxYearRules;
  filing: TaxFilingInfo;
  income: TaxIncomeFigures;
  estimate: TaxEstimate;
  resultByLine: ReadonlyMap<string, TaxLineResult>;
  claimsByLine: ReadonlyMap<string, TaxClaimView[]>;
  /** Every entry tagged to a claim of the profile, on any line. */
  claimedIds: ReadonlySet<string>;
  /** What the claims on income lines count of each tagged entry (it is not salary too). */
  claimedAsIncome: ReadonlyMap<string, number>;
  /** An entry's value in the profile's currency (null when it has none; undefined when gone). */
  entryValue: (transactionId: string) => number | null | undefined;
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
  if (!country) return null;
  const income = parseIncome(profile.income);
  const answers = answersWithPay(country, profile.answers, income);
  const rules = country.rules(profile.year, answers);
  if (!rules) return null;
  const period = taxPeriod(country, profile.year);

  const entryValue = (id: string) => {
    const entry = transactionById.get(id);
    if (!entry) return undefined;
    const accountCurrency = entry.accountId ? getAccountById(entry.accountId)?.currency : null;
    return transactionValueIn(entry, rules.currency, accountCurrency);
  };
  const lineByKey = new Map(rules.lines.map((line) => [line.key, line]));

  const claimsByLine = new Map<string, TaxClaimView[]>();
  const claimedIds = new Set<string>();
  const claimedAsIncome = new Map<string, number>();
  const missingReceipts: TaxClaimView[] = [];
  const claimedByLine = new Map<string, number>();
  for (const claim of taxClaims) {
    if (claim.profileId !== profile.id) continue;
    const line = lineByKey.get(claim.reliefKey);
    const transaction = claim.transactionId
      ? (transactionById.get(claim.transactionId) ?? null)
      : null;
    // A claim counts while its line is one the answers give, and is set
    // aside (uncounted, and back if the answers change back) while not. A
    // tagged entry that is gone sets its claim aside too. An older app's
    // claim with no amount follows its entry, as it did there: only while
    // the entry is the line's kind (an expense, or income for an income
    // line) and in the year.
    if (!line) continue;
    if (claim.transactionId) {
      if (!transaction) continue;
      if (
        claim.amount == null &&
        (transaction.type !== line.entryType || !inTaxYear(transaction, period))
      ) {
        continue;
      }
      claimedIds.add(claim.transactionId);
    }
    const value = claimValue(claim, entryValue);
    if (claim.transactionId && line.entryType === 'income' && value != null) {
      claimedAsIncome.set(
        claim.transactionId,
        (claimedAsIncome.get(claim.transactionId) ?? 0) + value,
      );
    }
    const receipts = [
      ...(transaction ? allReceipts(transaction.receiptUri, transaction.extraReceiptUris) : []).map(
        (path) => ({ path, linked: true }),
      ),
      ...claim.receiptUris.map((path) => ({ path, linked: false })),
    ].filter(
      (receipt, index, list) => list.findIndex((other) => other.path === receipt.path) === index,
    );
    const view: TaxClaimView = {
      claim,
      transaction,
      value,
      receipts,
      missingReceipt: line.needsReceipt && receipts.length === 0,
    };
    const list = claimsByLine.get(claim.reliefKey) ?? [];
    list.push(view);
    claimsByLine.set(claim.reliefKey, list);
    if (view.missingReceipt) missingReceipts.push(view);
    claimedByLine.set(claim.reliefKey, (claimedByLine.get(claim.reliefKey) ?? 0) + (value ?? 0));
  }
  for (const list of claimsByLine.values()) {
    list.sort((a, b) => {
      const dateA = a.claim.date ?? a.transaction?.date ?? a.claim.createdAt;
      const dateB = b.claim.date ?? b.transaction?.date ?? b.claim.createdAt;
      return dateA < dateB ? 1 : dateA > dateB ? -1 : 0;
    });
  }

  const estimate = estimateTax(rules, claimedByLine, income);
  return {
    profile,
    country,
    period,
    rules,
    filing: country.filing(profile.year, answers),
    income,
    estimate,
    resultByLine: new Map(estimate.lines.map((result) => [result.line.key, result])),
    claimsByLine,
    claimedIds,
    claimedAsIncome,
    entryValue,
    missingReceipts,
    lineByKey,
  };
}
