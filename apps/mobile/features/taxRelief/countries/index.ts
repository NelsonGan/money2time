import type { TaxCountryModule } from '../lib/country';
import { malaysia } from './malaysia';
import { singapore } from './singapore';

/**
 * The countries Tax Relief supports in the app: each one's rules
 * (`countries/core.ts`) with its setup questions. A new country is a module
 * under `countries/<name>`, added here and in `core.ts`; every other country
 * offers to request it on Discord.
 */
export const TAX_COUNTRIES: readonly TaxCountryModule[] = [malaysia, singapore];

export function taxCountry(code: string | null | undefined): TaxCountryModule | null {
  return TAX_COUNTRIES.find((country) => country.code === code) ?? null;
}
