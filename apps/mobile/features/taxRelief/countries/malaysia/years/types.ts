import type { TaxBand } from '../../../lib/rules';
import type { YoungestChild } from '../answers';

/**
 * Everything that changes between Malaysian years of assessment, as data.
 * A budget that changes an amount changes it in that year's file; a new year
 * is a copy of the last one with the budget's changes (and its entry in
 * ./index.ts). `null` means the line does not exist that year. The rules
 * module (../rules.ts) turns a table and a profile's answers into its lines.
 */
export interface MalaysiaYearTable {
  year: number;
  /** `proposed`: announced in a budget, not yet law (shown as such). */
  status: 'enacted' | 'proposed';
  /** Where the year's figures come from, for whoever updates them next. */
  source: string;
  bands: readonly TaxBand[];

  // Automatic reliefs (s46-s48).
  individual: number;
  disabledSelf: number;
  spouse: number;
  disabledSpouse: number;
  child: {
    under18: number;
    preUniversity: number;
    higherEducation: number;
    disabled: number;
    disabledStudying: number;
  };

  // Statements (s49, s46(1)(k), s46(1)(n)).
  epf: number;
  lifeInsurance: number;
  /** EPF and life insurance together. */
  epfLifeCap: number;
  prs: number;
  eduMedInsurance: number;
  socso: number;
  /** Voluntary PERKESO LINDUNG schemes, on top of SOCSO. */
  lindung: number | null;
  sspn: number;

  // Medical (s46(1)(g), (h), (ha)), sharing `medicalCap`.
  medicalCap: number;
  vaccination: number;
  dental: number;
  checkup: number;
  learningDisability: number;
  postnatal: number | null;
  /** Breastfeeding equipment inside the medical cap (from YA2027). */
  breastfeedingInMedical: number | null;

  // Other spending.
  /** Parents' medical and care, with complete check-ups (and vaccines) capped inside it. */
  parents: { cap: number; checkup: number; copyKey?: string };
  disabilityEquipment: number;
  /** Self-education, and the lines that share its cap. */
  education: {
    cap: number;
    copyKey?: string;
    sublines: readonly { key: string; icon: string; cap: number }[];
  };
  lifestyle: { cap: number; copyKey?: string };
  sports: number;
  sportsShoes: number | null;
  tourism: number | null;
  childcare: { cap: number; youngestUpTo: YoungestChild };
  /** Breastfeeding equipment on its own (to YA2026), once every two years. */
  breastfeedingStandalone: number | null;
  sustainability: number;
  homeLoanInterest: { upTo500k: number; upTo750k: number } | null;

  // Deductions and rebates.
  donationShare: number;
  rebate: { threshold: number; amount: number };
}
