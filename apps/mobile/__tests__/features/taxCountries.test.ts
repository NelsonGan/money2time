import { CATEGORY_ICON_SOURCES } from '~/constants/categoryIcons.generated';
import taxCopyEn from '~/features/taxRelief/copy/en';
import { TAX_COUNTRY_RULES } from '~/features/taxRelief/countries/core';
import type { TaxCopy, TaxCountryRules } from '~/features/taxRelief/lib/country';
import { countryChoices } from '~/features/taxRelief/lib/countryList';
import {
  EMPTY_INCOME,
  estimateTax,
  type TaxIncomeFigures,
} from '~/features/taxRelief/lib/estimate';
import { taxPeriod } from '~/features/taxRelief/lib/period';
import {
  readAnswers,
  type TaxAnswer,
  type TaxAnswers,
  type TaxQuestion,
  type TaxQuestionStep,
} from '~/features/taxRelief/lib/questions';
import { isReliefLine, type TaxLine, type TaxYearRules } from '~/features/taxRelief/lib/rules';
import en from '~/lib/i18n/locales/en';

/**
 * What every country written with `lib/standard.ts` must hold, whatever its
 * law says: complete text, sound dates, and an estimate that behaves for any
 * answers, income and claims. Each country's figures are checked against its
 * law in `taxCountries/<country>.test.ts`.
 */

/** The same "random" numbers on every run. */
function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function someAnswers(steps: readonly TaxQuestionStep[], random: () => number) {
  const raw: Record<string, unknown> = {};
  for (const question of steps.flatMap((step) => step.questions)) {
    switch (question.type) {
      case 'yes_no':
        raw[question.key] = question.key === 'resident' || random() < 0.5;
        break;
      case 'choice':
        raw[question.key] = question.options[Math.floor(random() * question.options.length)];
        break;
      case 'checks':
        raw[question.key] = question.options.filter(() => random() < 0.6);
        break;
      case 'counts':
        for (const row of question.rows) raw[row.key] = Math.floor(random() * 3);
        break;
      case 'number': {
        // A rate that starts at the usual one is near it: no town takes 10% in Sweden.
        const least = question.unit === 'percent' ? question.initial * 0.9 : 0;
        raw[question.key] = Math.round((least + random() * (question.max - least)) * 100) / 100;
        break;
      }
    }
  }
  return raw;
}

type Tree = { [key: string]: string | Tree };

/** English text for a key, from the app's catalog or the tax copy. */
function textOf(key: string): string | undefined {
  let node: string | Tree | undefined = {
    ...(en as unknown as Tree),
    tax_country: taxCopyEn as unknown as Tree,
  };
  for (const part of key.split('.')) {
    if (typeof node !== 'object') return undefined;
    node = node[part];
  }
  return typeof node === 'string' ? node : undefined;
}

/** Problems with a text: missing, or a blank left unfilled. */
function gaps({ key, params = {} }: TaxCopy): string[] {
  const value = textOf(key);
  if (!value) return [`${key} is missing`];
  return [...value.matchAll(/\{\{(\w+)\}\}/g)]
    .filter(([, name]) => params[name ?? ''] == null)
    .map(([blank]) => `${key} leaves ${blank}`);
}

const MONEY_SCALE: Record<string, number> = {
  JPY: 100,
  KRW: 1_000,
  VND: 15_000,
  IDR: 10_000,
  INR: 20,
  THB: 15,
  TWD: 15,
  PHP: 20,
  RUB: 40,
  UAH: 15,
  TRY: 25,
  MXN: 10,
  SEK: 8,
  NOK: 8,
  DKK: 6,
  HKD: 6,
  CNY: 4,
  PLN: 3,
  BRL: 3,
};

/**
 * Claims the law itself can charge for: Gift Aid by someone who paid too
 * little tax to cover it, interest on an Indian home of one's own, which bars
 * the deduction for rent, Swedish credits an invoice gave before there was tax
 * for them and pension savings with a payroll tax, and costs that lower the
 * income which limits other claims (Turkish union dues and Bağ-Kur, what New
 * Zealand takes off before donations).
 */
const CAN_COST = new Set([
  'gb_gift_aid',
  'in_home_loan',
  'tr_union',
  'tr_bagkur',
  'nz_income_protection',
  'nz_tax_agent',
  'nz_investment_costs',
  'se_pension',
  'se_rut',
  'se_rot',
  'se_solar',
  'se_charger',
]);

const isDay = (day: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(day) &&
  new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10) === day;

const COUNTRIES = TAX_COUNTRY_RULES.filter(
  (country): country is TaxCountryRules & { questions: readonly TaxQuestionStep[] } =>
    country.questions != null,
);

const takesAmounts = (line: TaxLine) => isReliefLine(line) && line.kind !== 'auto';

it('lists every country with a name, those it has rules for first', () => {
  const names: Record<string, string> = taxCopyEn.countries;
  const codes = TAX_COUNTRY_RULES.map((country) => country.code);
  const list = countryChoices(codes, (code) => names[code] ?? '', 'en');
  expect(list.filter((choice) => !choice.name)).toEqual([]);
  expect(list.slice(0, codes.length).every((choice) => choice.supported)).toBe(true);
  expect(list.map((choice) => choice.code).sort()).toEqual(Object.keys(names).sort());
});

it('has every country once, each with years in order', () => {
  const codes = TAX_COUNTRY_RULES.map((country) => country.code);
  expect(new Set(codes).size).toBe(codes.length);
  for (const country of TAX_COUNTRY_RULES) {
    const years = country.years.map(({ year }) => year);
    expect(years.length).toBeGreaterThan(0);
    expect(years).toEqual([...years].sort((a, b) => a - b));
  }
});

/**
 * What each law does with a loss of 5,000 beside pay of 60,000: it comes `off`
 * the year's income, or `waits` for later income of its kind. With the answers
 * that give a row for costs, where the first ones do not.
 */
const LOSSES: Record<string, ['business' | 'rental', 'off' | 'waits', object?][]> = {
  // Small sales (ITAA 1997 div. 35).
  AU: [
    ['business', 'waits'],
    ['rental', 'off'],
  ],
  BR: [
    ['business', 'waits'],
    ['rental', 'waits'],
  ],
  CA: [
    ['business', 'off'],
    ['rental', 'off'],
  ],
  CN: [['business', 'waits', { trade: 'trader' }]],
  DK: [
    ['business', 'off'],
    ['rental', 'off', { letting: 'other' }],
  ],
  FR: [
    ['business', 'off', { trade: 'books' }],
    ['rental', 'off', { letting: 'books' }],
    ['rental', 'waits', { letting: 'furnishedBooks' }],
  ],
  DE: [
    ['business', 'off'],
    ['rental', 'off'],
  ],
  HK: [
    ['business', 'off'],
    ['rental', 'waits'],
  ],
  // Never off pay (s. 109).
  IN: [['business', 'waits', { trade: 'books' }]],
  ID: [['business', 'off', { method: 'books' }]],
  IE: [
    ['business', 'off'],
    ['rental', 'waits'],
  ],
  IT: [
    ['business', 'off', { regime: 'ordinary' }],
    ['business', 'waits', { regime: 'trade' }],
  ],
  JP: [
    ['business', 'off'],
    ['rental', 'off'],
  ],
  KR: [['business', 'off']],
  // On rent off other income alone, so not off pay.
  MX: [
    ['business', 'waits'],
    ['rental', 'waits', { letting: 'actual' }],
  ],
  // All but the 12.7% of the small-business exemption: see its own test.
  NL: [],
  NZ: [
    ['business', 'off'],
    ['rental', 'waits'],
  ],
  NO: [
    ['business', 'off'],
    ['rental', 'off'],
  ],
  PH: [
    ['business', 'waits', { regime: 'itemised' }],
    ['rental', 'waits', { regime: 'itemised' }],
  ],
  PL: [['business', 'waits']],
  PT: [
    ['business', 'waits'],
    ['rental', 'waits'],
  ],
  ES: [
    ['business', 'off'],
    ['rental', 'off'],
  ],
  SE: [['business', 'waits']],
  TW: [
    ['business', 'waits'],
    ['rental', 'waits'],
  ],
  TH: [
    ['business', 'waits'],
    ['rental', 'waits'],
  ],
  // Beside wages that payroll settled.
  TR: [
    ['business', 'waits'],
    ['rental', 'waits', { letting: 'actual' }],
  ],
  GB: [
    ['business', 'off'],
    ['rental', 'waits'],
  ],
  UA: [['business', 'waits', { trade: 'general' }]],
  US: [
    ['business', 'off'],
    ['rental', 'off'],
  ],
  VN: [['business', 'waits']],
};

it('counts a loss in the year’s income as each law does', () => {
  expect(COUNTRIES.map(({ code }) => code).filter((code) => !LOSSES[code])).toEqual([]);
  const wrong = COUNTRIES.flatMap((country) => {
    const unit = MONEY_SCALE[country.currency] ?? 1;
    const income = { ...EMPTY_INCOME, salary: 60_000 * unit };
    return (LOSSES[country.code] ?? []).flatMap(([kind, what, more]) => {
      const answers = {
        ...country.defaultAnswers(),
        incomeTypes: ['salary', kind],
        ...more,
      };
      return country.years.flatMap(({ year }) => {
        const rules = country.rules(year, answers);
        if (!rules?.lines.some(({ key }) => key === `${kind}_expense`))
          return [`${country.code} ${year} ${kind}: no row for costs`];
        const claims = new Map([[`${kind}_expense`, 5_000 * unit]]);
        const { aggregateIncome } = estimateTax(rules, claims, income);
        const right = (what === 'off' ? 55_000 : 60_000) * unit;
        return aggregateIncome === right
          ? []
          : [`${country.code} ${year} ${kind}: ${aggregateIncome}, not ${right}`];
      });
    });
  });
  expect(wrong).toEqual([]);
});

if (COUNTRIES.length > 0) {
  describe.each(COUNTRIES.map((country) => [country.code, country] as const))(
    '%s',
    (code, country) => {
      const scale = MONEY_SCALE[country.currency] ?? 1;
      const random = randomFrom(code.charCodeAt(0) * 256 + code.charCodeAt(1));
      const samples = [
        country.defaultAnswers(),
        ...Array.from({ length: 60 }, () => someAnswers(country.questions, random)),
      ];
      const years = country.years.map(({ year }) => year);
      const rulesOf = (year: number, answers: Record<string, unknown>): TaxYearRules => {
        const rules = country.rules(year, answers);
        if (!rules) throw new Error(`${code} ${year} has no rules`);
        return rules;
      };
      const someIncome = (): TaxIncomeFigures => {
        const size = [8_000, 30_000, 60_000, 140_000, 600_000][Math.floor(random() * 5)] ?? 0;
        return {
          ...EMPTY_INCOME,
          salary: random() < 0.85 ? Math.round(size * scale * (0.5 + random())) : 0,
          other: random() < 0.3 ? Math.round(size * scale * 0.2 * random()) : 0,
          spouse: random() < 0.5 ? Math.round(size * scale * random()) : 0,
        };
      };
      const someClaims = (rules: TaxYearRules) =>
        new Map(
          rules.lines
            .filter((line) => line.kind !== 'auto' && random() < 0.5)
            .map((line) => [line.key, Math.round(12_000 * scale * random() * random())]),
        );

      it('asks no follow-up to a question it left out', () => {
        const questions = country.questions.flatMap((step) => step.questions);
        const asks = (question: TaxQuestion, given: TaxAnswers) => question.when?.(given) ?? true;
        const led = new Set<string>();
        for (const sample of samples) {
          const answers = readAnswers(country.questions, sample);
          for (const hidden of questions.filter((question) => !asks(question, answers))) {
            const others: readonly TaxAnswer[] =
              hidden.type === 'choice'
                ? hidden.options
                : hidden.type === 'yes_no'
                  ? [true, false]
                  : [];
            for (const other of others) {
              for (const question of questions) {
                const given = { ...answers, [hidden.key]: other };
                if (asks(question, answers) && !asks(question, given))
                  led.add(`${question.key} is asked for ${hidden.key}, which was not`);
              }
            }
          }
        }
        expect([...led]).toEqual([]);
      });

      it('explains every question', () => {
        const problems = country.questions.flatMap(({ questions }) =>
          questions.flatMap((question) => {
            const copy = `tax_country.questions.${question.copy ?? question.key}`;
            const params = { year: '2026', ...question.params };
            return [
              ...gaps({ key: `${copy}.title`, params }),
              ...(textOf(`${copy}.info`) ? gaps({ key: `${copy}.info`, params }) : []),
              ...('options' in question
                ? question.options
                    .filter((option) => !('names' in question && question.names?.[option]))
                    .flatMap((option) =>
                      textOf(`${copy}.options.${option}`)
                        ? gaps({ key: `${copy}.options.${option}`, params })
                        : gaps({ key: `tax_country.options.${option}`, params }),
                    )
                : []),
              ...('rows' in question
                ? question.rows.flatMap((row) =>
                    gaps({ key: `tax_country.counts.${row.copy ?? row.key}`, params: row.params }),
                  )
                : []),
            ];
          }),
        );
        expect([...new Set(problems)]).toEqual([]);
      });

      it('reads its own answers back unchanged', () => {
        for (const raw of samples) {
          const once = readAnswers(country.questions, raw);
          expect(readAnswers(country.questions, once)).toEqual(once);
        }
      });

      it('gives sound lines, each with its text, icon and law', () => {
        const problems = new Set<string>();
        for (const year of years) {
          for (const answers of samples) {
            const { lines, groups } = rulesOf(year, answers);
            const keys = lines.map((line) => line.key);
            if (new Set(keys).size !== keys.length) problems.add(`repeats a line: ${keys}`);
            for (const line of lines) {
              const copy = `tax_country.lines.${line.copyKey ?? line.key}`;
              if (!CATEGORY_ICON_SOURCES[line.icon]) problems.add(`${line.key}: icon ${line.icon}`);
              for (const field of ['title', 'allowed'] as const) {
                gaps({ key: `${copy}.${field}` }).forEach((gap) => problems.add(gap));
              }
              if (line.kind !== 'auto')
                gaps({ key: `${copy}.not_allowed` }).forEach((gap) => problems.add(gap));
              if (line.section !== 'business' && !line.law)
                problems.add(`${line.key} names no law`);
              for (const rule of [line.rule, line.per && `per_${line.per.unit}`]) {
                if (rule && !textOf(`tax_country.rules.${rule}`))
                  problems.add(`no text for ${rule}`);
              }
              if (line.cap != null && !(line.cap > 0)) problems.add(`${line.key}: cap ${line.cap}`);
              // A limit shared with another line names one that is there, before it.
              if (line.capWith && !(keys.indexOf(line.capWith) < keys.indexOf(line.key)))
                problems.add(`${line.key}: no ${line.capWith} before it`);
              if (line.capWith && !keys.includes(line.capWith))
                problems.add(`${line.key}: no line ${line.capWith}`);
              if (line.group && !groups.some((group) => group.key === line.group))
                problems.add(`${line.key}: no group ${line.group}`);
            }
            for (const group of groups) {
              if (!CATEGORY_ICON_SOURCES[group.icon])
                problems.add(`${group.key}: icon ${group.icon}`);
              for (const field of ['title', 'allowed', 'not_allowed'])
                gaps({ key: `tax_country.groups.${group.key}.${field}` }).forEach((gap) =>
                  problems.add(gap),
                );
            }
          }
        }
        expect([...problems]).toEqual([]);
      });

      it('files with sound dates and full text', () => {
        for (const year of years) {
          const period = taxPeriod(country, year);
          expect([isDay(period.start), isDay(period.end)]).toEqual([true, true]);
          for (const answers of samples) {
            const filing = country.filing(year, answers);
            const days = [
              country.filingOpens(year),
              country.filingSeasonEnds(year),
              filing.dueDate,
              ...(filing.graceDate ? [filing.graceDate] : []),
              ...filing.schedule.map((deadline) => deadline.date),
            ];
            expect(days.filter((day) => !isDay(day))).toEqual([]);
            // Rent alone in China is declared by the month, before the yearly return opens.
            expect(filing.dueDate > period.end).toBe(true);
            // Until then setup opens on this year. An Irish employee's claim stays open for four more.
            if (code !== 'IE') expect(filing.dueDate <= country.filingSeasonEnds(year)).toBe(true);
            expect(filing.schedule.map((deadline) => deadline.date)).toEqual(
              filing.schedule.map((deadline) => deadline.date).sort(),
            );
            expect(filing.filingUrl).toMatch(/^https:\/\//);
            const { terms = {}, copy } = country;
            const texts: TaxCopy[] = [
              filing.formCopy,
              ...filing.guide,
              ...filing.checklist,
              ...filing.schedule.map((deadline) => deadline.copy),
              ...Object.values(copy).map((key) => ({
                key,
                params: { ...terms, count: 2, year },
              })),
            ];
            expect([...new Set(texts.flatMap(gaps))]).toEqual([]);
          }
        }
      });

      it('asks nothing of someone with no income', () => {
        for (const year of years) {
          for (const answers of samples) {
            const rules = rulesOf(year, answers);
            // A benefit typed in the setup is income.
            if (rules.answered) continue;
            const estimate = estimateTax(rules, new Map(), EMPTY_INCOME);
            expect(estimate.hasIncome).toBe(false);
            expect(estimate.taxPayable).toBeLessThanOrEqual(0);
          }
        }
      });

      it('never charges more for claiming more, and names what it adds', () => {
        const problems = new Set<string>();
        for (const year of years) {
          for (const answers of samples) {
            const rules = rulesOf(year, answers);
            const income = someIncome();
            const claims = someClaims(rules);
            const before = estimateTax(rules, claims, income);
            const figures = [
              before.chargeableIncome,
              before.tax,
              before.taxPayable,
              before.taxSaved,
              ...before.lines.flatMap((result) => [result.allowed, result.value]),
            ];
            if (!figures.every(Number.isFinite)) problems.add(`not a number in ${year}`);
            if (before.chargeableIncome < 0 || before.tax < 0)
              problems.add(`below zero in ${year}`);
            for (const { key } of before.extras)
              gaps({ key: `tax_country.extras.${key}` }).forEach((gap) => problems.add(gap));
            // Income & tax paid shows these in a column: they add up.
            const { aggregateIncome, apart, reliefs, chargeableIncome } = before;
            if (Math.abs(aggregateIncome - apart - reliefs - chargeableIncome) > 0.02)
              problems.add(`does not add up in ${year}`);
            for (const line of rules.lines.filter(takesAmounts)) {
              // A typed figure replaces one worked out from pay, which may be higher.
              if ((line.assumed && !claims.get(line.key)) || CAN_COST.has(line.key)) continue;
              const more = new Map(claims).set(
                line.key,
                (claims.get(line.key) ?? 0) + Math.round(3_000 * scale * random()),
              );
              const after = estimateTax(rules, more, income);
              if (after.taxPayable > before.taxPayable + 0.011)
                problems.add(
                  `${line.key} in ${year}: ${before.taxPayable} to ${after.taxPayable} for ${JSON.stringify({ answers, income, claims: [...claims] })}`,
                );
            }
          }
        }
        expect([...problems].slice(0, 3)).toEqual([]);
      });
    },
  );
}
