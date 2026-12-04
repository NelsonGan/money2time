/**
 * The setup answers of a Malaysian tax profile, as stored in
 * `tax_profiles.answers_json`. Every field has a default, so a profile written
 * by an older or newer app (a missing or unknown value) still reads.
 */
export type MaritalStatus = 'single' | 'married' | 'divorced' | 'widowed';
export type IncomeType = 'salary' | 'business' | 'rental' | 'investment';
export type SpouseIncome = 'none' | 'has_income';
export type Assessment = 'separate' | 'joint';
/** The youngest child's age band: what childcare, breastfeeding and the rest need. */
export type YoungestChild = 'none' | 'upTo2' | 'upTo12' | 'upTo18' | 'older';
/** A first home bought on an SPA signed 2025 to 2027, by price. */
export type FirstHome = 'none' | 'upTo500k' | 'upTo750k';

export interface ChildCounts {
  /** Under 18, unmarried. */
  under18: number;
  /** 18 and over, in A-Level, certificate, matriculation or preparatory study. */
  preUniversity: number;
  /** 18 and over, in a diploma or higher (degree or higher abroad). */
  higherEducation: number;
  /** Disabled, any age, not studying at diploma level or higher. */
  disabled: number;
  /** Disabled and 18 or over in a diploma or higher. */
  disabledStudying: number;
}

export interface MalaysiaAnswers {
  /** Stayed in Malaysia 182 days or more in the year. */
  resident: boolean;
  marital: MaritalStatus;
  /** Registered OKU (disabled person) with JKM. */
  disabled: boolean;
  incomeTypes: IncomeType[];
  spouseIncome: SpouseIncome;
  assessment: Assessment;
  spouseDisabled: boolean;
  /** Pays a former wife alimony under a formal agreement (asked when spouse relief is not claimed). */
  alimony: boolean;
  children: ChildCounts;
  youngestChild: YoungestChild;
  /** Someone outside the marriage (a former spouse) claims the same children: each claims half. */
  childHalfShare: boolean;
  /** Parents or grandparents living in Malaysia. */
  parents: boolean;
  firstHome: FirstHome;
  zakat: boolean;
}

export const EMPTY_CHILDREN: ChildCounts = {
  under18: 0,
  preUniversity: 0,
  higherEducation: 0,
  disabled: 0,
  disabledStudying: 0,
};

export const DEFAULT_MALAYSIA_ANSWERS: MalaysiaAnswers = {
  resident: true,
  marital: 'single',
  disabled: false,
  incomeTypes: ['salary'],
  spouseIncome: 'has_income',
  assessment: 'separate',
  spouseDisabled: false,
  alimony: false,
  children: EMPTY_CHILDREN,
  youngestChild: 'none',
  childHalfShare: false,
  parents: false,
  firstHome: 'none',
  zakat: false,
};

const MARITAL: readonly MaritalStatus[] = ['single', 'married', 'divorced', 'widowed'];
const INCOME_TYPES: readonly IncomeType[] = ['salary', 'business', 'rental', 'investment'];
const YOUNGEST: readonly YoungestChild[] = ['none', 'upTo2', 'upTo12', 'upTo18', 'older'];
const FIRST_HOME: readonly FirstHome[] = ['none', 'upTo500k', 'upTo750k'];

function pick<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return typeof value === 'string' && (options as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function count(value: unknown): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) : 0;
  return Math.min(Math.max(n, 0), 20);
}

/** A stored answers object as answers, every missing or unknown value at its default. Pure. */
export function parseMalaysiaAnswers(raw: Record<string, unknown>): MalaysiaAnswers {
  const d = DEFAULT_MALAYSIA_ANSWERS;
  const children =
    raw.children && typeof raw.children === 'object'
      ? (raw.children as Record<string, unknown>)
      : {};
  const incomeTypes = Array.isArray(raw.incomeTypes)
    ? INCOME_TYPES.filter((type) => (raw.incomeTypes as unknown[]).includes(type))
    : d.incomeTypes;
  return {
    resident: bool(raw.resident, d.resident),
    marital: pick(raw.marital, MARITAL, d.marital),
    disabled: bool(raw.disabled, d.disabled),
    incomeTypes,
    spouseIncome: pick(raw.spouseIncome, ['none', 'has_income'] as const, d.spouseIncome),
    assessment: pick(raw.assessment, ['separate', 'joint'] as const, d.assessment),
    spouseDisabled: bool(raw.spouseDisabled, d.spouseDisabled),
    alimony: bool(raw.alimony, d.alimony),
    children: {
      under18: count(children.under18),
      preUniversity: count(children.preUniversity),
      higherEducation: count(children.higherEducation),
      disabled: count(children.disabled),
      disabledStudying: count(children.disabledStudying),
    },
    // No children counted means none, whatever age was picked before.
    youngestChild:
      childTotal({
        under18: count(children.under18),
        preUniversity: count(children.preUniversity),
        higherEducation: count(children.higherEducation),
        disabled: count(children.disabled),
        disabledStudying: count(children.disabledStudying),
      }) === 0
        ? 'none'
        : pick(raw.youngestChild, YOUNGEST, 'upTo18'),
    childHalfShare: bool(raw.childHalfShare, d.childHalfShare),
    parents: bool(raw.parents, d.parents),
    firstHome: pick(raw.firstHome, FIRST_HOME, d.firstHome),
    zakat: bool(raw.zakat, d.zakat),
  };
}

export function childTotal(children: ChildCounts): number {
  return (
    children.under18 +
    children.preUniversity +
    children.higherEducation +
    children.disabled +
    children.disabledStudying
  );
}

/** Married, with a spouse whose relief the user claims (no income, or joint assessment). */
export function claimsSpouse(answers: MalaysiaAnswers): boolean {
  return (
    answers.marital === 'married' &&
    (answers.spouseIncome === 'none' || answers.assessment === 'joint')
  );
}

/** Assessed jointly with a spouse who has income. */
export function isJoint(answers: MalaysiaAnswers): boolean {
  return (
    answers.marital === 'married' &&
    answers.spouseIncome === 'has_income' &&
    answers.assessment === 'joint'
  );
}

/**
 * Pays a former wife alimony that counts: it shares RM4,000 with spouse
 * relief, so not when that is claimed (s47(3)).
 */
export function paysAlimony(answers: MalaysiaAnswers): boolean {
  return answers.alimony && answers.marital !== 'single' && !claimsSpouse(answers);
}

/** Has business income, so files Form B. */
export function hasBusiness(answers: MalaysiaAnswers): boolean {
  return answers.incomeTypes.includes('business');
}

/** Has income tax is not withheld from (business, rental): LHDN's CP500 instalments may apply. */
export function hasNonEmploymentIncome(answers: MalaysiaAnswers): boolean {
  return answers.incomeTypes.includes('business') || answers.incomeTypes.includes('rental');
}
