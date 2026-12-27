/**
 * Tax Relief as the phone shows it, from the backup's tables: each profile
 * with its estimate, its claims by line and the receipts still missing. The
 * figures come from the app's own rules (`./engine.ts`), and the joining of
 * profiles, claims and entries mirrors the app's `useTaxProfileView`
 * (apps/mobile/features/taxRelief/hooks/useTaxProfileView.ts), so a number
 * here is the number on the phone. Read-only: profiles and claims are
 * changed in the app.
 */
import { dayKeyOf, parseLocalDate } from "../backup/dates.ts";
import { rowReceipts } from "../backup/receipts.ts";
import type { AccountRow, BackupTables, TaxClaimRow, TaxProfileRow, TransactionRow } from "../backup/types.ts";
import {
  answersWithPay,
  claimValue,
  estimateTax,
  parseIncome,
  taxCountryRules,
  taxPeriod,
  transactionValueIn,
  type TaxEstimate,
  type TaxFilingInfo,
  type TaxIncomeFigures,
  type TaxLine,
  type TaxLineResult,
  type TaxPeriod,
  type TaxYearRules,
} from "./engine.ts";

export type TaxProfile = {
  id: string;
  /** ISO 3166-1 alpha-2. */
  country: string;
  /** Year of assessment. */
  year: number;
  name: string;
  answers: Record<string, unknown>;
  income: Record<string, unknown>;
  /** When the return was marked filed; null while still to file. */
  filedAt: string | null;
  sortOrder: number;
  createdAt: string;
};

/** One claim (an amount), with what it counts for and the entry tagged to it. */
export type TaxClaimView = {
  id: string;
  reliefKey: string;
  /** The entry it is tagged to; null for an amount typed in. */
  transactionId: string | null;
  /** Its description; null or empty when it has none (the page then names its entry). */
  label: string | null;
  /** Its own date, else its entry's, else when it was claimed (`YYYY-MM-DD...`). */
  date: string;
  /** In the profile's currency; null when an older app's claim has an entry that cannot be valued. */
  value: number | null;
  /** Every receipt path behind it: its entry's first, then its own, repeats dropped. */
  receipts: string[];
  /** It has at least one receipt (`receipts`). */
  hasReceipt: boolean;
  /** Its line asks for receipts. */
  needsReceipt: boolean;
  /** A claim on a line that needs receipts, with none. */
  missingReceipt: boolean;
};

export type TaxProfileView = {
  rules: TaxYearRules;
  filing: TaxFilingInfo;
  income: TaxIncomeFigures;
  estimate: TaxEstimate;
  resultByLine: ReadonlyMap<string, TaxLineResult>;
  /** The claims that count, newest first. */
  claimsByLine: ReadonlyMap<string, TaxClaimView[]>;
  missingReceipts: TaxClaimView[];
};

export type TaxBookEntry = {
  profile: TaxProfile;
  /** Null for a country or year this website's copy of the rules does not know (a newer app's). */
  view: TaxProfileView | null;
};

/** A JSON object column, or `{}` for anything that is not one (the app's `parseObject`). */
function parseObject(raw: string | null | undefined): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Whether a stored entry date falls in the tax year, on the phone's own clock (the app's `inTaxYear`). */
function inTaxYear(entry: Pick<TransactionRow, "date">, period: TaxPeriod): boolean {
  const date = parseLocalDate(entry.date);
  const day = date ? dayKeyOf(date) : String(entry.date ?? "").slice(0, 10);
  return day >= period.start && day <= period.end;
}

const live = <T extends { deleted_at?: string | null }>(rows: T[] | undefined): T[] => (rows ?? []).filter((row) => !row.deleted_at);

function toProfile(row: TaxProfileRow): TaxProfile {
  return {
    id: row.id,
    country: row.country,
    year: Number(row.year),
    name: row.name ?? "",
    answers: parseObject(row.answers_json),
    income: parseObject(row.income_json),
    filedAt: typeof row.filed_at === "string" ? row.filed_at : null,
    sortOrder: row.sort_order ?? 0,
    createdAt: row.created_at ?? "",
  };
}

/** One profile's page, as the app's `useTaxProfileView`; null when its country or year is not supported. */
export function taxProfileView(
  profile: TaxProfile,
  claims: readonly TaxClaimRow[],
  transactionById: ReadonlyMap<string, TransactionRow>,
  accountById: ReadonlyMap<string, AccountRow>,
  mainCurrency: string,
): TaxProfileView | null {
  const country = taxCountryRules(profile.country);
  if (!country) return null;
  const income = parseIncome(profile.income);
  const answers = answersWithPay(country, profile.answers, income);
  const rules = country.rules(profile.year, answers);
  if (!rules) return null;
  const period = taxPeriod(country, profile.year);

  const entryValue = (id: string) => {
    const entry = transactionById.get(id);
    if (!entry) return undefined;
    const accountCurrency = entry.account_id ? accountById.get(entry.account_id)?.currency : null;
    return transactionValueIn(
      {
        amount: Number(entry.amount ?? 0) || 0,
        currency: entry.currency || mainCurrency,
        reportingCurrency: entry.reporting_currency ?? null,
        reportingAmount: entry.reporting_amount ?? null,
        accountAmount: entry.account_amount ?? null,
      },
      rules.currency,
      accountCurrency,
    );
  };
  const lineByKey = new Map<string, TaxLine>(rules.lines.map((line) => [line.key, line]));

  const claimsByLine = new Map<string, TaxClaimView[]>();
  const missingReceipts: TaxClaimView[] = [];
  const claimedByLine = new Map<string, number>();
  for (const claim of claims) {
    if (claim.profile_id !== profile.id) continue;
    const line = lineByKey.get(claim.relief_key);
    const transactionId = claim.transaction_id || null;
    const transaction = transactionId ? (transactionById.get(transactionId) ?? null) : null;
    // A claim counts while its line is one the answers give; a tagged entry
    // that is gone sets it aside, uncounted. Every claim is an amount now
    // (typed, or taken once from its entry) and does not follow the entry.
    // An older app's claim with no amount still claims its whole entry, and
    // only while that entry is the line's kind (an expense, or income for an
    // income line) and in the year.
    if (!line) continue;
    if (transactionId) {
      if (!transaction) continue;
      if (claim.amount == null && (transaction.type !== line.entryType || !inTaxYear(transaction, period))) continue;
    }
    const amount = claim.amount ?? null;
    const value = claimValue({ amount, transactionId }, entryValue);
    const receipts = [...new Set([...rowReceipts(transaction), ...rowReceipts(claim)])];
    const hasReceipt = receipts.length > 0;
    const view: TaxClaimView = {
      id: claim.id,
      reliefKey: claim.relief_key,
      transactionId,
      label: claim.label ?? null,
      date: claim.date || transaction?.date || claim.created_at || "",
      value,
      receipts,
      hasReceipt,
      needsReceipt: line.needsReceipt,
      missingReceipt: line.needsReceipt && !hasReceipt,
    };
    const list = claimsByLine.get(claim.relief_key) ?? [];
    list.push(view);
    claimsByLine.set(claim.relief_key, list);
    if (view.missingReceipt) missingReceipts.push(view);
    claimedByLine.set(claim.relief_key, (claimedByLine.get(claim.relief_key) ?? 0) + (value ?? 0));
  }
  for (const list of claimsByLine.values()) list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const estimate = estimateTax(rules, claimedByLine, income);
  return {
    rules,
    filing: country.filing(profile.year, answers),
    income,
    estimate,
    resultByLine: new Map(estimate.lines.map((result) => [result.line.key, result])),
    claimsByLine,
    missingReceipts,
  };
}

/**
 * Every live tax profile in the backup, in the app's order (year, then its
 * own order), each with its page. Claims count only the backup's live
 * entries; the phone already sends only the open ledger's profiles. A backup
 * from an app without Tax Relief has none.
 */
export function taxBook(tables: Pick<BackupTables, "transactions" | "accounts" | "tax_profiles" | "tax_claims">, mainCurrency: string): TaxBookEntry[] {
  const profiles = live(tables.tax_profiles)
    .filter((row) => typeof row.id === "string" && typeof row.country === "string" && Number.isFinite(Number(row.year)))
    .map(toProfile)
    .sort((a, b) => a.year - b.year || a.sortOrder - b.sortOrder || (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
  if (profiles.length === 0) return [];
  const profileIds = new Set(profiles.map((profile) => profile.id));
  const claims = live(tables.tax_claims)
    .filter((claim) => profileIds.has(claim.profile_id))
    .sort((a, b) => ((a.created_at ?? "") < (b.created_at ?? "") ? -1 : (a.created_at ?? "") > (b.created_at ?? "") ? 1 : 0));
  const transactionById = new Map(live(tables.transactions).map((row) => [row.id, row]));
  const accountById = new Map((tables.accounts ?? []).map((row) => [row.id, row]));
  return profiles.map((profile) => ({
    profile,
    view: taxProfileView(profile, claims, transactionById, accountById, mainCurrency),
  }));
}

/**
 * The profile to open on, as the app's `pickTaxProfile` with nothing chosen:
 * the oldest year still in its filing season on `today` (`YYYY-MM-DD`; in
 * May the return being filed is last year's), else the latest year's.
 */
export function defaultTaxProfile(book: readonly TaxBookEntry[], today: string): TaxBookEntry | null {
  const byYear = [...book].sort((a, b) => a.profile.year - b.profile.year || a.profile.sortOrder - b.profile.sortOrder);
  const open = byYear.find((entry) => {
    const ends = taxCountryRules(entry.profile.country)?.filingSeasonEnds(entry.profile.year);
    return ends != null && ends >= today;
  });
  return open ?? byYear[byYear.length - 1] ?? null;
}

/**
 * The next instalment or revision date on or after `today` (`YYYY-MM-DD`),
 * or null once the year's schedule is past (or there is none).
 */
export function nextDeadline(filing: TaxFilingInfo, today: string): TaxFilingInfo["schedule"][number] | null {
  return filing.schedule.find((deadline) => deadline.date >= today) ?? null;
}
