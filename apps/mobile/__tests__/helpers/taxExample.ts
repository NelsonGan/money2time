import type { TaxCountryRules } from '~/features/taxRelief/lib/country';
import {
  EMPTY_INCOME,
  estimateTax,
  type TaxEstimate,
  type TaxIncomeFigures,
  type TaxLineResult,
} from '~/features/taxRelief/lib/estimate';

export interface TaxExample {
  /** Setup answers that differ from the country's first ones. */
  answers?: Record<string, unknown>;
  income?: Partial<TaxIncomeFigures>;
  /** What is claimed (or earned and spent by a business), by line. */
  claims?: Record<string, number>;
}

/** The estimate the app shows for one person's year, with a way to look at one line. */
export function taxExample(
  country: TaxCountryRules,
  year: number,
  { answers, income, claims }: TaxExample,
): TaxEstimate & { line: (key: string) => TaxLineResult } {
  const rules = country.rules(year, { ...country.defaultAnswers(), ...answers });
  if (!rules) throw new Error(`${country.code} has no ${year}`);
  const known = new Set(rules.lines.map((line) => line.key));
  for (const key of Object.keys(claims ?? {})) {
    if (!known.has(key)) throw new Error(`${country.code} ${year} gives no line ${key}`);
  }
  const estimate = estimateTax(rules, new Map(Object.entries(claims ?? {})), {
    ...EMPTY_INCOME,
    ...income,
  });
  return {
    ...estimate,
    line: (key) => {
      const result = estimate.lines.find((candidate) => candidate.line.key === key);
      if (!result) throw new Error(`${country.code} ${year} gives no line ${key}`);
      return result;
    },
  };
}
