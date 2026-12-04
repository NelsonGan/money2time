import type { TaxCopy, TaxFilingInfo } from '../../lib/country';
import { hasSgBusiness, sgChildTotal, sgParentTotal, type SingaporeAnswers } from './answers';

/**
 * Singapore filing for an income year (preceding-year basis: 2026 income is
 * YA2027, filed 1 March to 18 April 2027):
 * - Form B1: tax resident with no trade, business, profession or vocation income.
 * - Form B: self-employed person, sole proprietor or partner.
 * - e-Filing deadline: 18 April (paper filing: 15 April).
 * - Tax is paid after IRAS issues the Notice of Assessment (lump sum within
 *   1 month or 12-month interest-free GIRO).
 * - Keep supporting records for 5 years from the Year of Assessment. Pure.
 */
export function singaporeFiling(year: number, answers: SingaporeAnswers): TaxFilingInfo {
  const ya = year + 1;
  const formB = hasSgBusiness(answers);
  const form = formB ? 'B' : 'B1';
  const isCitizenPr = answers.citizenship === 'citizen_pr';

  const checklist: TaxCopy[] = [];
  if (answers.incomeTypes.includes('salary')) {
    checklist.push({ key: 'tax_relief.checklist.sg_ir8a', params: { year } });
  }
  checklist.push({
    key: isCitizenPr ? 'tax_relief.checklist.sg_cpf_srs' : 'tax_relief.checklist.sg_srs_insurance',
  });
  if (formB) {
    checklist.push({ key: 'tax_relief.checklist.sg_business' });
  }
  if (answers.incomeTypes.includes('rental')) {
    checklist.push({ key: 'tax_relief.checklist.sg_rental' });
  }
  if (answers.incomeTypes.includes('investment')) {
    checklist.push({ key: 'tax_relief.checklist.sg_investments' });
  }
  if (
    answers.marital === 'married' &&
    (sgChildTotal(answers.children) > 0 || sgParentTotal(answers.parents) > 0 || answers.hasPtr)
  ) {
    checklist.push({ key: 'tax_relief.checklist.sg_spouse_split' });
  }
  if (answers.incomeTypes.length === 1 && answers.incomeTypes[0] === 'salary') {
    checklist.push({ key: 'tax_relief.checklist.sg_nfs' });
  }
  checklist.push(
    { key: 'tax_relief.checklist.sg_donations' },
    { key: 'tax_relief.checklist.sg_keep_records' },
  );

  const guide: TaxCopy[] = [
    { key: 'tax_relief.guide.sg_sign_in' },
    { key: 'tax_relief.guide.sg_open_form', params: { form, ya } },
    { key: 'tax_relief.guide.sg_income' },
    { key: 'tax_relief.guide.sg_reliefs' },
    { key: 'tax_relief.guide.sg_submit', params: { ya } },
    { key: 'tax_relief.guide.sg_pay' },
    { key: 'tax_relief.guide.sg_keep' },
  ];

  return {
    form,
    formCopy: {
      key: formB ? 'tax_relief.filing.sg_form_b' : 'tax_relief.filing.sg_form_b1',
    },
    dueDate: `${ya}-04-18`,
    graceDate: null,
    schedule: [],
    checklist,
    guide,
    filingUrl: 'https://mytax.iras.gov.sg',
  };
}
