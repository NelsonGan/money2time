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
  /** Total reliefs allowed after any overall personal relief cap. */
  reliefs: number;
  /** True when total reliefs exceeded `rules.reliefCap` (e.g. Singapore's S$80,000 cap). */
  reliefCapHit: boolean;
  /** Deductible employment expenses offset against salary (Singapore). */
  employmentExpenses: number;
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
  earnedIncome?: number,
): TaxLineResult[] {
  const groupLeft = new Map(rules.groups.map((group) => [group.key, group.cap]));
  const allowedByKey = new Map<string, number>();
  const effectiveCapFor = (line: TaxLine): number => {
    if (line.cap == null) return Infinity;
    const offset = (line.offsetBy ?? []).reduce(
      (sum, key) => sum + (allowedByKey.get(key) ?? 0),
      0,
    );
    return Math.max(0, line.cap - offset);
  };
  const results = rules.lines.map((line): TaxLineResult => {
    let claimed: number;
    if (line.kind === 'auto') {
      const raw =
        earnedIncome != null && line.computeAuto
          ? line.computeAuto(earnedIncome)
          : (line.autoAmount ?? 0);
      claimed =
        line.capToEarnedIncome && earnedIncome != null
          ? Math.min(raw, Math.max(0, earnedIncome))
          : raw;
    } else {
      claimed = claimedByLine.get(line.key) ?? 0;
    }
    if (!isReliefLine(line)) {
      const rounded = roundMoney(claimed);
      allowedByKey.set(line.key, rounded);
      return {
        line,
        claimed: rounded,
        allowed: rounded,
        limit: null,
        remaining: null,
      };
    }
    const groupCap = line.group ? (groupLeft.get(line.group) ?? Infinity) : Infinity;
    const lineCap = effectiveCapFor(line);
    const allowed = Math.max(0, Math.min(claimed, lineCap, groupCap));
    if (line.group && groupLeft.has(line.group)) {
      groupLeft.set(line.group, groupCap - allowed);
    }
    const roundedAllowed = roundMoney(allowed);
    allowedByKey.set(line.key, roundedAllowed);
    return {
      line,
      claimed: roundMoney(claimed),
      allowed: roundedAllowed,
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
    const lineCap = effectiveCapFor(result.line);
    const limit = Math.min(lineCap, result.allowed + groupLeftAfter);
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
  const rawSum = (kind: TaxLine['kind']) =>
    rules.lines
      .filter((line) => line.kind === kind)
      .reduce((total, line) => total + roundMoney(claimedByLine.get(line.key) ?? 0), 0);
  const employmentExpenses = Math.min(income.salary, rawSum('employment_expense'));
  const employmentNet = Math.max(0, income.salary - employmentExpenses);
  // A business loss comes off the year's other income (Malaysia: ITA 1967
  // s44(2); Singapore: IRAS, a trade loss against other income of the same
  // YA), down to nothing, never into a spouse's income on a joint return. A
  // rental loss does not, so it stops at 0.
  const businessNet = rawSum('business_income') - rawSum('business_expense');
  const rentalNet = Math.max(0, rawSum('rental_income') - rawSum('rental_expense'));
  const spouseIncome = rules.joint ? income.spouse : 0;
  const grossAggregateIncome =
    Math.max(0, income.salary + businessNet + rentalNet + income.other) + spouseIncome;
  const aggregateIncome =
    Math.max(0, employmentNet + businessNet + rentalNet + income.other) + spouseIncome;
  // Any income entered, before losses: a loss that cancels the salary still
  // leaves an estimate (and the refund of the tax withheld from it).
  const hasIncome =
    income.salary +
      rawSum('business_income') +
      rawSum('rental_income') +
      income.other +
      spouseIncome >
    0;
  const earnedIncome = Math.max(0, employmentNet + businessNet);
  const lines = allocateLines(rules, claimedByLine, hasIncome ? earnedIncome : undefined);
  const automaticReliefs = sumOf(lines, ['auto']);
  const claimedReliefs = sumOf(lines, ['statement', 'expense']);
  const uncappedReliefs = automaticReliefs + claimedReliefs;
  const reliefCapHit = rules.reliefCap != null && uncappedReliefs > rules.reliefCap;
  const reliefs =
    rules.reliefCap != null ? Math.min(uncappedReliefs, rules.reliefCap) : uncappedReliefs;
  const deductions = lines.filter((result) => result.line.kind === 'deduction');
  const deductionTotal = (list: readonly TaxLineResult[]) =>
    list.reduce(
      (total, result) => total + result.allowed * (result.line.deductionMultiplier ?? 1),
      0,
    );
  const shared = deductions.filter((result) => !result.line.fullDeduction);
  const full = deductions.filter((result) => result.line.fullDeduction);
  const donations = Math.min(
    aggregateIncome,
    Math.min(deductionTotal(shared), aggregateIncome * rules.donationShare) + deductionTotal(full),
  );
  const totalIncome = aggregateIncome - donations;
  const rebateClaims = sumOf(lines, ['rebate']);
  const spouseRebate = (withClaims: boolean) =>
    lines.some(
      (result) =>
        rules.rebate.spouseLines.includes(result.line.key) &&
        result.allowed > 0 &&
        (withClaims || result.line.kind === 'auto'),
    );

  const actual = taxSteps(rules, totalIncome, reliefs, rebateClaims, spouseRebate(true));
  const withoutEarnedIncome = Math.max(0, income.salary + businessNet);
  const withoutLines =
    employmentExpenses > 0
      ? allocateLines(rules, new Map(), hasIncome ? withoutEarnedIncome : undefined)
      : lines;
  const withoutAutomatic = sumOf(withoutLines, ['auto']);
  const autoOnlyReliefs =
    rules.reliefCap != null ? Math.min(withoutAutomatic, rules.reliefCap) : withoutAutomatic;
  const withoutClaims = taxSteps(
    rules,
    grossAggregateIncome,
    autoOnlyReliefs,
    rebateClaims,
    spouseRebate(false),
  );
  const paid = income.withheld + income.instalments;

  return {
    lines,
    automaticReliefs: roundMoney(automaticReliefs),
    claimedReliefs: roundMoney(claimedReliefs),
    reliefs: roundMoney(reliefs),
    reliefCapHit,
    employmentExpenses: roundMoney(employmentExpenses),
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
    hasIncome,
  };
}

/**
 * What claiming `amount` more on a line would take off the tax payable, after
 * its limits, rebates and zakat: the estimate run again with it. `replacing`
 * is a claim already on the line that `amount` stands in for (an edit): the
 * saving is then against the line without it. Pure.
 */
export function taxSavingFor(
  rules: TaxYearRules,
  estimate: TaxEstimate,
  income: TaxIncomeFigures,
  lineKey: string,
  amount: number,
  replacing = 0,
): number {
  if (amount <= 0 || !estimate.hasIncome) return 0;
  const claimed = new Map(estimate.lines.map((result) => [result.line.key, result.claimed]));
  const rest = Math.max(0, (claimed.get(lineKey) ?? 0) - replacing);
  let before = estimate;
  if (replacing > 0) {
    claimed.set(lineKey, rest);
    before = estimateTax(rules, claimed, income);
  }
  claimed.set(lineKey, rest + amount);
  const more = estimateTax(rules, claimed, income);
  return roundMoney(Math.max(0, before.taxPayable - more.taxPayable));
}
