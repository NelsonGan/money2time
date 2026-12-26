import React, { useCallback, useRef } from 'react';
import { View } from 'react-native';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { budgetPeriodName, money } from '~/features/budget/lib/format';
import { AssetsHeader } from '~/features/items/components/AssetsHeader';
import { PeriodPill } from '~/features/money/components/PeriodPill';
import type { MonthPagerHandle } from '~/hooks/useMonthKeyPager';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { amountMaskOf, MASKED_AMOUNT } from '~/utils/amountMask';

import { BudgetPagerView, type BudgetPageState, leftLabel } from './BudgetScreen';

/**
 * Budget on the Money tab: the budget in focus as the header's figure, under
 * the month to turn, over the same pages Insights shows.
 */
export function BudgetPane(
  props: Omit<React.ComponentProps<typeof BudgetPagerView>, 'renderTop' | 'ref'>,
) {
  const { maxWidth } = useWideTabColumns();
  const pagerRef = useRef<MonthPagerHandle>(null);
  const renderTop = useCallback(
    ({ monthLabel, rangeLabel, edges, focus }: BudgetPageState) => (
      // As wide as the tab's other pages, over pages that swipe across all of it.
      <TabletContentContainer maxWidth={maxWidth}>
        <BudgetFigure
          focus={focus}
          period={
            <PeriodPill
              label={monthLabel}
              rangeLabel={rangeLabel}
              onPrevious={() => pagerRef.current?.scrollToRelative(-1)}
              onNext={() => pagerRef.current?.scrollToRelative(1)}
              onPressLabel={() => pagerRef.current?.openMonthPicker()}
              disablePrevious={edges.atStart}
              disableNext={edges.atEnd}
            />
          }
        />
      </TabletContentContainer>
    ),
    [maxWidth],
  );
  return (
    <View className="flex-1 bg-background">
      <BudgetPagerView ref={pagerRef} {...props} renderTop={renderTop} />
    </View>
  );
}

function BudgetFigure({
  focus,
  period,
}: Pick<BudgetPageState, 'focus'> & { period: React.ReactNode }) {
  if (!focus) {
    return (
      <AssetsHeader label={String(I18n.t('budget.title'))} period={period} value="–" stats={[]} />
    );
  }
  const { budget, summary, settings } = focus;
  const isHidden = amountMaskOf(settings) !== 'none';
  const figure = (amount: number) => (isHidden ? MASKED_AMOUNT : money(amount, settings));
  return (
    <AssetsHeader
      label={budget.templateName ?? budgetPeriodName(budget.period)}
      period={period}
      value={isHidden ? MASKED_AMOUNT : leftLabel(summary.remaining, settings)}
      negative={summary.remaining < 0 && !isHidden}
      stats={[
        { label: String(I18n.t('review.spent')), value: figure(summary.totalSpent) },
        { label: String(I18n.t('budget.title')), value: figure(summary.totalBudget) },
      ]}
    />
  );
}
