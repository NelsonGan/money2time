import type { TaxCapGroup, TaxLine, TaxYearRules } from '../../lib/rules';
import {
  childTotal,
  claimsSpouse,
  hasBusiness,
  isJoint,
  type MalaysiaAnswers,
  paysAlimony,
  type YoungestChild,
} from './answers';
import type { MalaysiaYearTable } from './years';

/**
 * Turns a year's table (./years) and a profile's answers into the lines of
 * that profile's return. Which lines a person gets is decided here; how much
 * each gives is the table's. Malaysian personal income tax for resident
 * individuals (ITA 1967 s46-s49, s6A rebates, s44 donations).
 */

const YOUNGEST_ORDER: readonly YoungestChild[] = ['upTo2', 'upTo12', 'upTo18'];

/** Whether the youngest child's band is at or under `limit`. Pure. */
function youngestAtMost(youngest: YoungestChild, limit: YoungestChild): boolean {
  const at = YOUNGEST_ORDER.indexOf(youngest);
  return at !== -1 && at <= YOUNGEST_ORDER.indexOf(limit);
}

/** The children reliefs the answers give in a year, in ringgit. Pure. */
export function childReliefAmount(table: MalaysiaYearTable, answers: MalaysiaAnswers): number {
  const c = answers.children;
  const r = table.child;
  const full =
    c.under18 * r.under18 +
    c.preUniversity * r.preUniversity +
    c.higherEducation * r.higherEducation +
    c.disabled * r.disabled +
    c.disabledStudying * r.disabledStudying;
  // s48(4): halved when someone else (a former spouse) claims the same child.
  return answers.childHalfShare ? full / 2 : full;
}

function expense(
  key: string,
  icon: string,
  cap: number | null,
  extra: Partial<TaxLine> = {},
): TaxLine {
  return {
    key,
    kind: 'expense',
    section: 'spending',
    icon,
    cap,
    entryType: 'expense',
    needsReceipt: true,
    ...extra,
  };
}

function statement(key: string, icon: string, cap: number | null, group?: string): TaxLine {
  return {
    key,
    kind: 'statement',
    section: 'statements',
    icon,
    cap,
    group,
    entryType: 'expense',
    needsReceipt: false,
  };
}

/** The rules a Malaysian profile's answers give for one year. Pure. */
export function malaysiaRules(table: MalaysiaYearTable, answers: MalaysiaAnswers): TaxYearRules {
  const lines: TaxLine[] = [];
  const auto = (key: string, icon: string, amount: number) =>
    lines.push({
      key,
      kind: 'auto',
      section: 'automatic',
      icon,
      cap: amount,
      autoAmount: amount,
      entryType: 'expense',
      needsReceipt: false,
    });

  // Automatic, from the answers.
  auto('individual', 'taxes', table.individual);
  if (answers.disabled) auto('disabled_self', 'heart', table.disabledSelf);
  if (claimsSpouse(answers)) auto('spouse', 'couple', table.spouse);
  // s47(1)(b): only with spouse relief (no income, or filing jointly).
  if (claimsSpouse(answers) && answers.spouseDisabled) {
    auto('disabled_spouse', 'heart', table.disabledSpouse);
  }
  const children = childReliefAmount(table, answers);
  if (children > 0) auto('children', 'children', children);

  // Statements and contributions.
  lines.push(
    statement('epf', 'retirement', table.epf, 'epf_life'),
    statement('life_insurance', 'shield', table.lifeInsurance, 'epf_life'),
    { ...statement('prs', 'piggy-bank', table.prs), more: true },
    statement('edu_med_insurance', 'health-insurance', table.eduMedInsurance),
    statement('socso', 'globe-shield', table.socso),
  );
  // s47(2)-(3): what was paid, within the RM4,000 it shares with spouse
  // relief, so only when spouse relief is not claimed.
  if (paysAlimony(answers)) lines.push(statement('alimony', 'couple', table.spouse));
  if (table.lindung != null) {
    lines.push({
      ...statement('lindung', 'globe-shield', table.lindung),
      more: true,
    });
  }
  lines.push({ ...statement('sspn', 'savings-jar', table.sspn), more: true });

  // Spending with receipts: the everyday reliefs first, then medical
  // (whose lines share one cap) and the rest.
  lines.push(
    expense('lifestyle', 'laptop', table.lifestyle.cap, {
      copyKey: table.lifestyle.copyKey,
    }),
    expense('sports', 'badminton', table.sports, { group: 'sports' }),
  );
  if (table.sportsShoes != null) {
    lines.push(
      expense('sports_shoes', 'sneaker', table.sportsShoes, {
        group: 'sports',
      }),
    );
  }
  const hasChildren = childTotal(answers.children) > 0;
  const medical = { group: 'medical' };
  lines.push(expense('medical_serious', 'medical-bag', table.medicalCap, medical));
  if (answers.marital === 'married') {
    lines.push(
      expense('fertility', 'heart-pulse', table.medicalCap, {
        ...medical,
        more: true,
      }),
    );
  }
  lines.push(
    expense('vaccination', 'syringe', table.vaccination, medical),
    expense('dental', 'tooth', table.dental, medical),
    expense('checkup', 'stethoscope', table.checkup, medical),
  );
  // For a child of 18 or under.
  if (hasChildren && answers.youngestChild !== 'older') {
    lines.push(
      expense('learning_disability', 'puzzle', table.learningDisability, {
        ...medical,
        more: true,
      }),
    );
  }
  const babyInYear = hasChildren && youngestAtMost(answers.youngestChild, 'upTo2');
  if (babyInYear && table.postnatal != null) {
    lines.push(expense('postnatal', 'pram', table.postnatal, medical));
  }
  if (babyInYear && table.breastfeedingInMedical != null) {
    lines.push(
      expense('breastfeeding', 'baby', table.breastfeedingInMedical, {
        ...medical,
        copyKey: 'breastfeeding_medical',
      }),
    );
  }
  if (answers.parents) {
    lines.push(
      expense('parents_medical', 'elderly', table.parents.cap, {
        group: 'parents',
        copyKey: table.parents.copyKey,
      }),
      expense('parents_checkup', 'stethoscope', table.parents.checkup, {
        group: 'parents',
      }),
    );
  }
  if (
    answers.disabled ||
    (answers.marital === 'married' && answers.spouseDisabled) ||
    answers.children.disabled + answers.children.disabledStudying > 0 ||
    answers.parents
  ) {
    lines.push(expense('disability_equipment', 'hearing-aid', table.disabilityEquipment));
  }
  lines.push(
    expense('education', 'graduation-cap', table.education.cap, {
      group: 'education',
      copyKey: table.education.copyKey,
      more: true,
    }),
    ...table.education.sublines.map((sub) =>
      expense(sub.key, sub.icon, sub.cap, {
        group: 'education',
        more: true,
      }),
    ),
  );
  if (table.tourism != null) {
    lines.push(expense('tourism', 'museum', table.tourism, { more: true }));
  }
  if (hasChildren && youngestAtMost(answers.youngestChild, table.childcare.youngestUpTo)) {
    lines.push(expense('childcare', 'childcare', table.childcare.cap));
  }
  if (babyInYear && table.breastfeedingStandalone != null) {
    lines.push(
      expense('breastfeeding', 'baby', table.breastfeedingStandalone, {
        limitNote: 'once_two_years',
      }),
    );
  }
  lines.push(
    expense('sustainability', 'ev-charger', table.sustainability, {
      limitNote: 'once_in_window',
      more: true,
    }),
  );
  if (answers.firstHome !== 'none' && table.homeLoanInterest) {
    const cap =
      answers.firstHome === 'upTo500k'
        ? table.homeLoanInterest.upTo500k
        : table.homeLoanInterest.upTo750k;
    lines.push(
      expense('home_loan_interest', 'house', cap, {
        needsReceipt: false,
        limitNote: 'three_years',
      }),
    );
  }

  // Business and rental: the light Form B tracker.
  const tracked = (
    key: TaxLine['kind'] & string,
    icon: string,
    entryType: 'income' | 'expense',
  ): TaxLine => ({
    key,
    kind: key,
    section: 'business',
    icon,
    cap: null,
    entryType,
    needsReceipt: entryType === 'expense',
  });
  if (hasBusiness(answers)) {
    lines.push(
      tracked('business_income', 'freelance', 'income'),
      tracked('business_expense', 'briefcase', 'expense'),
    );
  }
  if (answers.incomeTypes.includes('rental')) {
    lines.push(
      tracked('rental_income', 'keys', 'income'),
      tracked('rental_expense', 'property-tax', 'expense'),
    );
  }

  // Off income before reliefs (donations), and off the tax after (zakat).
  const donation = (key: string, extra: Partial<TaxLine> = {}): TaxLine => ({
    key,
    kind: 'deduction',
    section: 'adjustments',
    icon: 'donation',
    cap: null,
    entryType: 'expense',
    needsReceipt: true,
    more: true,
    ...extra,
  });
  lines.push(donation('donations'), donation('donations_government', { fullDeduction: true }));
  if (answers.zakat) {
    lines.push({
      key: 'zakat',
      kind: 'rebate',
      section: 'adjustments',
      icon: 'charity',
      cap: null,
      entryType: 'expense',
      needsReceipt: true,
    });
  }

  const groups: TaxCapGroup[] = [
    { key: 'medical', cap: table.medicalCap, icon: 'medical-bag' },
    { key: 'epf_life', cap: table.epfLifeCap, icon: 'retirement' },
    { key: 'education', cap: table.education.cap, icon: 'graduation-cap' },
    { key: 'sports', cap: table.sports, icon: 'badminton' },
    { key: 'parents', cap: table.parents.cap, icon: 'elderly' },
  ];

  return {
    country: 'MY',
    year: table.year,
    currency: 'MYR',
    status: table.status,
    bands: table.bands,
    lines,
    groups,
    form: hasBusiness(answers) ? 'B' : 'BE',
    donationShare: table.donationShare,
    // s6A(2)(b): a second rebate with spouse relief or alimony.
    rebate: { ...table.rebate, spouseLines: ['spouse', 'alimony'] },
    joint: isJoint(answers),
  };
}
