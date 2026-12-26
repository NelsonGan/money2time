import React, { useMemo } from 'react';

import { SubscriptionLogo } from '~/components/ui';
import { PRO_LIMITS } from '~/constants/proLimits';
import {
  getSubscriptionLogoMeta,
  searchSubscriptionLogos,
  type SubscriptionLogoMeta,
} from '~/constants/subscriptionLogos';
import { type PayFromProps, PayFromRow } from '~/features/onboarding/components/PayFromRow';
import {
  DetailButton,
  type PickChoice,
  PricedPickerStep,
  type PricedPickerStepNavigation,
} from '~/features/onboarding/components/PricedPickerStep';
import { POPULAR_SUBSCRIPTIONS } from '~/features/onboarding/lib/popularPicks';
import { I18n } from '~/lib/i18n';
import { dayKeyFromDateLocal } from '~/utils/formatters';
import { nextRunAfter } from '~/utils/recurringRules';

const choiceOf = ({ id, name }: SubscriptionLogoMeta): PickChoice => ({ iconId: id, name });
const search = (query: string) => searchSubscriptionLogos(query).map(choiceOf);

/** Subscriptions, each saved as a recurring expense that starts next month. */
export function OnboardingRecurringStep({
  payFrom,
  ...step
}: PricedPickerStepNavigation & { payFrom: PayFromProps }) {
  const suggestions = useMemo(
    () => POPULAR_SUBSCRIPTIONS.flatMap((id) => getSubscriptionLogoMeta(id) ?? []).map(choiceOf),
    [],
  );
  const nextMonth = useMemo(() => {
    const today = dayKeyFromDateLocal(new Date());
    return nextRunAfter(today, 'monthly', 1) ?? today;
  }, []);
  return (
    <PricedPickerStep
      {...step}
      title={I18n.t('onboarding.recurring.title')}
      mascot="phone-check"
      searchPlaceholder={I18n.t('recurring.logo.search_placeholder')}
      max={PRO_LIMITS.FREE_MAX_RECURRING_RULES}
      suggestions={suggestions}
      search={search}
      renderIcon={(id, size) => <SubscriptionLogo logoId={id} size={size} />}
      initialDate={nextMonth}
      dateTitle={I18n.t('recurring.next_run')}
      renderDetail={({ yearly }, update) => (
        <DetailButton
          label={I18n.t(yearly ? 'transactions.editor.yearly' : 'transactions.editor.monthly')}
          a11yLabel={I18n.t('transactions.editor.repeat')}
          onPress={() => update({ yearly: !yearly })}
        />
      )}
      footer={<PayFromRow {...payFrom} />}
    />
  );
}
