import type { TaxLine, TaxYearRules } from '../../lib/rules';
import { hasSgBusiness, hasSgEarnedIncome, sgChildTotal, type SingaporeAnswers } from './answers';
import type { SingaporeYearTable } from './years';

/**
 * Turns a Singapore year table (./years) and a profile's answers into the
 * lines of that profile's return. Singapore personal income tax for resident
 * individuals (Income Tax Act 1947 s39, s37 donations, s42A PTR).
 */

/** Qualifying / Handicapped Child Relief (QCR / HCR) in dollars. Pure. */
export function sgChildReliefAmount(table: SingaporeYearTable, answers: SingaporeAnswers): number {
  const full =
    answers.children.qualifying * table.child.qualifying +
    answers.children.disabled * table.child.disabled;
  return answers.childHalfShare ? full / 2 : full;
}

/** Parent / Handicapped Parent Relief (up to 2 dependants) in dollars. Pure. */
export function sgParentReliefAmount(table: SingaporeYearTable, answers: SingaporeAnswers): number {
  const p = answers.parents;
  return (
    p.staying * table.parent.staying +
    p.notStaying * table.parent.notStaying +
    p.stayingDisabled * table.parent.stayingDisabled +
    p.notStayingDisabled * table.parent.notStayingDisabled
  );
}

/**
 * NSman Relief in dollars. Under IRAS rules, an individual who qualifies for
 * both NSman Self and NSman Wife/Parent Relief receives whichever is higher
 * (they do not stack). Pure.
 */
export function sgNsmanReliefAmount(table: SingaporeYearTable, answers: SingaporeAnswers): number {
  if (answers.citizenship !== 'citizen_pr') return 0;
  const self = answers.nsmanSelf === 'none' ? 0 : table.nsman.self[answers.nsmanSelf];
  const family =
    answers.nsmanFamily === 'wife'
      ? table.nsman.wife
      : answers.nsmanFamily === 'parent'
        ? table.nsman.parent
        : 0;
  return Math.max(self, family);
}

/**
 * Working Mother's Child Relief (WMCR) in dollars.
 * Pre-2024 children are always older than 2024+ children, so birth order is
 * uniquely determined: positions 1..pre use percentage of earned income
 * (15% / 20% / 25%) and positions pre+1..pre+from use fixed dollar amounts
 * (S$8,000 / S$10,000 / S$12,000). Each child's combined QCR/HCR + WMCR is
 * capped at S$50,000, and total WMCR across all children is capped at 100% of
 * the mother's net earned income (when earned income is supplied). Pure.
 */
export function sgWmcrAmount(
  table: SingaporeYearTable,
  answers: SingaporeAnswers,
  earnedIncome: number,
): number {
  if (answers.marital === 'single' || !answers.workingMother || !hasSgEarnedIncome(answers)) {
    return 0;
  }
  const totalKids = sgChildTotal(answers.children);
  if (totalKids === 0) return 0;
  const pre = Math.min(answers.wmcrPre2024, totalKids);
  const from = Math.min(answers.wmcrFrom2024, totalKids - pre);
  if (pre + from === 0) return 0;

  // Conservative per-child QCR/HCR base for the S$50,000 combined cap.
  const childBases: number[] = [
    ...Array<number>(answers.children.qualifying).fill(table.child.qualifying),
    ...Array<number>(answers.children.disabled).fill(table.child.disabled),
  ];
  const baseAt = (index: number) => childBases[index] ?? table.child.qualifying;

  let preTotal = 0;
  if (earnedIncome > 0) {
    for (let i = 0; i < pre; i += 1) {
      const rate = table.wmcr.pre2024Rates[Math.min(i, 2)] ?? table.wmcr.pre2024Rates[2];
      const perChildCap = Math.max(0, table.child.combinedCap - baseAt(i));
      preTotal += Math.min(earnedIncome * rate, perChildCap);
    }
  }

  let fromTotal = 0;
  for (let j = 0; j < from; j += 1) {
    const order = pre + j;
    const fixed = table.wmcr.from2024Amounts[Math.min(order, 2)] ?? table.wmcr.from2024Amounts[2];
    const perChildCap = Math.max(0, table.child.combinedCap - baseAt(order));
    fromTotal += Math.min(fixed, perChildCap);
  }

  const total =
    earnedIncome > 0
      ? Math.min(preTotal + fromTotal, earnedIncome * table.wmcr.maxRateTotal)
      : fromTotal;
  return Math.round(total * 100) / 100;
}

function statement(
  key: string,
  icon: string,
  cap: number | null,
  extra: Partial<TaxLine> = {},
): TaxLine {
  return {
    key,
    kind: 'statement',
    section: 'statements',
    icon,
    cap,
    entryType: 'expense',
    needsReceipt: false,
    ...extra,
  };
}

/** The rules a Singapore profile's answers give for one income year. Pure. */
export function singaporeRules(table: SingaporeYearTable, answers: SingaporeAnswers): TaxYearRules {
  const lines: TaxLine[] = [];
  const auto = (key: string, icon: string, amount: number, extra: Partial<TaxLine> = {}) =>
    lines.push({
      key,
      kind: 'auto',
      section: 'automatic',
      icon,
      cap: extra.computeAuto ? null : amount,
      autoAmount: amount,
      entryType: 'expense',
      needsReceipt: false,
      ...extra,
    });

  const earned = hasSgEarnedIncome(answers);
  const isCitizenPr = answers.citizenship === 'citizen_pr';

  // Automatic reliefs from the answers.
  if (earned) {
    const eir = answers.disabled
      ? table.earnedIncomeDisabled[answers.ageBand]
      : table.earnedIncome[answers.ageBand];
    auto('sg_earned_income', 'taxes', eir, { capToEarnedIncome: true });
  }
  if (answers.marital === 'married' && answers.spouseSupport !== 'none') {
    const disabledSpouse = answers.spouseSupport === 'disabled_spouse';
    auto('sg_spouse', 'couple', disabledSpouse ? table.spouseDisabled : table.spouse, {
      copyKey: disabledSpouse ? 'sg_spouse_disabled' : 'sg_spouse',
    });
  }
  const childRelief = sgChildReliefAmount(table, answers);
  if (childRelief > 0) auto('sg_children', 'children', childRelief);

  const totalKids = sgChildTotal(answers.children);
  const wmcrPre =
    answers.workingMother && earned && answers.marital !== 'single'
      ? Math.min(answers.wmcrPre2024, totalKids)
      : 0;
  const wmcrFrom =
    answers.workingMother && earned && answers.marital !== 'single'
      ? Math.min(answers.wmcrFrom2024, Math.max(0, totalKids - wmcrPre))
      : 0;
  if (wmcrPre + wmcrFrom > 0) {
    const fixed = sgWmcrAmount(table, answers, 0);
    auto('sg_wmcr', 'baby', fixed, {
      capToEarnedIncome: true,
      ...(wmcrPre > 0
        ? {
            computeAuto: (earnedIncome: number) => sgWmcrAmount(table, answers, earnedIncome),
            copyKey: wmcrFrom > 0 ? 'sg_wmcr_mixed' : 'sg_wmcr_percent',
          }
        : {}),
    });
  }
  if (
    answers.workingMother &&
    earned &&
    answers.marital !== 'single' &&
    answers.grandparentCaregiver
  ) {
    auto('sg_grandparent_caregiver', 'childcare', table.grandparentCaregiver);
  }
  const parentRelief = sgParentReliefAmount(table, answers);
  if (parentRelief > 0) auto('sg_parents', 'elderly', parentRelief);
  if (answers.disabledSiblings > 0) {
    auto('sg_disabled_siblings', 'heart', answers.disabledSiblings * table.disabledSibling);
  }
  const nsman = sgNsmanReliefAmount(table, answers);
  if (nsman > 0) auto('sg_nsman', 'shield', nsman);

  // Statements & contributions (CPF, SRS, Life Insurance).
  // CPF lines precede Life Insurance so `offsetBy` deducts allowed CPF from the S$5,000 cap.
  // When both employed and self-employed, total CPF relief shares the S$37,740 CPF Annual Limit.
  if (isCitizenPr && answers.incomeTypes.includes('salary')) {
    lines.push(statement('sg_cpf_employee', 'retirement', table.cpfEmployeeCap));
  }
  if (isCitizenPr && hasSgBusiness(answers)) {
    lines.push(
      statement('sg_cpf_self_employed', 'retirement', table.cpfSelfEmployedCap, {
        ...(answers.incomeTypes.includes('salary') ? { offsetBy: ['sg_cpf_employee'] } : {}),
      }),
    );
  }
  if (isCitizenPr) {
    lines.push(
      statement('sg_cpf_topup_self', 'savings-jar', table.cpfTopUpSelfCap),
      statement('sg_cpf_topup_family', 'savings-jar', table.cpfTopUpFamilyCap),
    );
  }
  lines.push(
    statement('sg_srs', 'piggy-bank', isCitizenPr ? table.srsCitizenPrCap : table.srsForeignerCap),
    statement('sg_life_insurance', 'health-insurance', table.lifeInsuranceCap, {
      offsetBy: ['sg_cpf_employee', 'sg_cpf_self_employed'],
      more: isCitizenPr,
    }),
  );

  // Deductible employment expenses (offset against salary before earned income & reliefs).
  if (answers.incomeTypes.includes('salary')) {
    lines.push({
      key: 'sg_employment_expense',
      kind: 'employment_expense',
      section: 'spending',
      icon: 'briefcase',
      cap: null,
      entryType: 'expense',
      needsReceipt: true,
      more: true,
    });
  }

  // Business and rental: tracked on Income & tax paid.
  const tracked = (
    key: 'business_income' | 'business_expense' | 'rental_income' | 'rental_expense',
    icon: string,
    entryType: 'income' | 'expense',
    copyKey?: string,
  ): TaxLine => ({
    key,
    kind: key,
    section: 'business',
    icon,
    cap: null,
    copyKey,
    entryType,
    needsReceipt: entryType === 'expense',
  });
  if (hasSgBusiness(answers)) {
    lines.push(
      tracked('business_income', 'freelance', 'income'),
      tracked('business_expense', 'briefcase', 'expense'),
    );
  }
  if (answers.incomeTypes.includes('rental')) {
    lines.push(
      tracked('rental_income', 'keys', 'income'),
      tracked('rental_expense', 'property-tax', 'expense', 'sg_rental_expense'),
    );
  }

  // Donations (250% tax deduction, outside the S$80,000 relief cap) and Parenthood Tax Rebate.
  lines.push({
    key: 'sg_donations',
    kind: 'deduction',
    section: 'adjustments',
    icon: 'donation',
    cap: null,
    entryType: 'expense',
    needsReceipt: true,
    fullDeduction: true,
    deductionMultiplier: table.donationMultiplier,
  });
  if (answers.hasPtr && answers.marital !== 'single' && totalKids > 0) {
    lines.push({
      key: 'sg_ptr',
      kind: 'rebate',
      section: 'adjustments',
      icon: 'charity',
      cap: null,
      entryType: 'expense',
      needsReceipt: false,
    });
  }

  return {
    country: 'SG',
    year: table.year,
    currency: 'SGD',
    status: table.status,
    bands: table.bands,
    lines,
    groups: [],
    form: hasSgBusiness(answers) ? 'B' : 'B1',
    donationShare: 1,
    reliefCap: table.reliefCap,
    rebate: { threshold: 0, amount: 0, spouseLines: [] },
    joint: false,
  };
}
