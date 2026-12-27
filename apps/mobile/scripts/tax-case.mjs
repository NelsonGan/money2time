/**
 * Runs one person's year through a country's tax rules, to compare with the
 * tax office's own calculator:
 *
 *   node scripts/tax-case.mjs GB 2026 '{"answers":{"children":2},"income":{"salary":72000},"claims":{"gb_pension":4000}}'
 *
 * Without a person it lists the country's questions, and its lines with their
 * limits for the answers a new profile starts from. The year is the one the
 * income is earned in (the year it starts in, when it spans two).
 */
import { registerHooks } from 'node:module';

// The rules are TypeScript whose imports carry no extension.
registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith('.') || /\.[cm]?[jt]s$/.test(specifier)) {
      return next(specifier, context);
    }
    try {
      return next(`${specifier}.ts`, context);
    } catch {
      return next(`${specifier}/index.ts`, context);
    }
  },
});

const { TAX_COUNTRY_RULES } = await import('../features/taxRelief/countries/core.ts');
const { answersWithPay, EMPTY_INCOME, estimateTax } =
  await import('../features/taxRelief/lib/estimate.ts');

const [code = '', year = '', person] = process.argv.slice(2);
const country = TAX_COUNTRY_RULES.find((candidate) => candidate.code === code.toUpperCase());
const codes = TAX_COUNTRY_RULES.map((candidate) => candidate.code).join(' ');
if (!country) throw new Error(`Which country? ${codes}`);
const { answers = {}, income = {}, claims = {} } = JSON.parse(person ?? '{}');
const figures = { ...EMPTY_INCOME, ...income };
const rules = country.rules(
  Number(year),
  answersWithPay(country, { ...country.defaultAnswers(), ...answers }, figures),
);
if (!rules) throw new Error(`Which year? ${country.years.map((known) => known.year).join(' ')}`);

if (!person) {
  for (const { questions } of country.questions ?? []) {
    for (const question of questions) {
      const choices = question.options ?? question.rows?.map((row) => row.key) ?? question.type;
      console.log(`${question.key}: ${[choices].flat().join(' | ')}`);
    }
  }
}
const estimate = estimateTax(rules, new Map(Object.entries(claims)), figures);
console.table(
  estimate.lines
    .filter((result) => !person || result.claimed || result.value)
    .map(({ line, claimed, allowed, value, cap }) => ({
      line: line.key,
      claimed,
      counts: allowed,
      gives: value,
      limit: cap ?? '',
      law: line.law ?? '',
    })),
);
const { chargeableIncome, tax, rebates, extras, taxPayable, taxSaved } = estimate;
console.log({
  chargeableIncome,
  tax,
  credits: rebates,
  ...Object.fromEntries(extras.map((extra) => [extra.key, extra.amount])),
  taxPayable,
  taxSaved,
});
