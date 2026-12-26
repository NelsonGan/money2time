import type { TaxCountryRules } from '../../lib/country';
import { DEFAULT_SINGAPORE_ANSWERS, parseSingaporeAnswers } from './answers';
import { singaporeFiling } from './filing';
import { singaporeRules } from './rules';
import { SINGAPORE_YEAR_TABLES, singaporeYearTable } from './years';

/** Singapore (IRAS), for tax resident individuals: the rules, with no UI. */
export const singaporeCore: TaxCountryRules = {
  code: 'SG',
  currency: 'SGD',
  withholdsFromPay: false,
  years: SINGAPORE_YEAR_TABLES.map((table) => ({
    year: table.year,
    status: table.status,
  })),
  // e-Filing closes 18 April of the Year of Assessment (year + 1).
  filingSeasonEnds: (year) => `${year + 1}-04-18`,
  // IRAS opens e-Filing on 1 March of the Year of Assessment.
  filingOpens: (year) => `${year + 1}-03-01`,
  defaultAnswers: () => ({ ...DEFAULT_SINGAPORE_ANSWERS }),
  rules: (year, answers) => {
    const table = singaporeYearTable(year);
    return table ? singaporeRules(table, parseSingaporeAnswers(answers)) : null;
  },
  filing: (year, answers) => singaporeFiling(year, parseSingaporeAnswers(answers)),
  incomeTypes: (answers) => parseSingaporeAnswers(answers).incomeTypes,
  // Preceding-year basis: income earned in 2026 is assessed in YA2027.
  yearLabel: (year) => `YA${year + 1}`,
  copy: {
    withheld: 'tax_relief.income.sg_paid',
    instalments: 'tax_relief.income.sg_paid',
    incomeHint: 'tax_relief.income.sg_hint',
    prefilled: 'tax_relief.income.sg_prefilled',
    addPaid: 'tax_relief.income.sg_hint',
    statementHint: 'tax_relief.line.sg_statement_hint',
    adjustmentsSection: 'tax_relief.section.sg_adjustments',
    otherIncomeInfo: 'tax_relief.income.sg_other_info',
    reliefsLabel: 'tax_relief.income.reliefs',
    rebatesLabel: 'tax_relief.income.sg_rebates',
    amountPlaceholder: 'tax_relief.line.sg_description_placeholder',
    disclaimer: 'tax_relief.filing.sg_disclaimer',
    summaryOther: 'tax_relief.filing.sg_summary_other',
    summaryFooter: 'tax_relief.filing.sg_summary_footer',
    deadlinesSection: 'tax_relief.filing.deadlines',
  },
  blocker: (answers) =>
    parseSingaporeAnswers(answers).resident ? null : 'tax_relief.setup.sg_non_resident',
};
