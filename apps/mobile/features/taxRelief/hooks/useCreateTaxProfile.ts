import { useCallback } from 'react';

import { useApp } from '~/context/AppContext';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';

import type { TaxCountryRules } from '../lib/country';
import { takesClaims } from '../lib/rules';
import { selectTaxProfile } from '../lib/selectedProfile';

/** Creates a tax profile and opens Tax Relief on it, from its setup or from onboarding. */
export function useCreateTaxProfile() {
  const { createTaxProfile } = useApp();
  return useCallback(
    ({
      country,
      year,
      name,
      answers,
    }: {
      country: TaxCountryRules;
      year: number;
      name: string;
      answers: Record<string, unknown>;
    }) => {
      selectTaxProfile(createTaxProfile({ country: country.code, year, name, answers }));
      const rules = country.rules(year, answers);
      void trackEvent(AnalyticsEvents.TAX_PROFILE_CREATED, {
        country: country.code,
        year,
        form: rules?.form ?? null,
        line_count: rules?.lines.filter(takesClaims).length ?? 0,
      });
    },
    [createTaxProfile],
  );
}
