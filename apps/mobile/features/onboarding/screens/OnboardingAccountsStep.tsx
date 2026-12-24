import React, { useMemo } from 'react';

import {
  StarterPickerStep,
  type StarterPickerStepNavigation,
} from '~/features/onboarding/components/StarterPickerStep';
import {
  MAX_STARTER_ACCOUNTS,
  starterKindForLogo,
  type StarterSection,
  starterSectionsForCountry,
  type StarterSelection,
} from '~/features/onboarding/lib/starterAccounts';
import { I18n } from '~/lib/i18n';

const SECTION_TITLE_KEY: Record<StarterSection['kind'], string> = {
  wallet: 'onboarding.accounts.section_wallets',
  bank: 'onboarding.accounts.section_banks',
  card: 'onboarding.accounts.section_cards',
};

function cashSelection(): StarterSelection {
  return { kind: 'cash', logoId: null, name: I18n.t('onboarding.accounts.cash') };
}

/** The selection the step starts with: everyone has a wallet of cash. */
export function initialStarterSelections(): StarterSelection[] {
  return [cashSelection()];
}

/**
 * Account building as part of setup: the popular wallets, banks and cards of
 * the user's country, up to MAX_STARTER_ACCOUNTS. Skipping leaves the starter
 * set.
 */
export function OnboardingAccountsStep(props: StarterPickerStepNavigation) {
  const { country } = props;
  const sections = useMemo(() => {
    const offered = starterSectionsForCountry(country);
    const picksOf = (kind: StarterSection['kind']): StarterSelection[] =>
      (offered.find((section) => section.kind === kind)?.logos ?? []).map(({ id, name }) => ({
        kind,
        logoId: id,
        name,
      }));
    return [
      { kind: 'wallet' as const, selections: [cashSelection(), ...picksOf('wallet')] },
      ...(['bank', 'card'] as const).map((kind) => ({ kind, selections: picksOf(kind) })),
    ]
      .filter(({ selections }) => selections.length > 0)
      .map(({ kind, selections }) => ({ title: I18n.t(SECTION_TITLE_KEY[kind]), selections }));
  }, [country]);

  return (
    <StarterPickerStep
      {...props}
      title={I18n.t('onboarding.accounts.title')}
      mascot="cards"
      searchPlaceholder={I18n.t('onboarding.accounts.search_placeholder')}
      skipLabel={I18n.t('onboarding.accounts.skip')}
      max={MAX_STARTER_ACCOUNTS}
      limitLabel={I18n.t('onboarding.accounts.limit', { max: MAX_STARTER_ACCOUNTS })}
      sections={sections}
      kindForLogo={starterKindForLogo}
      typedKind="bank"
    />
  );
}
