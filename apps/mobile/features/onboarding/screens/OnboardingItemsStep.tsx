import React, { useMemo } from 'react';

import { ItemIcon } from '~/components/ui';
import { searchItemIcons } from '~/constants/itemIcons';
import { PRO_LIMITS } from '~/constants/proLimits';
import {
  PricedPickerStep,
  type PricedPickerStepNavigation,
} from '~/features/onboarding/components/PricedPickerStep';
import { POPULAR_ITEMS } from '~/features/onboarding/lib/popularPicks';
import { I18n } from '~/lib/i18n';
import { dayKeyFromDateLocal } from '~/utils/formatters';

const search = (query: string) => {
  // The popular ones have a translated name to find them by.
  const popular = POPULAR_ITEMS.map(({ iconId, key }) => ({
    iconId,
    name: I18n.t(`onboarding.items.${key}`),
  }));
  const wanted = query.toLowerCase();
  const own = popular.filter(({ name }) => name.toLowerCase().includes(wanted));
  const listed = new Set<string>(own.map(({ iconId }) => iconId));
  return [
    ...own,
    ...searchItemIcons(query)
      .filter(({ id }) => !listed.has(id))
      .map(({ id, name }) => ({
        iconId: id,
        name: popular.find(({ iconId }) => iconId === id)?.name ?? name,
      })),
  ];
};

/** Things the user owns, with what they cost and when they were bought. */
export function OnboardingItemsStep(step: PricedPickerStepNavigation) {
  const suggestions = useMemo(
    () =>
      POPULAR_ITEMS.map(({ iconId, key }) => ({ iconId, name: I18n.t(`onboarding.items.${key}`) })),
    [],
  );
  const today = useMemo(() => dayKeyFromDateLocal(new Date()), []);
  return (
    <PricedPickerStep
      {...step}
      title={I18n.t('onboarding.items.title')}
      mascot="presenting"
      searchPlaceholder={I18n.t('onboarding.items.search_placeholder')}
      max={PRO_LIMITS.FREE_MAX_ITEMS}
      suggestions={suggestions}
      search={search}
      renderIcon={(id, size) => <ItemIcon iconId={id} size={size} />}
      initialDate={today}
      dateTitle={I18n.t('items.purchase_date_label')}
    />
  );
}
