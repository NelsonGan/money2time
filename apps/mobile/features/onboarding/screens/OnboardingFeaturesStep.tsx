import React from 'react';
import { Pressable, View } from 'react-native';

import { ClayIcon, Text } from '~/components/ui';
import { MONEY_PAGE_META, type MoneyPage } from '~/features/money/lib/moneyPages';
import { OnboardingStepLayout } from '~/features/onboarding/components/OnboardingStepLayout';
import { PickBadge } from '~/features/onboarding/components/PickGrid';
import { ONBOARDING_CARD, ONBOARDING_CARD_SELECTED } from '~/features/onboarding/constants/styles';
import { MAX_FEATURES, toggleFeature } from '~/features/onboarding/lib/features';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

interface OnboardingFeaturesStepProps {
  /** What can be picked here, in the usual order. */
  pages: MoneyPage[];
  picked: MoneyPage[];
  onChange: (picked: MoneyPage[]) => void;
  onBack: () => void;
  onContinue: () => void;
}

/**
 * Which money pages come first in the Accounts tab, in the order they are
 * tapped. Most of them get a step to set them up. Accounts is always first.
 */
export function OnboardingFeaturesStep({
  pages,
  picked,
  onChange,
  onBack,
  onContinue,
}: OnboardingFeaturesStepProps) {
  return (
    <OnboardingStepLayout
      title={I18n.t('onboarding.features.title')}
      subtitle={I18n.t('onboarding.features.subtitle', { max: MAX_FEATURES })}
      mascot="thinking"
      onBack={onBack}
      primaryLabel={I18n.t('common.continue')}
      onPrimary={() => {
        void triggerHaptic('medium');
        onContinue();
      }}
    >
      <View className="flex-row flex-wrap gap-2">
        {pages.map((page) => {
          const place = picked.indexOf(page) + 1;
          const selected = place > 0;
          const locked = page === 'accounts';
          const label = I18n.t(MONEY_PAGE_META[page].labelKey);
          const hint = I18n.t(`onboarding.features.hint_${page}`);
          const full = !selected && picked.length >= MAX_FEATURES;
          return (
            <Pressable
              key={page}
              disabled={locked}
              onPress={() => {
                const next = toggleFeature(picked, page);
                void triggerHaptic(next ? 'selection' : 'warning');
                if (next) onChange(next);
              }}
              style={{ flexBasis: '48%', flexGrow: 1 }}
              className={cn(
                'gap-1.5 px-3.5 pb-2.5 pt-3',
                selected ? ONBOARDING_CARD_SELECTED : ONBOARDING_CARD,
                full && 'opacity-50',
              )}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected, disabled: locked }}
              accessibilityLabel={`${label}, ${hint}`}
              accessibilityValue={selected ? { text: String(place) } : undefined}
            >
              <ClayIcon name={MONEY_PAGE_META[page].icon} size={36} />
              <View>
                <Text variant="bodyStrong" numberOfLines={1} adjustsFontSizeToFit>
                  {label}
                </Text>
                <Text variant="caption" tone="muted" numberOfLines={1} adjustsFontSizeToFit>
                  {hint}
                </Text>
              </View>
              {selected ? <PickBadge place={place} /> : null}
            </Pressable>
          );
        })}
        {/* Keeps a last tile on its own at half the width. */}
        {pages.length % 2 ? <View style={{ flexBasis: '48%', flexGrow: 1 }} /> : null}
      </View>
    </OnboardingStepLayout>
  );
}
