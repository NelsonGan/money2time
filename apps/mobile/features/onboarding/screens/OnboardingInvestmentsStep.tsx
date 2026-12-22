import React, { useMemo } from 'react';

import {
  StarterPickerStep,
  type StarterPickerStepNavigation,
} from '~/features/onboarding/components/StarterPickerStep';
import {
  MAX_STARTER_INVESTMENTS,
  type StarterInvestmentKind,
  starterInvestmentsForCountry,
} from '~/features/onboarding/lib/starterInvestments';
import { I18n } from '~/lib/i18n';

const SECTION_TITLE_KEY: Record<StarterInvestmentKind, string> = {
  brokers: 'onboarding.investments.section_brokers',
  crypto: 'investments.kind.crypto',
  funds: 'onboarding.investments.section_funds',
};

const investmentKind = () => 'investment' as const;

/**
 * The places the user invests with, up to the free plan's investment accounts.
 * Each becomes an empty portfolio, ready for what it holds. Skipping adds none.
 */
export function OnboardingInvestmentsStep(props: StarterPickerStepNavigation) {
  const { country } = props;
  const sections = useMemo(
    () =>
      starterInvestmentsForCountry(country).map(({ kind, logos }) => ({
        title: I18n.t(SECTION_TITLE_KEY[kind]),
        selections: logos.map(({ id, name }) => ({
          kind: investmentKind(),
          logoId: id,
          name,
        })),
      })),
    [country],
  );

  return (
    <StarterPickerStep
      {...props}
      title={I18n.t('onboarding.investments.title')}
      mascot="grow-2"
      searchPlaceholder={I18n.t('onboarding.investments.search_placeholder')}
      skipLabel={I18n.t('onboarding.income.skip')}
      max={MAX_STARTER_INVESTMENTS}
      sections={sections}
      kindForLogo={investmentKind}
      typedKind="investment"
    />
  );
}
