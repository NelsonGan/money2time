import React, { useMemo } from 'react';
import { View } from 'react-native';

import { MEDIUM, WidgetShowcase } from '~/features/news/components/WidgetShowcase';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { buildMoney2TimeWidgetSnapshot } from '~/services/widgetSnapshot.shared';

import { useWidgetInput } from '../hooks/useWidgetInput';
import { type DeckCard, WidgetDeck, type WidgetDeckHandle } from './WidgetDeck';

const TRAY_PADDING = 12;

/**
 * The widgets the settings below change, as they are on the home screen now.
 * The two that only come small share a card.
 */
export function WidgetPreviews({
  ref,
  width,
}: {
  ref?: React.Ref<WidgetDeckHandle>;
  width: number;
}) {
  const colors = useThemeColors();
  const widgetInput = useWidgetInput();
  // Before anything is logged the first card keeps the made-up month.
  const { snapshot, isPro, hasEntries } = useMemo(() => {
    const input = widgetInput();
    return {
      snapshot: buildMoney2TimeWidgetSnapshot({ ...input, daysAhead: false }),
      isPro: input.isPro,
      hasEntries: input.transactions.length > 0,
    };
  }, [widgetInput]);

  const height = width / MEDIUM;
  const small = height - 2 * TRAY_PADDING;
  const hasPrices = isPro && snapshot.priceInHours.hasRate;
  const hasBudget = isPro && snapshot.budgetRing.hasBudget;
  const cards: DeckCard[] = [
    {
      key: 'monthly',
      label: I18n.t('widgets.spent_this_month'),
      face: (
        <WidgetShowcase kind="monthly" width={width} snapshot={hasEntries ? snapshot : undefined} />
      ),
    },
    {
      key: 'quickAdd',
      label: I18n.t('widgets.quick_add'),
      face: <WidgetShowcase kind="quickCategories" width={width} snapshot={snapshot} />,
    },
  ];
  if (isPro && snapshot.goal.hasGoal) {
    cards.push({
      key: 'goal',
      label: I18n.t('widgets.goal'),
      face: <WidgetShowcase kind="goal" width={width} snapshot={snapshot} hidePro />,
    });
  }
  if (hasPrices || hasBudget) {
    cards.push({
      key: 'small',
      label: [
        hasPrices ? I18n.t('widgets.price_in_hours') : null,
        hasBudget ? I18n.t('widgets.budget') : null,
      ]
        .filter(Boolean)
        .join(', '),
      face: (
        <View
          className="flex-row items-center justify-evenly rounded-[26px] border border-border/40"
          style={{ width, height, backgroundColor: colors.surfaceMuted }}
        >
          {hasPrices ? (
            <WidgetShowcase kind="priceInHours" width={small} snapshot={snapshot} hidePro />
          ) : null}
          {hasBudget ? (
            <WidgetShowcase kind="budget" width={small} snapshot={snapshot} hidePro />
          ) : null}
        </View>
      ),
    });
  }
  return <WidgetDeck ref={ref} cards={cards} width={width} height={height} />;
}
