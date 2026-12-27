import { italy } from '~/features/taxRelief/countries/italy';

import { taxExample } from '../../helpers/taxExample';

/**
 * IRPEF and surcharges for 2026, in whole euros. The first case matches
 * independent calculators to the cent; the limits at high incomes the
 * examples in the tax agency's circulars (27 December 2026).
 */
const it_ = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(italy, year, example);
const milan = { region: 'lombardia', townRate: 0.8, townFree: 23_000 };

it('takes the credits for work off the tax, and adds both surcharges', () => {
  const estimate = it_({ answers: milan, income: { salary: 27_243 } });
  expect(estimate.line('it_work').value).toBeCloseTo(2_044.26, 1);
  expect(estimate.line('it_wedge').value).toBe(1_000);
  expect(estimate.extras).toEqual([
    { key: 'it_region', amount: 378 },
    { key: 'it_town', amount: 218 },
  ]);
  expect(estimate).toMatchObject({ tax: 6_266, taxPayable: 3_818 });
});

it('counts a pension fund, medical costs, a mortgage and a transport pass', () => {
  expect(
    it_({
      answers: milan,
      income: { salary: 27_243 },
      claims: { it_pension_fund: 1_200, it_medical: 1_000, it_mortgage: 2_500, it_transport: 250 },
    }).taxPayable,
  ).toBe(2_825);
});

it('gives a family its credits', () => {
  const estimate = it_({
    answers: {
      region: 'emilia',
      townRate: 0.8,
      townFree: 15_000,
      spouse: true,
      minors: 1,
      adults: 1,
      whole: true,
    },
    income: { salary: 40_865 },
    claims: { it_school: 1_000, it_university: 1_600, it_sport: 210 },
  });
  expect(estimate.line('it_spouse').value).toBeCloseTo(675, 0);
  expect(estimate.line('it_children').value).toBeCloseTo(541, 0);
  expect(estimate.taxPayable).toBe(9_277);
});

it('limits expenses at high incomes: a cap, a taper and €440', () => {
  const estimate = it_({
    answers: { region: 'lazio', townRate: 0.9, townFree: 14_000, minors: 1 },
    income: { salary: 210_100 },
    claims: {
      it_renovation: 30_000,
      it_donations: 2_000,
      it_school: 1_000,
      it_mortgage: 4_000,
      it_medical: 2_129.11,
    },
  });
  expect(estimate).toMatchObject({ tax: 82_543, rebates: 2_828, taxPayable: 88_362 });
});

it('leaves low pay little, below the town’s limit', () => {
  const estimate = it_({
    answers: { region: 'campania', townRate: 1, townFree: 12_000 },
    income: { salary: 11_805 },
  });
  expect(estimate.taxPayable).toBe(964);
});

it('taxes rent on the scale or apart', () => {
  const verona = { region: 'veneto', townRate: 0.8, incomeTypes: ['salary', 'rental'] };
  const example = { income: { salary: 25_000 }, claims: { rental_income: 6_000 } };
  expect(it_({ ...example, answers: { ...verona, letting: 'ordinary' } }).taxPayable).toBe(5_215);
  const flat = it_({ ...example, answers: { ...verona, letting: 'flat' } });
  expect(flat.extras).toContainEqual({ key: 'rental_tax', amount: 1_260 });
  expect(flat.taxPayable).toBe(4_804);
});

it('taxes a freelancer on the scale, or on the flat-rate scheme', () => {
  const verona = { region: 'veneto', townRate: 0.8, incomeTypes: ['business'] };
  expect(
    it_({
      answers: verona,
      claims: { business_income: 40_000, business_expense: 8_000, it_contributions: 8_342 },
    }).taxPayable,
  ).toBe(5_512);
  // 78% of 50,000, less contributions, at 15%: nothing else.
  expect(
    it_({
      answers: { ...verona, regime: 'flat15' },
      claims: { business_income: 50_000, it_contributions: 9_000 },
    }),
  ).toMatchObject({ tax: 0, taxPayable: 4_500 });
});

it('files a 730 by September, or Redditi by November with a business', () => {
  expect(italy.filing(2026, {})).toMatchObject({ form: 'Modello 730', dueDate: '2027-09-30' });
  expect(italy.filing(2026, { incomeTypes: ['business'] })).toMatchObject({
    form: 'Redditi PF',
    dueDate: '2027-11-02',
  });
});

it('pays out the bonuses for lower pay an employer did not add', () => {
  const answers = { region: 'campania', townRate: 1, townFree: 12_000, bonusPaid: false };
  // Naples: 964 of tax and surcharges, less 1,200 and 626.
  expect(it_({ answers, income: { salary: 11_805.3 } }).taxPayable).toBe(964 - 1_826);
  expect(it_({ answers, income: { salary: 8_400 } }).taxPayable).toBe(-1_200 - 596);
  // Above 28,000 there is nothing left to pay out.
  expect(it_({ answers, income: { salary: 30_000 } }).line('it_pay_bonus').value).toBe(0);
});

it('takes support for a former spouse off income, and music only on a modest one', () => {
  const claims = { it_alimony: 6_000, it_music: 1_500 };
  const modest = it_({ answers: { minors: 1 }, income: { salary: 30_000 }, claims });
  expect(modest.chargeableIncome).toBe(24_000);
  expect(modest.line('it_music').value).toBe(190);
  const more = it_({ answers: { minors: 1 }, income: { salary: 40_000 }, claims });
  expect(more.line('it_music').value).toBe(0);
});

it('sets a tenant’s credit before the expenses and pays out only its rest', () => {
  const young = it_({
    answers: { region: 'campania', townRate: 0, tenant: 'young', tenantRent: 7_200 },
    income: { salary: 11_000 },
    claims: { it_medical: 2_129.11 },
  });
  expect(young.taxPayable).toBe(-865);
  const moved = it_({ answers: { tenant: 'moved' }, income: { salary: 10_000 } });
  expect(moved.taxPayable).toBe(-647);
});

it('gives a landlord no credit for self-employment', () => {
  const estimate = it_({
    answers: { region: 'veneto', incomeTypes: ['rental'], letting: 'ordinary' },
    claims: { rental_income: 20_000 },
  });
  expect(estimate.taxPayable).toBe(4_756);
});

it('gives each parent half of a region’s credit for children', () => {
  const region = (whole: boolean) =>
    it_({
      answers: { region: 'trento', minors: 2, whole },
      income: { salary: 45_000 },
    }).extras?.find(({ key }) => key === 'it_region')?.amount;
  expect(region(false)).toBe(308);
  expect(region(true)).toBe(62);
});

it('counts school and sport for children of that age only', () => {
  const estimate = it_({
    answers: { minors: 1, adults: 1 },
    income: { salary: 30_000 },
    claims: { it_sport: 300 },
  });
  expect(estimate.line('it_sport').cap).toBe(210);
});

it('sets a profession’s loss against pay, but not a trader’s', () => {
  const loss = (regime: string) =>
    it_({
      answers: { incomeTypes: ['salary', 'business'], regime },
      income: { salary: 40_000 },
      claims: { business_expense: 10_000 },
    }).chargeableIncome;
  expect(loss('ordinary')).toBe(30_000);
  expect(loss('trade')).toBe(40_000);
});

it('has a landlord without pay settle by himself, twice a year in advance', () => {
  const filing = italy.filing(2026, { incomeTypes: ['rental'] });
  expect(filing.form).toBe('Modello 730');
  expect(filing.schedule).toHaveLength(2);
  expect(italy.filing(2026, { incomeTypes: ['salary', 'rental'] }).schedule).toEqual([]);
});

it('gives half for a second home renovated before 2025', () => {
  const estimate = it_({
    answers: { ...milan, townFree: 0, before2025: ['renovation'] },
    income: { salary: 45_000 },
    claims: { it_renovation_other: 96_000 },
  });
  expect(estimate.line('it_renovation_other').value).toBe(4_800);
  expect(estimate.taxPayable).toBe(7_858);
});

it('sets a profession’s loss against rent too', () => {
  const estimate = it_({
    answers: { incomeTypes: ['business', 'rental'], regime: 'ordinary', letting: 'ordinary' },
    claims: { rental_income: 30_000, business_expense: 10_000 },
  });
  expect(estimate.chargeableIncome).toBe(18_500);
});

it('takes what the flat-rate scheme leaves of the contributions off other income', () => {
  const estimate = it_({
    answers: { incomeTypes: ['salary', 'business'], regime: 'flat15', coefficient: 40 },
    income: { salary: 30_000 },
    claims: { business_income: 5_000, it_contributions: 4_500 },
  });
  // The scheme's profit is 2,000.
  expect(estimate.chargeableIncome).toBe(27_500);
});

it('keeps the higher limits of furniture bought before 2024', () => {
  const estimate = it_({
    income: { salary: 45_000 },
    claims: { it_furniture: 8_000, it_furniture_old: 8_000 },
  });
  expect(estimate.line('it_furniture').value).toBe(250);
  expect(estimate.line('it_furniture_old').value).toBe(400);
});

it('gives the credit for moving to employees alone', () => {
  const credit = (pensioner: boolean) =>
    it_({ answers: { tenant: 'moved', pensioner }, income: { salary: 14_000 } }).line('it_tenant')
      .allowed;
  expect(credit(false)).toBe(991.6);
  expect(credit(true)).toBe(300);
});

it('cites the new code from 2027', () => {
  const law = (year: number) =>
    italy.rules(year, italy.defaultAnswers())?.lines.find(({ key }) => key === 'it_medical')?.law;
  expect(law(2026)).toBe('TUIR art. 15, c. 1 c');
  expect(law(2027)).toBe('TUIR 2026 art. 14');
});

it('measures limits by income after a flat-rate business’s contributions', () => {
  const owner = (claims: Record<string, number>, answers = {}) =>
    it_({
      answers: { incomeTypes: ['salary', 'business'], regime: 'flat15', ...answers },
      income: { salary: 20_000 },
      claims: { it_contributions: 2_500, ...claims },
    });
  // 38,560 of income, under the 40,000 of a carer.
  const carer = owner({ business_income: 27_000, it_carer: 2_100 });
  expect(carer.line('it_carer').allowed).toBe(2_100);
  expect(carer.taxPayable).toBe(6_236);
});
