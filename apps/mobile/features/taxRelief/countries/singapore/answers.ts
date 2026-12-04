/**
 * The setup answers of a Singapore tax profile, as stored in
 * `tax_profiles.answers_json`. Every field has a default, so a profile written
 * by an older or newer app (a missing or unknown value) still reads.
 */
export type SgCitizenship = 'citizen_pr' | 'foreigner';
export type SgAgeBand = 'under55' | '55to59' | '60plus';
export type SgMaritalStatus = 'single' | 'married' | 'divorced' | 'widowed';
export type SgIncomeType = 'salary' | 'business' | 'rental' | 'investment';
export type SgSpouseSupport = 'none' | 'spouse' | 'disabled_spouse';
export type SgNsmanSelf =
  | 'none'
  | 'general_no_activity'
  | 'general_active'
  | 'kah_no_activity'
  | 'kah_active';
export type SgNsmanFamily = 'none' | 'wife' | 'parent';

export interface SgChildCounts {
  /** Unmarried, under 16 or studying full-time, income S$8,000 or less (QCR). */
  qualifying: number;
  /** Unmarried, physically or mentally disabled, any age (HCR). */
  disabled: number;
}

export interface SgParentCounts {
  /** Parent / grandparent living with you, aged 55+, income S$8,000 or less. */
  staying: number;
  /** Not living with you, aged 55+, income S$8,000 or less, spent at least S$2,000. */
  notStaying: number;
  /** Living with you, physically or mentally disabled. */
  stayingDisabled: number;
  /** Not living with you, physically or mentally disabled, spent at least S$2,000. */
  notStayingDisabled: number;
}

export interface SingaporeAnswers {
  /** Singapore tax resident in the income year (SC/PR normally residing, or 183+ days). */
  resident: boolean;
  /** Citizen / PR (CPF eligible, S$15,300 SRS) or Foreigner (no CPF, S$35,700 SRS). */
  citizenship: SgCitizenship;
  /** Age as of 31 December of the income year (for Earned Income Relief). */
  ageBand: SgAgeBand;
  marital: SgMaritalStatus;
  /** Physical or mental disability (higher Earned Income Relief). */
  disabled: boolean;
  incomeTypes: SgIncomeType[];
  /** Supporting a spouse with income S$8,000 or less (or disabled spouse). */
  spouseSupport: SgSpouseSupport;
  children: SgChildCounts;
  /** Split QCR/HCR 50/50 with spouse. */
  childHalfShare: boolean;
  /** Married, divorced or widowed working mother claiming WMCR for SC children. */
  workingMother: boolean;
  /** Singapore Citizen children born/adopted before 1 Jan 2024 (15% / 20% / 25% of earned income). */
  wmcrPre2024: number;
  /** Singapore Citizen children born/adopted from 1 Jan 2024 (S$8,000 / S$10,000 / S$12,000). */
  wmcrFrom2024: number;
  /** Working mother whose parent/grandparent in Singapore cares for a child (GCR S$3,000). */
  grandparentCaregiver: boolean;
  /** Has available Parenthood Tax Rebate (PTR) balance to track. */
  hasPtr: boolean;
  /** Up to 2 eligible parents, parents-in-law, grandparents or grandparents-in-law. */
  parents: SgParentCounts;
  /** Physically or mentally disabled siblings / siblings-in-law supported. */
  disabledSiblings: number;
  /** NSman Self Relief tier (for Citizens / PRs). */
  nsmanSelf: SgNsmanSelf;
  /** NSman Wife or Parent Relief (S$750; IRAS grants the higher of the two, once). */
  nsmanFamily: SgNsmanFamily;
}

export const EMPTY_SG_CHILDREN: SgChildCounts = {
  qualifying: 0,
  disabled: 0,
};

export const EMPTY_SG_PARENTS: SgParentCounts = {
  staying: 0,
  notStaying: 0,
  stayingDisabled: 0,
  notStayingDisabled: 0,
};

export const DEFAULT_SINGAPORE_ANSWERS: SingaporeAnswers = {
  resident: true,
  citizenship: 'citizen_pr',
  ageBand: 'under55',
  marital: 'single',
  disabled: false,
  incomeTypes: ['salary'],
  spouseSupport: 'none',
  children: EMPTY_SG_CHILDREN,
  childHalfShare: false,
  workingMother: false,
  wmcrPre2024: 0,
  wmcrFrom2024: 0,
  grandparentCaregiver: false,
  hasPtr: false,
  parents: EMPTY_SG_PARENTS,
  disabledSiblings: 0,
  nsmanSelf: 'none',
  nsmanFamily: 'none',
};

const CITIZENSHIP: readonly SgCitizenship[] = ['citizen_pr', 'foreigner'];
const AGE_BANDS: readonly SgAgeBand[] = ['under55', '55to59', '60plus'];
const MARITAL: readonly SgMaritalStatus[] = ['single', 'married', 'divorced', 'widowed'];
const INCOME_TYPES: readonly SgIncomeType[] = ['salary', 'business', 'rental', 'investment'];
const SPOUSE_SUPPORT: readonly SgSpouseSupport[] = ['none', 'spouse', 'disabled_spouse'];
const NSMAN_SELF: readonly SgNsmanSelf[] = [
  'none',
  'general_no_activity',
  'general_active',
  'kah_no_activity',
  'kah_active',
];
const NSMAN_FAMILY: readonly SgNsmanFamily[] = ['none', 'wife', 'parent'];

function pick<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return typeof value === 'string' && (options as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function count(value: unknown, max = 20): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) : 0;
  return Math.min(Math.max(n, 0), max);
}

/** Clamps parent counts to IRAS's maximum of 2 dependants total. Pure. */
function clampParents(raw: Record<string, unknown>, maxTotal = 2): SgParentCounts {
  let left = maxTotal;
  const take = (value: unknown) => {
    const n = Math.min(count(value, maxTotal), left);
    left -= n;
    return n;
  };
  const stayingDisabled = take(raw.stayingDisabled);
  const notStayingDisabled = take(raw.notStayingDisabled);
  const staying = take(raw.staying);
  const notStaying = take(raw.notStaying);
  return { staying, notStaying, stayingDisabled, notStayingDisabled };
}

/** A stored answers object as answers, every missing or unknown value at its default. Pure. */
export function parseSingaporeAnswers(raw: Record<string, unknown>): SingaporeAnswers {
  const d = DEFAULT_SINGAPORE_ANSWERS;
  const childrenRaw =
    raw.children && typeof raw.children === 'object'
      ? (raw.children as Record<string, unknown>)
      : {};
  const parentsRaw =
    raw.parents && typeof raw.parents === 'object' ? (raw.parents as Record<string, unknown>) : {};
  const incomeTypes = Array.isArray(raw.incomeTypes)
    ? INCOME_TYPES.filter((type) => (raw.incomeTypes as unknown[]).includes(type))
    : d.incomeTypes;
  const children: SgChildCounts = {
    qualifying: count(childrenRaw.qualifying),
    disabled: count(childrenRaw.disabled),
  };
  const totalKids = sgChildTotal(children);
  const marital = pick(raw.marital, MARITAL, d.marital);
  const workingMother =
    marital !== 'single' && totalKids > 0 && bool(raw.workingMother, d.workingMother);
  return {
    resident: bool(raw.resident, d.resident),
    citizenship: pick(raw.citizenship, CITIZENSHIP, d.citizenship),
    ageBand: pick(raw.ageBand, AGE_BANDS, d.ageBand),
    marital,
    disabled: bool(raw.disabled, d.disabled),
    incomeTypes,
    spouseSupport:
      marital === 'married' ? pick(raw.spouseSupport, SPOUSE_SUPPORT, d.spouseSupport) : 'none',
    children,
    childHalfShare: totalKids > 0 && bool(raw.childHalfShare, d.childHalfShare),
    workingMother,
    wmcrPre2024: workingMother ? count(raw.wmcrPre2024) : 0,
    wmcrFrom2024: workingMother ? count(raw.wmcrFrom2024) : 0,
    grandparentCaregiver: workingMother && bool(raw.grandparentCaregiver, d.grandparentCaregiver),
    hasPtr: marital !== 'single' && totalKids > 0 && bool(raw.hasPtr, d.hasPtr),
    parents: clampParents(parentsRaw),
    disabledSiblings: count(raw.disabledSiblings),
    nsmanSelf: pick(raw.nsmanSelf, NSMAN_SELF, d.nsmanSelf),
    nsmanFamily: pick(raw.nsmanFamily, NSMAN_FAMILY, d.nsmanFamily),
  };
}

export function sgChildTotal(children: SgChildCounts): number {
  return children.qualifying + children.disabled;
}

export function sgParentTotal(parents: SgParentCounts): number {
  return (
    parents.staying + parents.notStaying + parents.stayingDisabled + parents.notStayingDisabled
  );
}

/** Has earned income (employment or self-employed/business). */
export function hasSgEarnedIncome(answers: SingaporeAnswers): boolean {
  return answers.incomeTypes.includes('salary') || answers.incomeTypes.includes('business');
}

/** Self-employed / sole proprietor / partner, so files Form B (otherwise Form B1). */
export function hasSgBusiness(answers: SingaporeAnswers): boolean {
  return answers.incomeTypes.includes('business');
}
