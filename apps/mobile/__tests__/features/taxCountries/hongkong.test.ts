import { hongKong } from '~/features/taxRelief/countries/hongkong';

import { taxExample } from '../../helpers/taxExample';

/**
 * Salaries tax and personal assessment for 2026/27. Every tax figure here is
 * what the Inland Revenue Department's own calculators returned for the same
 * inputs on 27 December 2026 (ird.gov.hk/eng/ese/st_comp_2026_27, pa_comp_2026_27).
 */
const hk = (example: Parameters<typeof taxExample>[2]) => taxExample(hongKong, 2026, example);

it('taxes a median salary after MPF and the basic allowance', () => {
  expect(hk({ income: { salary: 254_400 } })).toMatchObject({
    reliefs: 12_720 + 145_000,
    chargeableIncome: 96_680,
    taxPayable: 3_800,
  });
});

it('takes off study, insurance, gifts and rent', () => {
  const estimate = hk({
    income: { salary: 254_400 },
    claims: { hk_education: 12_000, hk_vhis: 4_800, hk_donations: 2_000, hk_rent: 42_000 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 35_880, taxPayable: 717, taxSaved: 3_083 });
});

it('charges a couple together or apart, whichever costs less', () => {
  const together = { marital: 'married', spouse: 'joint' };
  // 47,280 together, 14,180 and 15,580 apart.
  expect(
    hk({
      answers: {
        ...together,
        olderChildren: 1,
        youngChildren: 1,
        homeWithChild: true,
        parents60Home: 1,
      },
      income: { salary: 1_000_000, spouse: 360_000 },
      claims: { hk_rent: 180_000 },
    }),
  ).toMatchObject({ taxPayable: 29_760 });
  // 17,020 together, 22,290 apart.
  expect(
    hk({
      answers: { ...together, olderChildren: 1 },
      income: { salary: 540_000, spouse: 120_000 },
    }),
  ).toMatchObject({ chargeableIncome: 206_000, taxPayable: 17_020 });
});

it('charges a high earner the standard rate, without allowances', () => {
  const estimate = hk({
    answers: { home: 'loan' },
    income: { salary: 6_500_000 },
    claims: { hk_home_loan: 240_000, hk_vhis: 12_000, hk_annuity: 75_000, hk_donations: 100_000 },
  });
  expect(estimate).toMatchObject({
    reliefs: 286_000,
    chargeableIncome: 6_214_000,
    taxPayable: 944_240,
  });
});

it('leaves a low salary almost nothing to pay', () => {
  expect(hk({ income: { salary: 162_000 } }).taxPayable).toBe(178);
});

it('puts rent and profits in one calculation when that costs less', () => {
  // Apart: 8,000 salaries tax and 20,880 property tax.
  expect(
    hk({
      answers: { incomeTypes: ['salary', 'rental'] },
      income: { salary: 300_000 },
      claims: { rental_income: 180_000, rental_expense: 6_000, hk_let_interest: 90_000 },
    }),
  ).toMatchObject({ chargeableIncome: 189_200, taxPayable: 14_488, extras: [] });
  // Apart: 22,443 profits tax.
  expect(
    hk({
      answers: { incomeTypes: ['business'] },
      claims: { business_income: 315_000, business_expense: 15_750 },
    }).taxPayable,
  ).toBe(9_595);
});

it('gives a single parent allowances for a disabled child and a parent', () => {
  const estimate = hk({
    answers: {
      marital: 'divorced',
      olderChildren: 1,
      soleCarer: true,
      parents60: 1,
      disabledDependants: 1,
    },
    income: { salary: 700_000 },
  });
  expect(estimate.automaticReliefs).toBe(560_000);
  expect(estimate.taxPayable).toBe(6_200);
});

it('doubles the child allowance in the first two tax years, and a parent’s at home', () => {
  const answers = { youngChildren: 1, olderChildren: 1, parents60Home: 1, parents55: 1 };
  const estimate = hk({ answers, income: { salary: 900_000 } });
  expect(estimate.line('hk_child').allowed).toBe(420_000);
  expect(estimate.line('hk_parent').allowed).toBe(137_500);
});

it('files within a month of the return, three for a sole proprietor, and one more online', () => {
  expect(hongKong.filing(2026, {})).toMatchObject({
    form: 'BIR60',
    dueDate: '2027-06-03',
    graceDate: '2027-07-03',
  });
  expect(hongKong.filing(2026, { incomeTypes: ['business'] })).toMatchObject({
    dueDate: '2027-08-03',
    graceDate: '2027-09-03',
  });
});

// Found by an independent review of the law, 27 December 2026.
it('puts a couple’s pay and rent into one personal assessment', () => {
  const answers = { marital: 'married', spouse: 'joint', incomeTypes: ['salary', 'rental'] };
  expect(
    hk({
      answers,
      income: { salary: 300_000, spouse: 100_000 },
      claims: { rental_income: 240_000, rental_expense: 10_000, hk_let_interest: 100_000 },
    }).taxPayable,
  ).toBe(12_360);
});

it('measures a couple’s gifts against both incomes', () => {
  expect(
    hk({
      answers: { marital: 'married', spouse: 'joint' },
      income: { salary: 100_000, spouse: 500_000 },
      claims: { hk_donations: 100_000 },
    }).taxPayable,
  ).toBe(14_180);
});

it('takes a sole trader’s MPF off the profits', () => {
  expect(
    hk({
      answers: { incomeTypes: ['business'] },
      claims: { business_income: 600_000, business_expense: 100_000, hk_mpf: 18_000 },
    }).taxPayable,
  ).toBeLessThanOrEqual(36_150);
});

it('takes a sole trader’s gifts off profits', () => {
  const estimate = hk({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 800_000, business_expense: 100_000, hk_donations: 60_000 },
  });
  expect(estimate.taxPayable).toBe(48_000);
});

// Every claim checked against the law once more, 27 December 2026.
it('takes gifts off pay or off profits, whichever costs less', () => {
  const estimate = hk({
    answers: { incomeTypes: ['salary', 'business'] },
    income: { salary: 200_000 },
    claims: { business_income: 300_000, hk_mpf: 18_000, hk_vhis: 8_000, hk_donations: 100_000 },
  });
  // 7.5% of 200,000, and 2% of 29,000 of pay.
  expect(estimate.taxPayable).toBe(15_580);
  expect(estimate.line('hk_donations').allowed).toBe(100_000);
});

it('shows a landlord the gifts that count, and none below HK$100', () => {
  const gifts = (given: number) =>
    hk({
      answers: { incomeTypes: ['rental'] },
      claims: { rental_income: 1_000_000, hk_donations: given },
    }).line('hk_donations');
  expect(gifts(100_000).allowed).toBe(100_000);
  expect(gifts(50).value).toBe(0);
});

it('gives no allowance for a disabled dependant who is not there', () => {
  const pay = { income: { salary: 500_000 } };
  expect(hk({ ...pay, answers: { disabledDependants: 4 } }).taxPayable).toBe(hk(pay).taxPayable);
});

it('takes a trader’s MPF off the profits only, not off a spouse’s pay as well', () => {
  const couple = (spouse: number) =>
    hk({
      answers: { marital: 'married', spouse: 'joint', incomeTypes: ['business'] },
      income: { spouse },
      claims: { business_income: 400_000, hk_mpf: 18_000 },
    }).taxPayable;
  expect(couple(500_000)).toBe(43_530);
  expect(couple(1_000_000)).toBe(128_290);
});
