import { questionSteps } from '../components/TaxQuestions';
import type { TaxCountryModule } from '../lib/country';
import { TAX_COUNTRY_RULES } from './core';
import { malaysia } from './malaysia';
import { singapore } from './singapore';

/** Countries that draw their own setup questions; the others give them as data. */
const DRAWN: readonly TaxCountryModule[] = [malaysia, singapore];

/**
 * The countries Tax Relief supports in the app: each one's rules
 * (`countries/core.ts`) with its setup questions. Every other country offers
 * to request it on Discord.
 */
export const TAX_COUNTRIES: readonly TaxCountryModule[] = TAX_COUNTRY_RULES.map(
  (rules) =>
    DRAWN.find((country) => country.code === rules.code) ?? {
      ...rules,
      setupSteps: questionSteps(rules),
    },
);

export function taxCountry(code: string | null | undefined): TaxCountryModule | null {
  return TAX_COUNTRIES.find((country) => country.code === code) ?? null;
}
