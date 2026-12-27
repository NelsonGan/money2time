import { roundMoney } from './claimMath';
import {
  isReliefLine,
  type TaxCapGroup,
  type TaxContext,
  type TaxExtra,
  type TaxLine,
  taxOnIncome,
  type TaxYearRules,
} from './rules';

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

/**
 * A profile's answers, with pay among its kinds of income once pay was typed
 * in. Pay is taxed whether Salary was picked or not, so the contributions and
 * allowances that go with it have to come too. Malaysia and Singapore, whose
 * setup is their own, read their answers as they are. Pure.
 */
export function answersWithPay(
  country: { questions?: unknown },
  answers: Record<string, unknown>,
  income: Pick<TaxIncomeFigures, 'salary'>,
): Record<string, unknown> {
  const types = answers.incomeTypes;
  if (!country.questions || income.salary <= 0) return answers;
  if (!Array.isArray(types) || types.includes('salary')) return answers;
  return { ...answers, incomeTypes: ['salary', ...types] };
}

export interface TaxLineResult {
  line: TaxLine;
  /** What the claims add up to (or the automatic amount). */
  claimed: number;
  /** What counts after the line's and its group's limits. */
  allowed: number;
  /** What that gives: the deduction, or the credit. */
  value: number;
  /** Its own limit as it stands (a share of income, or less what other lines used). Null with none. */
  cap: number | null;
  /** Only the part above this counts. */
  floor: number;
  /** Nothing was added yet: this is worked out from pay. */
  assumed: boolean;
  /** The most it can still give: its own cap, and what its group has left. Null with no cap. */
  limit: number | null;
  /** How much more would still count. Null with no cap. */
  remaining: number | null;
}

export interface TaxEstimate {
  lines: TaxLineResult[];
  /** The shared limits, each as it stands (a share of income worked out). */
  groups: readonly TaxCapGroup[];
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
  /** The part of it taxed on a scale of its own, outside the chargeable income. */
  apart: number;
  donations: number;
  chargeableIncome: number;
  /** Tax on chargeable income, before rebates. */
  tax: number;
  rebates: number;
  /** Taxes worked out beside it (a surcharge, a municipal tax), in the country's order. */
  extras: readonly TaxExtra[];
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
  const groupLeft = new Map(rules.groups.map((group) => [group.key, group.cap ?? Infinity]));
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
      return plainResult(line, rounded, rounded);
    }
    const groupCap = line.group ? (groupLeft.get(line.group) ?? Infinity) : Infinity;
    const lineCap = effectiveCapFor(line);
    const allowed = Math.max(0, Math.min(claimed, lineCap, groupCap));
    if (line.group && groupLeft.has(line.group)) {
      groupLeft.set(line.group, groupCap - allowed);
    }
    const roundedAllowed = roundMoney(allowed);
    allowedByKey.set(line.key, roundedAllowed);
    return plainResult(line, roundMoney(claimed), roundedAllowed);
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
    result.cap = result.line.offsetBy ? result.limit : result.line.cap;
  }
  return results;
}

/** A line where all that is allowed counts, before its limits are filled in. */
function plainResult(line: TaxLine, claimed: number, allowed: number): TaxLineResult {
  return {
    line,
    claimed,
    allowed,
    value: allowed,
    cap: null,
    floor: 0,
    assumed: false,
    limit: null,
    remaining: null,
  };
}

function isIncomeLine(line: TaxLine): boolean {
  return line.section === 'business';
}

/** What the person claimed on each line: nothing for one worked out from pay or answers. Pure. */
export function claimsOf(results: readonly TaxLineResult[]): Map<string, number> {
  return new Map(
    results
      .filter((result) => !result.assumed && result.line.kind !== 'auto')
      .map((result) => [result.line.key, result.claimed]),
  );
}

/** The year's income as typed and claimed, and whether there is any (before losses). */
function incomeOf(
  rules: TaxYearRules,
  claimedByLine: ReadonlyMap<string, number>,
  income: TaxIncomeFigures,
) {
  const sum = (kind: TaxLine['kind']) =>
    rules.lines
      .filter((line) => line.kind === kind)
      .reduce((total, line) => total + roundMoney(claimedByLine.get(line.key) ?? 0), 0);
  const spouse = rules.joint ? income.spouse : 0;
  return {
    sum,
    spouse,
    // A loss that cancels the salary still leaves an estimate (and the refund
    // of the tax withheld from it).
    hasIncome:
      income.salary +
        sum('business_income') +
        sum('rental_income') +
        sum('investment_income') +
        income.other +
        spouse +
        (rules.answered ?? 0) >
      0,
  };
}

/**
 * Every line of a country with its own arithmetic, in order, against limits
 * and floors that may follow income, with what each gives. Pure.
 */
function workOutLines(
  rules: TaxYearRules,
  claimedByLine: ReadonlyMap<string, number>,
  income: TaxIncomeFigures,
): {
  context: TaxContext;
  /** Everything added up, losses taken off, below zero too. */
  sumOfAll: number;
  lines: TaxLineResult[];
  groups: TaxCapGroup[];
  hasIncome: boolean;
} {
  const { sum, spouse, hasIncome } = incomeOf(rules, claimedByLine, income);
  const values = new Map<string, number>();
  const businessNet = sum('business_income') - sum('business_expense');
  const rentalNet = sum('rental_income') - sum('rental_expense');
  const sumOfAll =
    income.salary + sum('investment_income') + income.other + spouse + businessNet + rentalNet;
  const context: TaxContext = {
    income: { ...income, spouse },
    businessNet,
    rentalNet,
    total: Math.max(0, sumOfAll),
    value: (key) => values.get(key) ?? 0,
    claimed: (key) => claimedByLine.get(key) ?? 0,
  };
  // Lines and groups ask for it in turn, each after the lines it reads.
  const share = (part: number) =>
    hasIncome ? Math.max(0, part * (rules.base ?? ((c) => c.total))(context)) : Infinity;
  const groupCaps = new Map<string, number>();
  const groupUsed = new Map<string, number>();
  const groupCap = (group: TaxCapGroup) => {
    const cap =
      groupCaps.get(group.key) ??
      Math.min(group.cap ?? Infinity, group.capShare == null ? Infinity : share(group.capShare));
    groupCaps.set(group.key, cap);
    return cap;
  };
  const groupLeft = (line: TaxLine) => {
    const group = rules.groups.find((candidate) => candidate.key === line.group);
    if (!group) return Infinity;
    return Math.max(0, groupCap(group) - (groupUsed.get(group.key) ?? 0));
  };

  const lines = rules.lines.map((line): TaxLineResult => {
    if (line.kind === 'auto') {
      const amount = roundMoney(
        hasIncome && line.autoOf ? line.autoOf(context) : (line.autoAmount ?? 0),
      );
      values.set(line.key, amount);
      return plainResult(line, amount, amount);
    }
    const typed = claimedByLine.get(line.key) ?? 0;
    if (!isReliefLine(line)) {
      const amount = roundMoney(typed);
      values.set(line.key, amount);
      return plainResult(line, amount, amount);
    }
    const assumed = typed === 0 && hasIncome && line.assumed ? line.assumed(context) : 0;
    const claimed = typed || Math.max(0, assumed);
    const floors = [
      line.floor,
      line.floorShare != null && hasIncome ? share(line.floorShare) : undefined,
    ].filter((floor) => floor != null);
    const floor =
      hasIncome && line.floorOf
        ? Math.max(0, line.floorOf(context))
        : floors.length > 0
          ? Math.min(...floors)
          : 0;
    const offset = (line.offsetBy ?? []).reduce((total, key) => total + (values.get(key) ?? 0), 0);
    const cap = Math.max(
      0,
      Math.min(
        (line.cap ?? Infinity) - offset,
        line.capShare == null ? Infinity : share(line.capShare),
        hasIncome && line.capOf ? line.capOf(context) : Infinity,
      ),
    );
    const allowed = Math.min(Math.max(0, claimed - floor), cap, groupLeft(line));
    if (line.group) groupUsed.set(line.group, (groupUsed.get(line.group) ?? 0) + allowed);
    const value = line.gives ? line.gives(allowed, context) : allowed * (line.rate ?? 1);
    values.set(line.key, value);
    return {
      ...plainResult(line, roundMoney(claimed), roundMoney(allowed)),
      value: roundMoney(value),
      cap: Number.isFinite(cap) ? roundMoney(cap) : null,
      floor: roundMoney(floor),
      assumed: assumed > 0,
    };
  });
  // Limits once every line has taken its share of its group.
  for (const result of lines) {
    if (!isReliefLine(result.line) || result.line.kind === 'auto') continue;
    const limit = Math.min(result.cap ?? Infinity, result.allowed + groupLeft(result.line));
    if (!Number.isFinite(limit)) continue;
    result.limit = roundMoney(limit);
    result.remaining = roundMoney(Math.max(0, limit - result.allowed));
  }
  const groups = rules.groups.map((group) => {
    const cap = groupCap(group);
    return { ...group, cap: Number.isFinite(cap) ? roundMoney(cap) : null };
  });
  return { context, sumOfAll, lines, groups, hasIncome };
}

/** What comes off income, as credits do not, in a country with its own arithmetic. */
function offIncome(lines: readonly TaxLineResult[]): number {
  return lines
    .filter(({ line }) => isReliefLine(line) && line.effect !== 'tax')
    .reduce((sum, result) => sum + result.value, 0);
}

/**
 * What a loss of the business or of rent did not take off other income: the
 * law keeps it for later income of its kind. Found by working the year out with
 * the loss and without, before anything else comes off. Pure.
 */
function lossesWaiting(
  rules: TaxYearRules,
  compute: NonNullable<TaxYearRules['compute']>,
  claimedByLine: ReadonlyMap<string, number>,
  income: TaxIncomeFigures,
  { businessNet, rentalNet }: TaxContext,
): number {
  const losses = { business: Math.max(0, -businessNet), rental: Math.max(0, -rentalNet) };
  type Kind = keyof typeof losses;
  const without = (...kinds: Kind[]) => {
    const claims = new Map(claimedByLine);
    for (const kind of kinds) {
      const costs = `${kind}_expense`;
      claims.set(costs, (claims.get(costs) ?? 0) - losses[kind]);
    }
    return claims;
  };
  const taxed = (claims: ReadonlyMap<string, number>, more = 0) => {
    const { context, lines } = workOutLines(rules, claims, {
      ...income,
      other: income.other + more,
    });
    const { apart = 0, chargeable } = compute(context);
    const off = offIncome(lines);
    return { chargeable, off, before: apart + chargeable + off };
  };
  const waiting = (kind: Kind, other: Kind) => {
    const loss = losses[kind];
    if (loss === 0) return 0;
    // Without the other loss, which could hide what this one does.
    const alone = without(other);
    const left = taxed(alone);
    // Nor does it show once nothing is left to tax: then beside enough income.
    const more = left.chargeable > 0 ? 0 : loss + left.off;
    const used = taxed(without('business', 'rental'), more).before - taxed(alone, more).before;
    return loss - Math.min(loss, Math.max(0, used));
  };
  return waiting('business', 'rental') + waiting('rental', 'business');
}

/** The estimate of a country with its own arithmetic: its lines, then its steps. Pure. */
function estimateByCountry(
  rules: TaxYearRules,
  compute: NonNullable<TaxYearRules['compute']>,
  claimedByLine: ReadonlyMap<string, number>,
  income: TaxIncomeFigures,
): TaxEstimate {
  const { context, sumOfAll, lines, groups, hasIncome } = workOutLines(
    rules,
    claimedByLine,
    income,
  );
  const steps = compute(context);
  // The same year with none of the person's own claims, only their income.
  const incomeClaims = new Map(
    rules.lines
      .filter(isIncomeLine)
      .map((line) => [line.key, claimedByLine.get(line.key) ?? 0] as const),
  );
  const without = compute(workOutLines(rules, incomeClaims, income).context);
  const total = (wanted: (result: TaxLineResult) => boolean) =>
    roundMoney(
      lines
        .filter((result) => isReliefLine(result.line) && wanted(result))
        .reduce((sum, result) => sum + result.allowed, 0),
    );
  const paid = income.withheld + income.instalments;
  const apart = steps.apart ?? 0;
  const counted = apart + steps.chargeable;
  const added =
    sumOfAll +
    (rules.answered ?? 0) +
    lossesWaiting(rules, compute, claimedByLine, income, context);
  const aggregate = Math.max(counted, steps.total ?? added);
  return {
    lines,
    groups,
    automaticReliefs: total(({ line }) => line.kind === 'auto' && line.effect !== 'tax'),
    claimedReliefs: total(({ line, assumed }) => line.kind !== 'auto' && !assumed),
    reliefs: roundMoney(aggregate - counted),
    reliefCapHit: false,
    employmentExpenses: 0,
    businessNet: roundMoney(context.businessNet),
    rentalNet: roundMoney(context.rentalNet),
    aggregateIncome: roundMoney(aggregate),
    apart: roundMoney(apart),
    donations: 0,
    chargeableIncome: roundMoney(steps.chargeable),
    tax: roundMoney(steps.tax),
    rebates: roundMoney(steps.credits),
    extras: (steps.extras ?? [])
      .map(({ key, amount }) => ({ key, amount: roundMoney(amount) }))
      .filter((extra) => extra.amount !== 0),
    taxPayable: roundMoney(steps.payable),
    paid: roundMoney(paid),
    balance: roundMoney(steps.payable - paid),
    taxSaved: roundMoney(Math.max(0, without.payable - steps.payable)),
    hasIncome,
  };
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
  if (rules.compute) return estimateByCountry(rules, rules.compute, claimedByLine, income);
  const { sum: rawSum, spouse: spouseIncome, hasIncome } = incomeOf(rules, claimedByLine, income);
  const employmentExpenses = Math.min(income.salary, rawSum('employment_expense'));
  const employmentNet = Math.max(0, income.salary - employmentExpenses);
  // A business loss comes off the year's other income (Malaysia: ITA 1967
  // s44(2); Singapore: IRAS, a trade loss against other income of the same
  // YA), down to nothing, never into a spouse's income on a joint return. A
  // rental loss does not, so it stops at 0.
  const businessNet = rawSum('business_income') - rawSum('business_expense');
  const rentalNet = Math.max(0, rawSum('rental_income') - rawSum('rental_expense'));
  const grossAggregateIncome =
    Math.max(0, income.salary + businessNet + rentalNet + income.other) + spouseIncome;
  const aggregateIncome =
    Math.max(0, employmentNet + businessNet + rentalNet + income.other) + spouseIncome;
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
    groups: rules.groups,
    automaticReliefs: roundMoney(automaticReliefs),
    claimedReliefs: roundMoney(claimedReliefs),
    reliefs: roundMoney(reliefs),
    reliefCapHit,
    employmentExpenses: roundMoney(employmentExpenses),
    businessNet: roundMoney(businessNet),
    rentalNet: roundMoney(rentalNet),
    aggregateIncome: roundMoney(aggregateIncome),
    apart: 0,
    donations: roundMoney(donations),
    chargeableIncome: actual.chargeableIncome,
    tax: actual.tax,
    rebates: actual.rebates,
    extras: [],
    taxPayable: actual.taxPayable,
    paid: roundMoney(paid),
    balance: roundMoney(actual.taxPayable - paid),
    taxSaved: roundMoney(Math.max(0, withoutClaims.taxPayable - actual.taxPayable)),
    hasIncome,
  };
}

/**
 * How much more to claim for all that is left of a line's limit to count: over
 * what is missing to its floor, and in place of a figure worked out from pay,
 * which an own claim replaces. Pure.
 */
export function claimToFill(result: TaxLineResult): number {
  if (!result.remaining) return 0;
  const toFloor = Math.max(0, result.floor - result.claimed);
  return roundMoney(result.remaining + toFloor + (result.assumed ? result.claimed : 0));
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
  const claimed = claimsOf(estimate.lines);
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
