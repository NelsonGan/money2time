import { vietnam } from '~/features/taxRelief/countries/vietnam';

import { taxExample } from '../../helpers/taxExample';

/**
 * Personal income tax for 2026 under Law 109/2025/QH15, region I, insured on
 * full pay. The first four agree with two independent calculators
 * (tinhthuethunhapcanhan.com, vnfunded.vn) on 27 December 2026.
 */
const vn = (example: Parameters<typeof taxExample>[2]) => taxExample(vietnam, 2026, example);
const M = 1_000_000;

it('taxes pay after insurance and the family deductions', () => {
  expect(vn({ income: { salary: 120 * M } }).taxPayable).toBe(0);
  expect(vn({ income: { salary: 210 * M } })).toMatchObject({
    chargeableIncome: 1_950_000,
    taxPayable: 97_500,
  });
  expect(vn({ income: { salary: 360 * M } })).toMatchObject({
    chargeableIncome: 136_200_000,
    taxPayable: 7_620_000,
  });
  expect(vn({ answers: { dependants: 2 }, income: { salary: 480 * M } })).toMatchObject({
    chargeableIncome: 94_800_000,
    taxPayable: 4_740_000,
  });
});

it('caps medical costs at 23m, tuition at 24m, and pension with life insurance at 36m', () => {
  expect(
    vn({
      income: { salary: 360 * M },
      claims: {
        vn_medical: 10 * M,
        vn_tuition: 30 * M,
        vn_charity: 5 * M,
        vn_pension_life: 48 * M,
      },
    }),
  ).toMatchObject({ chargeableIncome: 61_200_000, taxPayable: 3_060_000, taxSaved: 4_560_000 });
  expect(
    vn({
      answers: { dependants: 2 },
      income: { salary: 480 * M },
      claims: { vn_medical: 40 * M, vn_tuition: 40 * M },
    }).taxPayable,
  ).toBe(2_390_000);
});

it('stops insurance at its ceilings for high pay', () => {
  const estimate = vn({ answers: { dependants: 1 }, income: { salary: 1_800 * M } });
  expect(estimate.line('vn_insurance').allowed).toBe(55_518_000 + 12_744_000);
  expect(estimate).toMatchObject({ chargeableIncome: 1_471_338_000, taxPayable: 340_968_300 });
});

it('taxes rent and business revenue above 1bn on their own, less 30%', () => {
  expect(
    vn({ answers: { incomeTypes: ['rental'] }, claims: { rental_income: 1_200 * M } }).taxPayable,
  ).toBe(7_000_000);
  expect(
    vn({ answers: { incomeTypes: ['business'] }, claims: { business_income: 2_000 * M } })
      .taxPayable,
  ).toBe(14_000_000);
  // Costs leave little profit: 15% of it is less than 2% of revenue.
  expect(
    vn({
      answers: { incomeTypes: ['business'] },
      claims: { business_income: 2_000 * M, business_expense: 1_900 * M },
    }).taxPayable,
  ).toBe(10_500_000);
});

it('takes hardship off the tax itself, never below nothing', () => {
  expect(vn({ income: { salary: 360 * M }, claims: { vn_hardship: 50 * M } })).toMatchObject({
    rebates: 7_620_000,
    taxPayable: 0,
  });
});

it('gives business and rent a free part each', () => {
  const both = (business: number, rent: number) =>
    vn({
      answers: { incomeTypes: ['business', 'rental'] },
      claims: { business_income: business * M, rental_income: rent * M },
    }).taxPayable;
  // Decree 68/2026, art. 4, 3 and 4.
  expect(both(800, 800)).toBe(0);
  expect(both(2_000, 1_200)).toBe(21_000_000);
});

it('taxes profit at 15, 17 or 20% by revenue, and digital content at 5% of it', () => {
  const tax = (revenue: number, costs: number, year = 2026, trade = 'services') =>
    taxExample(vietnam, year, {
      answers: { incomeTypes: ['business'], trade },
      claims: { business_income: revenue * M, business_expense: costs * M },
    }).taxPayable;
  expect(tax(5_000, 4_600, 2027)).toBe(47_600_000);
  expect(tax(60_000, 50_000)).toBe(2_000 * M);
  expect(tax(2_000, 0, 2026, 'digital')).toBe(35 * M);
});

it('files pay, a business and rent by their own days', () => {
  expect(vietnam.filing(2026, {}).dueDate).toBe('2027-04-30');
  expect(vietnam.filing(2026, { incomeTypes: ['business'] }).dueDate).toBe('2027-03-31');
  expect(vietnam.filing(2026, { incomeTypes: ['rental'] })).toMatchObject({
    form: '01/BĐS',
    // 31 January is a Sunday.
    dueDate: '2027-02-01',
  });
});

// Every claim checked against the law once more, 27 December 2026.
it('takes hardship off tax on a business too', () => {
  const estimate = vn({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 2_000 * M, vn_hardship: 20 * M },
  });
  expect(estimate).toMatchObject({ rebates: 14_000_000, taxPayable: 0 });
});

it('offers deductions from pay to nobody without pay', () => {
  const lines = (incomeTypes: string[]) =>
    vietnam.rules(2026, { incomeTypes, dependants: 2 })?.lines.map(({ key }) => key);
  expect(lines(['business'])).toEqual(['business_income', 'business_expense', 'vn_hardship']);
  expect(lines(['salary', 'business'])).toEqual(expect.arrayContaining(['vn_self', 'vn_medical']));
  expect(vietnam.filing(2026, { incomeTypes: ['business'] }).form).toBe('02/CNKD-TNCN-QTT');
});

it('takes the personal deduction off a landlord’s other wages', () => {
  const estimate = vn({
    answers: { incomeTypes: ['rental'] },
    income: { other: 180 * M },
    claims: { rental_income: 1_200 * M },
  });
  expect(estimate.taxPayable).toBe(7_000_000);
});

it('keeps a business loss out of the year’s total', () => {
  const estimate = vn({
    answers: { incomeTypes: ['salary', 'business'] },
    income: { salary: 360 * M },
    claims: { business_income: 100 * M, business_expense: 300 * M },
  });
  expect(estimate.aggregateIncome).toBe(360 * M);
  expect(estimate.taxPayable).toBe(7_620_000);
});
