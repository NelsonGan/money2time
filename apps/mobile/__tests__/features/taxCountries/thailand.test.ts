import { thailand } from '~/features/taxRelief/countries/thailand';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax for 2569 (2026), step by step as PND 90 and 91 set it out. The
 * scale and the 100,000 off pay reproduce the Revenue Department's published
 * examples (rd.go.th WHTdoc_100260: 14,500 and 38,000).
 */
const th = (example: Parameters<typeof taxExample>[2]) => taxExample(thailand, 2026, example);

it('reproduces the Revenue Department’s own examples', () => {
  // Their 370,000 of allowances: 90,000 for oneself and a parent, 280,000 claimed.
  const claims = {
    th_social: 1,
    th_mortgage: 100_000,
    th_life: 100_000,
    th_maternity: 60_000,
    th_art: 19_999,
  };
  const answers = { parents: 1 };
  expect(th({ answers, income: { salary: 840_000 }, claims }).taxPayable).toBe(14_500);
  expect(th({ answers, income: { salary: 1_040_000 }, claims }).taxPayable).toBe(38_000);
});

it('taxes pay after half of it, social security and the personal allowance', () => {
  expect(th({ income: { salary: 420_000 } })).toMatchObject({
    chargeableIncome: 249_500,
    taxPayable: 4_975,
  });
  expect(th({ income: { salary: 180_000 } }).taxPayable).toBe(0);
});

it('counts insurance, RMF and gifts, doubling the ones to schools', () => {
  const estimate = th({
    income: { salary: 420_000 },
    claims: {
      th_life: 20_000,
      th_health: 30_000,
      th_rmf: 40_000,
      th_donations_double: 5_000,
      th_donations: 3_000,
    },
  });
  expect(estimate.line('th_health').allowed).toBe(25_000);
  expect(estimate.line('th_donations_double').value).toBe(10_000);
  expect(estimate).toMatchObject({ chargeableIncome: 151_500, taxPayable: 75 });
});

it('gives a family its allowances', () => {
  expect(
    th({
      answers: { marital: 'married', spouse: 'none', children: 1, laterChildren: 1, parents: 1 },
      income: { salary: 840_000 },
      claims: { th_mortgage: 130_000, th_parents_health: 18_000 },
    }),
  ).toMatchObject({ chargeableIncome: 374_500, taxPayable: 14_950 });
});

it('holds retirement savings to 500,000 together, and gifts to a tenth', () => {
  const estimate = th({
    income: { salary: 3_000_000 },
    claims: {
      th_provident_fund: 300_000,
      th_life: 100_000,
      th_health: 30_000,
      th_rmf: 400_000,
      th_thai_esg: 400_000,
      th_donations_double: 150_000,
    },
  });
  expect(estimate.line('th_health').allowed).toBe(0);
  expect(estimate.line('th_rmf').allowed).toBe(200_000);
  expect(estimate.line('th_thai_esg').allowed).toBe(300_000);
  expect(estimate.line('th_donations_double').value).toBe(192_950);
  expect(estimate).toMatchObject({ chargeableIncome: 1_736_550, taxPayable: 299_137.5 });
});

it('takes flat or real costs off a business, with a minimum of 0.5% of what it took in', () => {
  const answers = { incomeTypes: ['business', 'rental'] };
  expect(
    th({ answers, claims: { business_income: 1_500_000, rental_income: 240_000 } }),
  ).toMatchObject({ chargeableIncome: 708_000, taxPayable: 58_700 });
  expect(
    th({ answers, claims: { business_income: 2_400_000, business_expense: 2_200_000 } }),
  ).toMatchObject({ chargeableIncome: 140_000, taxPayable: 12_000 });
});

it('cuts Thai ESG to 100,000 in 2027 and drops the flood repairs', () => {
  const next = taxExample(thailand, 2027, {
    income: { salary: 3_000_000 },
    claims: { th_thai_esg: 400_000 },
  });
  expect(next.line('th_thai_esg').allowed).toBe(100_000);
  expect(next.lines.some(({ line }) => line.key.startsWith('th_flood'))).toBe(false);
});

// Found by an independent review of the law, 27 December 2026.
it('lets a senior leave 190,000 out of any income', () => {
  expect(
    th({
      answers: { senior: true, incomeTypes: ['business', 'rental'], trade: 'shop' },
      claims: { business_income: 800_000, rental_income: 300_000 },
    }).taxPayable,
  ).toBe(11_200);
  // The share for a fund is of income before it.
  expect(
    th({
      answers: { senior: true },
      income: { salary: 900_000 },
      claims: { th_rmf: 270_000 },
    }).line('th_rmf').allowed,
  ).toBe(270_000);
});

it('keeps two limits for two earners on one return', () => {
  const estimate = th({
    answers: { marital: 'married', spouse: 'joint', children: 1, laterChildren: 1 },
    income: { salary: 1_000_000, spouse: 800_000 },
    claims: { th_life: 160_000, th_provident_fund: 250_000, th_rmf: 300_000 },
  });
  expect(estimate.line('th_life').allowed).toBe(160_000);
  expect(estimate.taxPayable).toBe(37_850);
});

it('fills what life insurance leaves before an annuity takes retirement room', () => {
  const estimate = th({
    income: { salary: 2_000_000 },
    claims: {
      th_rmf: 470_000,
      th_annuity: 100_000,
      th_nsf: 30_000,
      th_thai_esg: 300_000,
      th_new_home: 2_500_000,
    },
  });
  expect(estimate.line('th_nsf').allowed).toBe(30_000);
  expect(estimate.line('th_annuity').allowed).toBe(100_000);
  // By whole millions.
  expect(estimate.line('th_new_home').value).toBe(20_000);
  expect(estimate.taxPayable).toBe(96_900);
});

it('takes a civil servant’s fund at its own limit, and insurance for a spouse at home', () => {
  expect(
    th({ income: { salary: 600_000 }, claims: { th_gpf: 150_000 } }).line('th_gpf').allowed,
  ).toBe(150_000);
  const answers = {
    marital: 'married',
    spouse: 'none',
    children: 1,
    laterChildren: 1,
    parents: 2,
  };
  expect(
    th({
      answers,
      income: { salary: 1_200_000 },
      claims: {
        th_mortgage: 100_000,
        th_parents_health: 15_000,
        th_life: 100_000,
        th_spouse_life: 10_000,
      },
    }).taxPayable,
  ).toBe(41_675);
});

it('takes half of freelance fees off, up to 100,000 with pay', () => {
  const answers = { incomeTypes: ['business'], trade: 'freelance' };
  expect(th({ answers, claims: { business_income: 600_000 } }).taxPayable).toBe(21_500);
  expect(thailand.filing(2026, answers).schedule).toEqual([]);
});

it('spares 190,000 for each of a couple of 65', () => {
  const estimate = th({
    answers: { marital: 'married', spouse: 'joint', senior: true, spouseSenior: true },
    income: { salary: 500_000, spouse: 500_000 },
  });
  expect(estimate.taxPayable).toBe(6_450);
});

// Every claim checked against the law once more, 27 December 2026.
it('gives each of a couple 200,000 for rooftop solar on a joint return', () => {
  const estimate = th({
    answers: { marital: 'married', spouse: 'joint' },
    income: { salary: 2_000_000, spouse: 1_000_000 },
    claims: { th_solar: 400_000 },
  });
  expect(estimate.taxPayable).toBe(442_700);
});

it('takes a spouse’s provident fund off the spouse’s pay', () => {
  const estimate = th({
    answers: { marital: 'married', spouse: 'joint' },
    income: { spouse: 800_000 },
    claims: { th_provident_fund: 100_000 },
  });
  // 90,000 of it is no pay; then costs, two allowances, social security and 10,000.
  expect(estimate).toMatchObject({ chargeableIncome: 469_500, taxPayable: 24_450 });
});

it('shows what a spouse of 65 leaves out, and no costs for freelance fees', () => {
  const spared = th({
    answers: { marital: 'married', spouse: 'joint', spouseSenior: true },
    income: { salary: 500_000, spouse: 500_000 },
  }).line('th_senior').allowed;
  expect(spared).toBe(190_000);
  const lines = thailand
    .rules(2026, { incomeTypes: ['business'], trade: 'freelance' })
    ?.lines.map(({ key }) => key);
  expect(lines).toContain('th_expenses');
  expect(lines).not.toContain('business_expense');
});

it('takes no social security off a pension', () => {
  const pension = th({ answers: { pensioner: true }, income: { salary: 420_000 } });
  expect(pension).toMatchObject({ chargeableIncome: 260_000, taxPayable: 5_500 });
});

it('doubles solar and children only once a spouse has income', () => {
  const answers = { marital: 'married', spouse: 'joint' };
  expect(
    th({ answers, income: { salary: 2_000_000 }, claims: { th_solar: 400_000 } }).taxPayable,
  ).toBe(257_375);
  expect(
    th({ answers: { ...answers, children: 2 }, income: { salary: 1_000_000 } }).taxPayable,
  ).toBe(58_925);
});

it('gives a couple the second limit of each once both have income', () => {
  const tax = (claims: Record<string, number>, salary: number, answers = {}, spouse = 0) =>
    th({
      answers: { marital: 'married', spouse: 'joint', ...answers },
      income: { salary, spouse },
      claims,
    });
  expect(tax({ th_life: 200_000 }, 1_000_000).taxPayable).toBe(52_925);
  expect(tax({ th_thai_esg: 600_000 }, 2_000_000).taxPayable).toBe(232_375);
  const family = tax({ th_life: 200_000, th_solar: 400_000 }, 1_000_000, { children: 2 });
  expect(family.taxPayable).toBe(18_450);
  // The limit life and health cover share doubles too.
  const both = tax({ th_life: 200_000, th_health: 50_000 }, 1_000_000, {}, 500_000);
  expect(both.line('th_life').allowed + both.line('th_health').allowed).toBe(200_000);
});
