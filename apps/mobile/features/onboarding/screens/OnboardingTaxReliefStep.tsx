import React from 'react';
import { View } from 'react-native';

import { OnboardingStepLayout } from '~/features/onboarding/components/OnboardingStepLayout';
import type { TaxDraft } from '~/features/onboarding/lib/setupDrafts';
import { ChoiceGrid, QuestionCard } from '~/features/taxRelief/components/TaxUi';
import { TAX_COUNTRIES, taxCountry } from '~/features/taxRelief/countries';
import { countryChoices } from '~/features/taxRelief/lib/countryList';
import { suggestedTaxYear } from '~/features/taxRelief/lib/taxYear';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import type { SetupStepProps } from './OnboardingGoalStep';

/**
 * A tax profile from two taps: where, and for which year. The questions about
 * family and income start from the country's usual answers and are changed on
 * the profile.
 */
export function OnboardingTaxReliefStep({
  draft,
  onChange,
  onBack,
  onContinue,
  onSkip,
}: Omit<SetupStepProps<TaxDraft>, 'currency'>) {
  const country = taxCountry(draft.country);
  const choices = countryChoices(
    TAX_COUNTRIES.map(({ code }) => code),
    I18n.locale ?? 'en',
  ).filter(({ supported }) => supported);
  const year = draft.year ?? (country ? suggestedTaxYear(country) : null);
  return (
    <OnboardingStepLayout
      title={I18n.t('onboarding.tax.title')}
      subtitle={I18n.t('onboarding.tax.subtitle')}
      mascot="tax-relief"
      onBack={onBack}
      primaryLabel={I18n.t('common.continue')}
      primaryDisabled={!country}
      onPrimary={() => {
        void triggerHaptic('medium');
        onContinue();
      }}
      secondary={{ label: I18n.t('onboarding.income.skip'), onPress: onSkip }}
    >
      <View className="gap-3">
        <QuestionCard title={I18n.t('tax_relief.setup.country_title')}>
          <ChoiceGrid
            options={choices.map(({ code, flag, name }) => ({
              value: code,
              label: flag ? `${flag} ${name}` : name,
            }))}
            selected={country ? [country.code] : []}
            onSelect={(code) => onChange({ country: code, year: null })}
          />
        </QuestionCard>
        {country ? (
          <QuestionCard title={I18n.t('tax_relief.setup.year_title')}>
            <ChoiceGrid
              options={country.years.map((option) => ({
                value: String(option.year),
                label: country.yearLabel(option.year),
              }))}
              selected={[String(year)]}
              onSelect={(value) => onChange({ ...draft, year: Number(value) })}
            />
          </QuestionCard>
        ) : null}
      </View>
    </OnboardingStepLayout>
  );
}
