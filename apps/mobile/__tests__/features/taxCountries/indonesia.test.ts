import { indonesia } from '~/features/taxRelief/countries/indonesia';

import { taxExample } from '../../helpers/taxExample';

/** Tax for 2026: each case is what the tax office's own calculator gives (27 December 2026). */
const id = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(indonesia, year, example);

it('takes the job expense, JHT, JP and PTKP off pay', () => {
  const estimate = id({ income: { salary: 130_000_000 } });
  expect(estimate.line('id_job').allowed).toBe(6_000_000);
  expect(estimate.line('id_pension')).toMatchObject({ value: 3_600_000, assumed: true });
  expect(estimate).toMatchObject({ chargeableIncome: 66_400_000, taxPayable: 3_960_000 });
  expect(id({ income: { salary: 44_200_000 } }).taxPayable).toBe(0);
});

it('counts zakat, a pension paid oneself and a supported parent', () => {
  const estimate = id({
    answers: { dependants: 1 },
    income: { salary: 130_000_000, withheld: 3_960_000 },
    claims: { id_own_pension: 2_400_000, id_zakat: 3_250_000 },
  });
  expect(estimate).toMatchObject({
    chargeableIncome: 56_250_000,
    taxPayable: 2_812_500,
    balance: -1_147_500,
  });
});

it('gives a married person more, and a couple both amounts when the incomes are added', () => {
  const family = { dependants: 2 };
  expect(
    id({ answers: { ...family, marital: 'apart' }, income: { salary: 195_000_000 } }).taxPayable,
  ).toBe(11_487_000);
  expect(
    id({
      answers: { ...family, marital: 'added', spousePay: true },
      income: { salary: 195_000_000, spouse: 130_000_000 },
    }),
  ).toMatchObject({ chargeableIncome: 182_980_000, taxPayable: 21_447_000 });
});

it('climbs the scale for high pay', () => {
  expect(
    id({
      answers: { marital: 'apart', dependants: 3 },
      income: { salary: 1_300_000_000 },
      claims: { id_zakat: 32_500_000 },
    }).taxPayable,
  ).toBe(293_254_000);
});

it('taxes a freelancer by norma, and a shop at 0.5% above Rp500 million', () => {
  const business = (method: string, received: number) =>
    id({
      answers: { incomeTypes: ['business'], method },
      claims: { business_income: received },
    }).taxPayable;
  expect(business('norma', 300_000_000)).toBe(8_400_000);
  expect(business('final', 620_000_000)).toBe(600_000);
  expect(business('final', 480_000_000)).toBe(0);
});

it('adds a spouse’s business as it is, without costs of a job', () => {
  const answers = { marital: 'added', dependants: 1 };
  const income = { salary: 195_000_000, spouse: 120_000_000 };
  expect(id({ answers, income }).taxPayable).toBe(22_062_000);
});

it('gives a married woman on her own pay only her own tax-free amount', () => {
  const estimate = id({
    answers: { marital: 'wife', dependants: 2 },
    income: { salary: 156_000_000 },
  });
  expect(estimate.line('id_free').allowed).toBe(54_000_000);
  expect(estimate.taxPayable).toBe(7_770_000);
});

it('gives the second tax-free amount once the spouse’s income is there', () => {
  const tax = (marital: string, spouse = 0) =>
    id({ answers: { marital }, income: { salary: 240_000_000, spouse } }).taxPayable;
  expect(tax('added')).toBe(19_462_350);
  expect(tax('added')).toBe(tax('split'));
  expect(
    id({ answers: { marital: 'added' }, income: { salary: 240_000_000, spouse: 60_000_000 } }).line(
      'id_free',
    ).allowed,
  ).toBe(112_500_000);
});

it('takes a loss in the books off pay', () => {
  const estimate = id({
    answers: { incomeTypes: ['salary', 'business'], method: 'books' },
    income: { salary: 200_000_000 },
    claims: { business_income: 20_000_000, business_expense: 70_000_000 },
  });
  expect(estimate.taxPayable).toBe(6_748_200);
});

it('leaves nothing to pay where the State pays the tax on pay', () => {
  const estimate = id({ answers: { borne: true }, income: { salary: 130_000_000 } });
  expect(estimate).toMatchObject({ tax: 3_960_000, rebates: 3_960_000, taxPayable: 0 });
  // Only announced for 2027.
  expect(id({ answers: { borne: true }, income: { salary: 130_000_000 } }, 2027).taxPayable).toBe(
    3_960_000,
  );
});

it('takes the smaller expense off a pension, and no contributions', () => {
  const estimate = id({ answers: { pensioner: true }, income: { salary: 120_000_000 } });
  expect(estimate.taxPayable).toBe(3_540_000);
});

// Every claim checked against the law once more, 27 December 2026.
it('has the State pay the tax on one’s own pay only', () => {
  const couple = (spouse: number) =>
    id({
      answers: { borne: true, marital: 'added', spousePay: true },
      income: { salary: 120_000_000, spouse },
    });
  expect(couple(300_000_000)).toMatchObject({ rebates: 2_608_800, taxPayable: 37_720_700 });
  expect(couple(500_000_000).rebates).toBe(2_608_800);
  const next = indonesia.rules(2027, { borne: true })?.lines.map(({ key }) => key);
  expect(next).not.toContain('id_borne');
});

it('shares one tax between a couple who each file, as in the tax office’s example', () => {
  // Net income of 200 and 300 million, one child.
  const share = (own: number, spouseNet: number) =>
    id({
      answers: { incomeTypes: [], marital: 'split', dependants: 1, spouseNet },
      income: { other: own },
    }).taxPayable;
  expect(share(200_000_000, 300_000_000)).toBe(25_900_000);
  expect(share(300_000_000, 200_000_000)).toBe(38_850_000);
});

it('works the State’s part out from the contributions on the pay certificate', () => {
  const estimate = id({
    answers: { borne: true },
    income: { salary: 120_000_000, other: 60_000_000 },
    claims: { id_pension: 6_000_000 },
  });
  // 5% of 120 million less 6 million twice and 54 million.
  expect(estimate.line('id_borne').value).toBe(2_700_000);
});

it('gives a second tax-free amount only once the spouse’s income is there', () => {
  const of = (marital: string) =>
    id({ answers: { marital }, income: { salary: 240_000_000 } }).taxPayable;
  expect(of('split')).toBe(19_462_350);
  expect(of('split')).toBe(of('apart'));
});
