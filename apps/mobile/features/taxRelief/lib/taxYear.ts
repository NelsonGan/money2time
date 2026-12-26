import { dayKeyFromDateLocal } from '~/utils/formatters';

import type { TaxCountryRules } from './country';

/**
 * The year a new profile starts on: the oldest still in its filing season,
 * since from January to July people file last year's return, not this year's.
 */
export function suggestedTaxYear(
  country: Pick<TaxCountryRules, 'years' | 'filingSeasonEnds'>,
  now: Date = new Date(),
): number {
  const today = dayKeyFromDateLocal(now);
  const open = country.years.find((option) => country.filingSeasonEnds(option.year) >= today);
  return open?.year ?? country.years[country.years.length - 1]?.year ?? now.getFullYear();
}
