import { roundMoney } from './claimMath';
import { isReliefLine, type TaxLine, taxOnIncome, type TaxYearRules } from './rules';

/**
 * The "Income & tax paid" figures behind the estimate, as stored in
 * `tax_profiles.income_json`. Business and rental income come from the
 * profile's claims instead, and donations and zakat too.
 */
export interface TaxIncomeFigures {
  /** Employment income: salary, bonus, allowances. */
  salary: number;
  /** Tax already withheld from pay (Malaysia's PCB). */
  withheld: number;
  /** Tax instalments already paid (Malaysia's CP500). */
  instalments: number;
  /** Any other taxable income (dividends over the exempt amount, royalties...). */
  other: number;
  /** The spouse's income, added when assessed jointly. */
  spouse: number;
  /** Whether the user saved the figures (else they are a prefill or empty). */
  confirmed: boolean;
}

export const EMPTY_INCOME: TaxIncomeFigures = {
  salary: 0,
  withheld: 0,
  instalments: 0,
  other: 0,
  spouse: 0,
  confirmed: false,
};

function money(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

export function parseIncome(raw: Record<string, unknown>): TaxIncomeFigures {
  return {
    salary: money(raw.salary),
    withheld: money(raw.withheld),
    instalments: money(raw.instalments),
    other: money(raw.other),
    spouse: money(raw.spouse),
    confirmed: raw.confirmed === true,
  };
}

export interface TaxLineResult {
  line: TaxLine;
  /** What the claims add up to (or the automatic amount). */
  claimed: number;
  /** What counts after the line's and its group's limits. */
  allowed: number;
  /** The most it can still give: its own cap, and what its group has left. Null with no cap. */
  limit: number | null;
  /** How much more would still count. Null with no cap. */
  remaining: number | null;
}

export interface TaxEstimate {
  lines: TaxLineResult[];
  /** Reliefs given by the answers alone. */
  automaticReliefs: number;
  /** Reliefs from what the user claimed (statements and spending). */
  claimedReliefs: number;
  reliefs: number;
  businessNet: number;
  rentalNet: number;
  /** Every source added up (employment, net business and rental, other). */
  aggregateIncome: number;
  donations: number;
  chargeableIncome: number;
  /** Tax on chargeable income, before rebates. */
  tax: number;
  rebates: number;
  taxPayable: number;
  /** PCB and instalments already paid. */
  paid: number;
  /** Positive: still to pay. Negative: the refund. */
  balance: number;
  /** What the user's claims (reliefs and donations) take off the tax. */
  taxSaved: number;
  /** Whether there is any income to estimate from. */
  hasIncome: boolean;
}

/**
 * Each line's claimed total against its limits, in the order the rules list
 * them: a line takes from its group's shared cap first come, first served.
 * Pure.
 */
export function allocateLines(
  rules: TaxYearRules,
  claimedByLine: ReadonlyMap<string, number>,
): TaxLineResult[] {
  const groupLeft = new Map(rules.groups.map((group) => [group.key, group.cap]));
  const results = rules.lines.map((line): TaxLineResult => {
    const claimed =
      line.kind === 'auto' ? (line.autoAmount ?? 0) : (claimedByLine.get(line.key) ?? 0);
    if (!isReliefLine(line)) {
      return {
        line,
        claimed: roundMoney(claimed),
        allowed: roundMoney(claimed),
        limit: null,
        remaining: null,
      };
    }
    const groupCap = line.group ? (groupLeft.get(line.group) ?? Infinity) : Infinity;
    const lineCap = line.cap ?? Infinity;
    const allowed = Math.max(0, Math.min(claimed, lineCap, groupCap));
    if (line.group && groupLeft.has(line.group)) {
      groupLeft.set(line.group, groupCap - allowed);
    }
    return {
      line,
      claimed: roundMoney(claimed),
      allowed: roundMoney(allowed),
      limit: null,
      remaining: null,
    };
  });
  // Limits once every line has taken its share of its group.
  for (const result of results) {
    if (!isReliefLine(result.line) || result.line.cap == null) continue;
    const groupLeftAfter = result.line.group
      ? (groupLeft.get(result.line.group) ?? Infinity)
      : Infinity;
    const limit = Math.min(result.line.cap, result.allowed + groupLeftAfter);
    result.limit = roundMoney(limit);
    result.remaining = roundMoney(Math.max(0, limit - result.allowed));
  }
  return results;
}

function sumOf(results: readonly TaxLineResult[], kinds: readonly TaxLine['kind'][]): number {
  return results
    .filter((result) => kinds.includes(result.line.kind))
    .reduce((total, result) => total + result.allowed, 0);
}

interface TaxSteps {
  chargeableIncome: number;
  tax: number;
  rebates: number;
  taxPayable: number;
}

function taxSteps(
  rules: TaxYearRules,
  totalIncome: number,
  reliefs: number,
  zakat: number,
  spouseRebate: boolean,
): TaxSteps {
  const chargeableIncome = Math.max(0, totalIncome - reliefs);
  const tax = taxOnIncome(chargeableIncome, rules.bands);
  const rebate =
    chargeableIncome <= rules.rebate.threshold ? rules.rebate.amount * (spouseRebate ? 2 : 1) : 0;
  const afterRebate = Math.max(0, tax - rebate);
  // Zakat comes off what is left, never below zero (no refund of the excess).
  const zakatRebate = Math.min(zakat, afterRebate);
  return {
    chargeableIncome: roundMoney(chargeableIncome),
    tax,
    rebates: roundMoney(tax - afterRebate + zakatRebate),
    taxPayable: roundMoney(afterRebate - zakatRebate),
  };
}

/**
 * The year's estimate: income less donations less reliefs is chargeable
 * income; its tax less rebates is what is payable; less what was already paid
 * is the balance (or, when negative, the refund). Pure.
 */
export function estimateTax(
  rules: TaxYearRules,
  claimedByLine: ReadonlyMap<string, number>,
  income: TaxIncomeFigures,
): TaxEstimate {
  const lines = allocateLines(rules, claimedByLine);
  const automaticReliefs = sumOf(lines, ['auto']);
  const claimedReliefs = sumOf(lines, ['statement', 'expense']);
  const reliefs = automaticReliefs + claimedReliefs;
  const businessNet = Math.max(
    0,
    sumOf(lines, ['business_income']) - sumOf(lines, ['business_expense']),
  );
  const rentalNet = Math.max(0, sumOf(lines, ['rental_income']) - sumOf(lines, ['rental_expense']));
  const aggregateIncome =
    income.salary + businessNet + rentalNet + income.other + (rules.joint ? income.spouse : 0);
  const deductions = lines.filter((result) => result.line.kind === 'deduction');
  const shared = deductions.filter((result) => !result.line.fullDeduction);
  const full = deductions.filter((result) => result.line.fullDeduction);
  const donations = Math.min(
    aggregateIncome,
    Math.min(sumOf(shared, ['deduction']), aggregateIncome * rules.donationShare) +
      sumOf(full, ['deduction']),
  );
  const totalIncome = aggregateIncome - donations;
  const zakat = sumOf(lines, ['rebate']);
  const spouseRebate = (withClaims: boolean) =>
    lines.some(
      (result) =>
        rules.rebate.spouseLines.includes(result.line.key) &&
        result.allowed > 0 &&
        (withClaims || result.line.kind === 'auto'),
    );

  const actual = taxSteps(rules, totalIncome, reliefs, zakat, spouseRebate(true));
  const withoutClaims = taxSteps(
    rules,
    aggregateIncome,
    automaticReliefs,
    zakat,
    spouseRebate(false),
  );
  const paid = income.withheld + income.instalments;

  return {
    lines,
    automaticReliefs: roundMoney(automaticReliefs),
    claimedReliefs: roundMoney(claimedReliefs),
    reliefs: roundMoney(reliefs),
    businessNet: roundMoney(businessNet),
    rentalNet: roundMoney(rentalNet),
    aggregateIncome: roundMoney(aggregateIncome),
    donations: roundMoney(donations),
    chargeableIncome: actual.chargeableIncome,
    tax: actual.tax,
    rebates: actual.rebates,
    taxPayable: actual.taxPayable,
    paid: roundMoney(paid),
    balance: roundMoney(actual.taxPayable - paid),
    taxSaved: roundMoney(Math.max(0, withoutClaims.taxPayable - actual.taxPayable)),
    hasIncome: aggregateIncome > 0,
  };
}

/**
 * What claiming `amount` more on a line would take off the tax payable, after
 * its limits, rebates and zakat: the estimate run again with it. Pure.
 */
export function taxSavingFor(
  rules: TaxYearRules,
  estimate: TaxEstimate,
  income: TaxIncomeFigures,
  lineKey: string,
  amount: number,
): number {
  if (amount <= 0 || !estimate.hasIncome) return 0;
  const claimed = new Map(estimate.lines.map((result) => [result.line.key, result.claimed]));
  claimed.set(lineKey, (claimed.get(lineKey) ?? 0) + amount);
  const more = estimateTax(rules, claimed, income);
  return roundMoney(Math.max(0, estimate.taxPayable - more.taxPayable));
}
