import React from 'react';
import { View } from 'react-native';

import { CategoryEmoji } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { money } from '~/features/budget/lib/format';
import { AmountRow } from '~/features/onboarding/components/AmountRow';
import { OnboardingStepLayout } from '~/features/onboarding/components/OnboardingStepLayout';
import { ONBOARDING_CARD } from '~/features/onboarding/constants/styles';
import { budgetOf, hasBadAmount } from '~/features/onboarding/lib/setupDrafts';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import type { SetupStepProps } from './OnboardingGoalStep';

export interface BudgetCategory {
  /** A category's id, or the name of one that onboarding will create. */
  key: string;
  name: string;
  icon: string | null;
}

/** A monthly budget: an amount for any category, which add up to the total. */
export function OnboardingBudgetStep({
  categories,
  draft,
  onChange,
  currency,
  onBack,
  onContinue,
  onSkip,
}: SetupStepProps<Record<string, string>> & { categories: BudgetCategory[] }) {
  const { settings } = useApp();
  const { total } = budgetOf(draft, currency);
  const bad = Object.values(draft).some((text) => hasBadAmount(text, currency));
  return (
    <OnboardingStepLayout
      title={I18n.t('onboarding.budget.title')}
      mascot="writing"
      onBack={onBack}
      // The total rides on the button, which stays in view above the keyboard.
      primaryLabel={[I18n.t('common.continue'), total > 0 ? money(total, settings) : null]
        .filter(Boolean)
        .join(' · ')}
      primaryDisabled={total <= 0 || bad}
      onPrimary={() => {
        void triggerHaptic('medium');
        onContinue();
      }}
      secondary={{ label: I18n.t('onboarding.income.skip'), onPress: onSkip }}
      revealBelowOnKeyboard
    >
      <View className={ONBOARDING_CARD}>
        {categories.map(({ key, name, icon }, index) => (
          <AmountRow
            key={key}
            first={index === 0}
            icon={<CategoryEmoji icon={icon} size={24} />}
            name={name}
            amount={draft[key] ?? ''}
            onChangeAmount={(amount) => onChange({ ...draft, [key]: amount })}
            currency={currency}
          />
        ))}
      </View>
    </OnboardingStepLayout>
  );
}
