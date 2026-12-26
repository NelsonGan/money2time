import React from 'react';
import { View } from 'react-native';

import { CategoryEmoji, Input } from '~/components/ui';
import { GoalNameField } from '~/features/goals/components/GoalNameField';
import {
  LABELLED_FIELD_MARGIN,
  OnboardingStepLayout,
} from '~/features/onboarding/components/OnboardingStepLayout';
import { PickGrid, PickTile } from '~/features/onboarding/components/PickGrid';
import { GOAL_IDEAS } from '~/features/onboarding/lib/popularPicks';
import { amountOf, type GoalDraft, hasBadAmount } from '~/features/onboarding/lib/setupDrafts';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { suggestCategoryIcon } from '~/utils/categoryIconMatcher';
import { currencySymbolForCode } from '~/utils/currency';

export interface SetupStepProps<Draft> {
  draft: Draft;
  onChange: (draft: Draft) => void;
  currency: string;
  onBack: () => void;
  onContinue: () => void;
  onSkip: () => void;
}

/** An idea's icon while its name is part of the goal's ("Holiday in Japan"), else one that fits. */
function iconFor(name: string): string {
  const typed = name.toLowerCase();
  const idea = GOAL_IDEAS.find(({ key }) =>
    typed.includes(I18n.t(`onboarding.goals.${key}`).toLowerCase()),
  );
  return idea?.icon ?? suggestCategoryIcon(name) ?? '';
}

/** One savings goal: tap an idea or name it, then say how much. */
export function OnboardingGoalStep({
  draft,
  onChange,
  currency,
  onBack,
  onContinue,
  onSkip,
}: SetupStepProps<GoalDraft>) {
  return (
    <OnboardingStepLayout
      title={I18n.t('onboarding.goals.title')}
      mascot="save-3"
      onBack={onBack}
      primaryLabel={I18n.t('common.continue')}
      primaryDisabled={!draft.name.trim() || amountOf(draft.target, currency) === null}
      onPrimary={() => {
        void triggerHaptic('medium');
        onContinue();
      }}
      secondary={{ label: I18n.t('onboarding.income.skip'), onPress: onSkip }}
      revealBelowOnKeyboard
      focusedFieldMargin={LABELLED_FIELD_MARGIN}
    >
      <View className="gap-5">
        <PickGrid>
          {GOAL_IDEAS.map(({ icon, key }) => {
            const name = I18n.t(`onboarding.goals.${key}`);
            return (
              <PickTile
                key={key}
                icon={<CategoryEmoji icon={icon} size={36} />}
                label={name}
                selected={draft.name === name}
                onPress={() => {
                  void triggerHaptic('selection');
                  onChange({ ...draft, name, icon });
                }}
              />
            );
          })}
        </PickGrid>
        <GoalNameField
          name={draft.name}
          onChangeName={(name) => onChange({ ...draft, name, icon: iconFor(name) })}
          icon={draft.icon}
          onChangeIcon={(icon) => onChange({ ...draft, icon })}
        />
        <Input
          label={I18n.t('goals.target_label')}
          required
          invalid={hasBadAmount(draft.target, currency)}
          variant="currency"
          currencySymbol={currencySymbolForCode(currency)}
          value={draft.target}
          onChangeText={(target) => onChange({ ...draft, target })}
          placeholder="0.00"
        />
      </View>
    </OnboardingStepLayout>
  );
}
