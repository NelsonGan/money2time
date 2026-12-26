import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { TransactionsKeptBy, useTransactions } from '~/context/AppContext';
import { budgetPeriodName, money } from '~/features/budget/lib/format';
import { AssetsHeader } from '~/features/items/components/AssetsHeader';
import { PeriodPill } from '~/features/money/components/PeriodPill';
import { PersonScopeChips } from '~/features/sharedLedgers/components/PersonScopeChips';
import {
  PersonScopeContext,
  usePersonScopeState,
} from '~/features/sharedLedgers/hooks/usePersonScope';
import { useOpenLedgerPeople } from '~/features/sharedLedgers/lib/ledgerPeople';
import type { MonthPagerHandle } from '~/hooks/useMonthKeyPager';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { subscribeMoneyPageRequest } from '~/services/moneyNavigation';
import { amountMaskOf, MASKED_AMOUNT } from '~/utils/amountMask';

import { BudgetPagerView, type BudgetPageState, leftLabel } from './BudgetScreen';

/**
 * Budget on the Money tab: the budget in focus as the header's figure, under
 * the month to turn, over a page per month. In a shared ledger it can be
 * viewed for one person, whose entries are then the only ones counted.
 */
export function BudgetPane(
  props: Omit<React.ComponentProps<typeof BudgetPagerView>, 'renderTop' | 'ref'>,
) {
  const { maxWidth } = useWideTabColumns();
  const pagerRef = useRef<MonthPagerHandle>(null);
  // The widgets show the running month, so their link opens on it, not on the
  // month last turned to: with a new pager, as a hidden one does not scroll.
  const [opened, setOpened] = useState(0);
  const { transactions } = useTransactions();
  const personScope = usePersonScopeState(useOpenLedgerPeople(), transactions);
  const selectPerson = personScope?.select;
  useEffect(
    () =>
      subscribeMoneyPageRequest((page) => {
        if (page !== 'budget') return;
        setOpened((count) => count + 1);
        // And they count everyone in a shared ledger.
        selectPerson?.(null);
      }),
    [selectPerson],
  );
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
        {personScope ? (
          <View className="px-5 pb-1">
            <PersonScopeChips scope={personScope} />
          </View>
        ) : null}
      </TabletContentContainer>
    ),
    [maxWidth, personScope],
  );
  return (
    <View className="flex-1 bg-background">
      <PersonScopeContext.Provider value={personScope}>
        <TransactionsKeptBy keep={personScope?.keep ?? null}>
          <BudgetPagerView key={opened} ref={pagerRef} {...props} renderTop={renderTop} />
        </TransactionsKeptBy>
      </PersonScopeContext.Provider>
    </View>
  );
}

function BudgetFigure({
  focus,
  period,
}: Pick<BudgetPageState, 'focus'> & { period: React.ReactNode }) {
  const spentLabel = String(I18n.t('review.spent'));
  const budgetLabel = String(I18n.t('budget.title'));
  if (!focus) {
    // The same rows as a month with a budget: the header changes as a swipe
    // lands, and one of another height would move the page under it.
    return (
      <AssetsHeader
        label={budgetLabel}
        period={period}
        value="–"
        stats={[
          { label: spentLabel, value: '–' },
          { label: budgetLabel, value: '–' },
        ]}
      />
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
        { label: spentLabel, value: figure(summary.totalSpent) },
        { label: budgetLabel, value: figure(summary.totalBudget) },
      ]}
    />
  );
}
