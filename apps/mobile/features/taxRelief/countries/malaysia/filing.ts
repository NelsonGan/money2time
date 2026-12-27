import type { TaxCopy, TaxDeadline, TaxFilingInfo } from '../../lib/country';
import {
  claimsSpouse,
  hasBusiness,
  hasNonEmploymentIncome,
  isJoint,
  type MalaysiaAnswers,
} from './answers';

/**
 * Malaysian filing for a year of assessment, filed the year after:
 * - Form BE (no business income): 30 April, e-Filing to 15 May.
 * - Form B (business income): 30 June, e-Filing to 15 July.
 * The e-Filing grace is announced by LHDN each year, so it is shown as such.
 * - CP500 (s107B): instalments LHDN may set for income tax is not withheld
 *   from (business, rental), usually due 1 Mar, 1 May, 1 Jul, 1 Sep, 1 Nov
 *   and 1 Jan; revised with CP502 once by 30 Jun or 31 Oct, or twice (by
 *   30 Jun and by 31 Oct).
 * Records and receipts are kept 7 years after the year of filing (s82). Pure.
 */
export function malaysiaFiling(year: number, answers: MalaysiaAnswers): TaxFilingInfo {
  const next = year + 1;
  const formB = hasBusiness(answers);
  const schedule: TaxDeadline[] = [];
  if (hasNonEmploymentIncome(answers)) {
    const instalment = (date: string, n: number): TaxDeadline => ({
      date,
      copy: { key: 'tax_relief.filing.cp500_instalment', params: { n } },
    });
    schedule.push(
      instalment(`${year}-03-01`, 1),
      instalment(`${year}-05-01`, 2),
      { date: `${year}-06-30`, copy: { key: 'tax_relief.filing.cp502_first' }, pays: false },
      instalment(`${year}-07-01`, 3),
      instalment(`${year}-09-01`, 4),
      {
        date: `${year}-10-31`,
        copy: { key: 'tax_relief.filing.cp502_second' },
        pays: false,
      },
      instalment(`${year}-11-01`, 5),
      instalment(`${next}-01-01`, 6),
    );
  }

  const checklist: TaxCopy[] = [];
  if (answers.incomeTypes.includes('salary')) {
    checklist.push({ key: 'tax_relief.checklist.ea_form', params: { year } });
  }
  checklist.push({ key: 'tax_relief.checklist.statements' });
  if (formB) checklist.push({ key: 'tax_relief.checklist.business_records' });
  if (answers.incomeTypes.includes('rental')) {
    checklist.push({ key: 'tax_relief.checklist.rental' });
  }
  if (answers.incomeTypes.includes('investment')) {
    checklist.push({ key: 'tax_relief.checklist.dividends' });
  }
  if (answers.marital === 'married') {
    checklist.push({
      key: claimsSpouse(answers)
        ? 'tax_relief.checklist.spouse_claimed'
        : 'tax_relief.checklist.spouse_separate',
    });
  }
  // MTD as final tax needs separate assessment and employment income only.
  if (
    answers.incomeTypes.length === 1 &&
    answers.incomeTypes[0] === 'salary' &&
    !isJoint(answers)
  ) {
    checklist.push({ key: 'tax_relief.checklist.mtd_final' });
  }
  checklist.push(
    { key: 'tax_relief.checklist.e_invoice' },
    { key: 'tax_relief.checklist.keep_records' },
  );

  const form = formB ? 'B' : 'BE';
  const guide: TaxCopy[] = [
    { key: 'tax_relief.guide.my_sign_in' },
    { key: 'tax_relief.guide.my_open_form', params: { form, year } },
    { key: 'tax_relief.guide.my_income' },
    { key: 'tax_relief.guide.my_reliefs' },
    { key: 'tax_relief.guide.my_submit' },
    { key: 'tax_relief.guide.my_pay' },
    { key: 'tax_relief.guide.my_keep' },
  ];

  return {
    form,
    formCopy: {
      key: formB ? 'tax_relief.filing.form_b' : 'tax_relief.filing.form_be',
    },
    dueDate: formB ? `${next}-06-30` : `${next}-04-30`,
    graceDate: formB ? `${next}-07-15` : `${next}-05-15`,
    schedule,
    checklist,
    guide,
    filingUrl: 'https://mytax.hasil.gov.my',
  };
}
