import React, { useMemo, useRef, useState } from 'react';
import { Pressable, type TextInputInstance, View } from 'react-native';

import { DatePickerModal } from '~/components/datePicker';
import type { MascotName } from '~/components/feedback/Mascot';
import { Text } from '~/components/ui';
import { formatPlanDay } from '~/features/instalments/lib/format';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { ONBOARDING_CARD } from '../constants/styles';
import { amountOf, isNamed, type PricedPick, pricedPickKey, rankChoices } from '../lib/setupDrafts';
import { AmountRow } from './AmountRow';
import { OnboardingStepLayout } from './OnboardingStepLayout';
import { AddTypedTile, PickGrid, PickSearchField, PickTile } from './PickGrid';

const MAX_SEARCH_RESULTS = 9;

export type PickChoice = Pick<PricedPick, 'iconId' | 'name'>;

/** What the flow passes to each step built on this one. */
export interface PricedPickerStepNavigation {
  picks: PricedPick[];
  onPicksChange: (picks: PricedPick[]) => void;
  currency: string;
  onBack: () => void;
  onContinue: () => void;
  onSkip: () => void;
}

interface PricedPickerStepProps extends PricedPickerStepNavigation {
  title: string;
  mascot: MascotName;
  searchPlaceholder: string;
  max: number;
  /** The popular ones, shown until something is searched. */
  suggestions: PickChoice[];
  search: (query: string) => PickChoice[];
  renderIcon: (iconId: string | null, size: number) => React.ReactNode;
  /** The date a new pick starts with, `YYYY-MM-DD`. */
  initialDate: string;
  dateTitle: string;
  /** In front of the date under a pick's name: how often it repeats. */
  renderDetail?: (
    pick: PricedPick,
    update: (change: Partial<PricedPick>) => void,
  ) => React.ReactNode;
  /** Under the picks: the account they are paid from. */
  footer?: React.ReactNode;
}

/**
 * A step that adds things with a price: tap one, type what it costs. What is
 * picked is listed under the tiles, so tapping one never moves the next.
 */
export function PricedPickerStep({
  title,
  mascot,
  searchPlaceholder,
  max,
  suggestions,
  search,
  renderIcon,
  initialDate,
  dateTitle,
  renderDetail,
  footer,
  picks,
  onPicksChange,
  currency,
  onBack,
  onContinue,
  onSkip,
}: PricedPickerStepProps) {
  const [query, setQuery] = useState('');
  const [datingKey, setDatingKey] = useState<string | null>(null);
  const inputs = useRef(new Map<string, TextInputInstance>());
  const trimmed = query.trim();
  const choices = useMemo(
    () => (trimmed ? rankChoices(search(trimmed), trimmed, MAX_SEARCH_RESULTS) : suggestions),
    [search, suggestions, trimmed],
  );
  const picked = new Set(picks.map(pricedPickKey));
  const exact = choices.find((choice) => isNamed(choice, trimmed));
  const dating = picks.find((pick) => pricedPickKey(pick) === datingKey);

  const update = (key: string, change: Partial<PricedPick>) =>
    onPicksChange(
      picks.map((pick) => (pricedPickKey(pick) === key ? { ...pick, ...change } : pick)),
    );

  const toggle = (choice: PickChoice) => {
    const key = pricedPickKey(choice);
    if (picked.has(key)) {
      void triggerHaptic('selection');
      onPicksChange(picks.filter((pick) => pricedPickKey(pick) !== key));
      return;
    }
    if (picks.length >= max) {
      void triggerHaptic('warning');
      return;
    }
    void triggerHaptic('light');
    onPicksChange([...picks, { ...choice, amount: '', date: initialDate, yearly: false }]);
    setQuery('');
  };
  const addTyped = () => {
    if (trimmed && !picked.has(pricedPickKey({ iconId: null, name: trimmed }))) {
      toggle({ iconId: null, name: trimmed });
    }
  };

  return (
    <OnboardingStepLayout
      title={title}
      mascot={mascot}
      onBack={onBack}
      primaryLabel={I18n.t('common.continue')}
      primaryDisabled={picks.length === 0}
      onPrimary={() => {
        // A price still to type can be below the screen: go to it.
        const missing = picks.find((pick) => amountOf(pick.amount, currency) === null);
        if (missing) {
          void triggerHaptic('warning');
          setQuery('');
          inputs.current.get(pricedPickKey(missing))?.focus();
          return;
        }
        void triggerHaptic('medium');
        onContinue();
      }}
      secondary={{ label: I18n.t('onboarding.income.skip'), onPress: onSkip }}
      revealBelowOnKeyboard={trimmed === ''}
    >
      <View className="gap-4">
        <PickSearchField
          value={query}
          onChange={setQuery}
          placeholder={searchPlaceholder}
          onSubmit={() => {
            if (exact) {
              // Already picked: adding it again must not take it back.
              if (picked.has(pricedPickKey(exact))) setQuery('');
              else toggle(exact);
            } else if (choices.length === 0) {
              addTyped();
            }
          }}
        />
        <PickGrid>
          {[
            ...choices.map((choice) => (
              <PickTile
                key={pricedPickKey(choice)}
                icon={renderIcon(choice.iconId, 40)}
                label={choice.name}
                selected={picked.has(pricedPickKey(choice))}
                onPress={() => toggle(choice)}
              />
            )),
            trimmed && !exact ? (
              <AddTypedTile key="add-typed" name={trimmed} onPress={addTyped} />
            ) : null,
          ]}
        </PickGrid>

        {picks.length > 0 ? (
          <View className={ONBOARDING_CARD}>
            {picks.map((pick, index) => {
              const key = pricedPickKey(pick);
              return (
                <AmountRow
                  key={key}
                  first={index === 0}
                  icon={renderIcon(pick.iconId, 32)}
                  name={pick.name}
                  onInput={(input) => {
                    if (input) inputs.current.set(key, input);
                    else inputs.current.delete(key);
                  }}
                  amount={pick.amount}
                  onChangeAmount={(amount) => update(key, { amount })}
                  currency={currency}
                  detail={
                    <View className="flex-row items-center gap-1.5">
                      {renderDetail ? (
                        <>
                          {renderDetail(pick, (change) => update(key, change))}
                          <Text variant="caption" tone="muted">
                            ·
                          </Text>
                        </>
                      ) : null}
                      <DetailButton
                        label={formatPlanDay(pick.date)}
                        a11yLabel={dateTitle}
                        onPress={() => setDatingKey(key)}
                      />
                    </View>
                  }
                />
              );
            })}
          </View>
        ) : null}
        {picks.length > 0 ? footer : null}
      </View>

      <DatePickerModal
        visible={dating != null}
        value={dating?.date ?? initialDate}
        title={dateTitle}
        onSelect={(date) => {
          if (datingKey) update(datingKey, { date });
          setDatingKey(null);
        }}
        onClose={() => setDatingKey(null)}
      />
    </OnboardingStepLayout>
  );
}

/** A small word to tap under a pick's name. */
export function DetailButton({
  label,
  a11yLabel,
  onPress,
}: {
  label: string;
  a11yLabel: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      hitSlop={{ top: 6, bottom: 10, left: 3, right: 3 }}
      accessibilityRole="button"
      accessibilityLabel={`${a11yLabel}, ${label}`}
      className="active:opacity-60"
    >
      <Text variant="caption" tone="primary" numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
