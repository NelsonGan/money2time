import type { TaxCountryRules } from '../../lib/country';
import { DEFAULT_MALAYSIA_ANSWERS, parseMalaysiaAnswers } from './answers';
import { malaysiaFiling } from './filing';
import { malaysiaRules } from './rules';
import { MALAYSIA_YEAR_TABLES, malaysiaYearTable } from './years';

/** Malaysia (LHDN / HASiL), for resident individuals: the rules, with no UI. */
export const malaysiaCore: TaxCountryRules = {
  code: 'MY',
  currency: 'MYR',
  withholdsFromPay: true,
  years: MALAYSIA_YEAR_TABLES.map((table) => ({
    year: table.year,
    status: table.status,
  })),
  // Form B's e-Filing grace, the latest a resident's return is due.
  filingSeasonEnds: (year) => `${year + 1}-07-15`,
  // LHDN opens e-Filing on 1 March.
  filingOpens: (year) => `${year + 1}-03-01`,
  defaultAnswers: () => ({ ...DEFAULT_MALAYSIA_ANSWERS }),
  rules: (year, answers) => {
    const table = malaysiaYearTable(year);
    return table ? malaysiaRules(table, parseMalaysiaAnswers(answers)) : null;
  },
  filing: (year, answers) => malaysiaFiling(year, parseMalaysiaAnswers(answers)),
  incomeTypes: (answers) => parseMalaysiaAnswers(answers).incomeTypes,
  yearLabel: (year) => `YA${year}`,
  copy: {
    withheld: 'tax_relief.income.pcb',
    instalments: 'tax_relief.income.instalments',
    incomeHint: 'tax_relief.income.ea_hint',
    prefilled: 'tax_relief.income.prefilled',
    addPaid: 'tax_relief.income.add_pcb',
    statementHint: 'tax_relief.line.statement_hint',
    adjustmentsSection: 'tax_relief.section.adjustments',
    otherIncomeInfo: 'tax_relief.income.other_info',
    reliefsLabel: 'tax_relief.income.reliefs',
    rebatesLabel: 'tax_relief.income.rebates',
    amountPlaceholder: 'tax_relief.line.description_placeholder',
    disclaimer: 'tax_relief.filing.disclaimer',
    summaryOther: 'tax_relief.filing.summary_other',
    summaryFooter: 'tax_relief.filing.summary_footer',
    deadlinesSection: 'tax_relief.filing.deadlines',
  },
  // Non-residents pay a flat 30% with no reliefs: nothing to track.
  blocker: (answers) =>
    parseMalaysiaAnswers(answers).resident ? null : 'tax_relief.setup.non_resident',
};
