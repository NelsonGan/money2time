import React, { useState } from 'react';
import { View } from 'react-native';

import { DatePickerModal } from '~/components/datePicker';
import { Input } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { money } from '~/features/budget/lib/format';
import {
  AlreadyDueNote,
  InstalmentScheduleFields,
  ListRow,
} from '~/features/instalments/components/InstalmentScheduleFields';
import { formatPlanDay } from '~/features/instalments/lib/format';
import {
  canSplitInstalments,
  clampInstalmentCount,
  instalmentScheduleDates,
  paymentsAlreadyDue,
  scheduleOfFrequency,
  splitInstalmentAmounts,
} from '~/features/instalments/lib/instalmentPlan';
import {
  LABELLED_FIELD_MARGIN,
  OnboardingStepLayout,
} from '~/features/onboarding/components/OnboardingStepLayout';
import { type PayFromProps, PayFromRow } from '~/features/onboarding/components/PayFromRow';
import {
  amountOf,
  hasBadAmount,
  type InstalmentDraft,
} from '~/features/onboarding/lib/setupDrafts';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { currencySymbolForCode } from '~/utils/currency';
import { dateForNewTransaction } from '~/utils/formatters';

import type { SetupStepProps } from './OnboardingGoalStep';

/** One purchase paid in parts, asked as the instalment sheet asks it. */
export function OnboardingInstalmentsStep({
  payFrom,
  draft,
  onChange,
  currency,
  onBack,
  onContinue,
  onSkip,
}: SetupStepProps<InstalmentDraft> & { payFrom: PayFromProps }) {
  const { settings } = useApp();
  const [picking, setPicking] = useState(false);
  const total = amountOf(draft.total, currency) ?? 0;
  const canSplit = canSplitInstalments(total, draft.count);
  const { pattern, interval } = scheduleOfFrequency(draft.frequency);
  const dates = instalmentScheduleDates(
    dateForNewTransaction(draft.firstPayment),
    pattern,
    interval,
    draft.count,
  );
  const payment = splitInstalmentAmounts(total, draft.count)[0] ?? 0;
  const update = (change: Partial<InstalmentDraft>) => {
    void triggerHaptic('selection');
    onChange({ ...draft, ...change });
  };

  return (
    <OnboardingStepLayout
      title={I18n.t('onboarding.instalments.title')}
      mascot="receipt"
      onBack={onBack}
      // What each payment comes to rides on the button, in view above the keyboard.
      primaryLabel={[
        I18n.t('common.continue'),
        canSplit
          ? `${money(payment, settings)} ${I18n.t(`instalments.per.${draft.frequency}`)}`
          : null,
      ]
        .filter(Boolean)
        .join(' · ')}
      primaryDisabled={!draft.name.trim() || !canSplit}
      onPrimary={() => {
        void triggerHaptic('medium');
        onContinue();
      }}
      secondary={{ label: I18n.t('onboarding.income.skip'), onPress: onSkip }}
      revealBelowOnKeyboard
      focusedFieldMargin={LABELLED_FIELD_MARGIN}
    >
      <View className="gap-5">
        <Input
          label={I18n.t('instalments.name')}
          required
          value={draft.name}
          onChangeText={(name) => onChange({ ...draft, name })}
          placeholder={I18n.t('instalments.name_placeholder')}
        />
        <Input
          label={I18n.t('onboarding.instalments.total')}
          required
          error={
            total > 0 && !canSplit
              ? I18n.t('instalments.total_too_small', { count: draft.count })
              : undefined
          }
          invalid={hasBadAmount(draft.total, currency)}
          variant="currency"
          currencySymbol={currencySymbolForCode(currency)}
          value={draft.total}
          onChangeText={(text) => onChange({ ...draft, total: text })}
          placeholder="0.00"
        />
        <InstalmentScheduleFields
          count={draft.count}
          frequency={draft.frequency}
          onChangeCount={(count) => update({ count: clampInstalmentCount(count) })}
          onChangeFrequency={(frequency) => update({ frequency })}
        />
        <View className="overflow-hidden rounded-2xl bg-secondary/40">
          <ListRow
            label={I18n.t('instalments.first_payment')}
            value={formatPlanDay(draft.firstPayment)}
            onPress={() => {
              void triggerHaptic('selection');
              setPicking(true);
            }}
          />
        </View>
        <AlreadyDueNote count={canSplit ? paymentsAlreadyDue(dates) : 0} />
        <PayFromRow {...payFrom} />
      </View>

      <DatePickerModal
        visible={picking}
        value={draft.firstPayment}
        title={I18n.t('instalments.first_payment')}
        onSelect={(firstPayment) => {
          onChange({ ...draft, firstPayment });
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </OnboardingStepLayout>
  );
}
