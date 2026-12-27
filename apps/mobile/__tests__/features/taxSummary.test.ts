import { australia } from '~/features/taxRelief/countries/australia';
import { france } from '~/features/taxRelief/countries/france';
import type { TaxProfileView } from '~/features/taxRelief/hooks/useTaxProfileView';
import type { TaxCountryRules } from '~/features/taxRelief/lib/country';
import { filingSummaryText } from '~/features/taxRelief/lib/summary';

import { taxExample } from '../helpers/taxExample';

// Which claims the text lists is what counts here, not their words.
jest.mock('~/features/taxRelief/copy', () => ({ loadTaxCopy: () => undefined }));

/** The text to copy into the return, for one person's 2026. */
function summaryOf(country: TaxCountryRules, example: Parameters<typeof taxExample>[2]): string {
  const answers = { ...country.defaultAnswers(), ...example.answers };
  return filingSummaryText({
    profile: { name: 'Me', year: 2026 },
    country,
    rules: country.rules(2026, answers),
    filing: country.filing(2026, answers),
    estimate: taxExample(country, 2026, example),
    claimsByLine: new Map(),
  } as unknown as TaxProfileView);
}

it('leaves out dues that real costs hold already', () => {
  const claims = { fr_union: 300, fr_real_costs: 12_000 };
  const text = summaryOf(france, { income: { salary: 40_000 }, claims });
  expect(text).toContain('Frais réels, 1AK (2042)');
  expect(text).not.toContain('Cotisations syndicales');
  expect(summaryOf(france, { income: { salary: 40_000 }, claims: { fr_union: 300 } })).toContain(
    'Cotisations syndicales',
  );
});

it('names private health cover, which the return asks for even without a rebate', () => {
  const example = { income: { salary: 200_000 }, claims: { au_private_health: 3_000 } };
  expect(taxExample(australia, 2026, example).line('au_private_health').value).toBe(0);
  expect(summaryOf(australia, example)).toContain('Private health insurance policy details');
});
