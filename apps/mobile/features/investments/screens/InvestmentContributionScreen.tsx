import React, { useState } from 'react';
import { Alert } from 'react-native';

import { useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
import { DayField, MoneyAccountField } from '~/features/investments/components/InvestmentFields';
import { PriceInput } from '~/features/investments/components/PriceInput';
import { RepeatField } from '~/features/investments/components/RepeatField';
import {
  type HoldingView,
  type InvestmentAccountView,
  useHolding,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { contributionFrom } from '~/features/investments/lib/contributions';
import { decimalInputValue, parseDecimal } from '~/features/investments/lib/investmentFormat';
import { priceInCurrency } from '~/features/investments/lib/priceCurrency';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { I18n } from '~/lib/i18n';
import { contributionDaysAdded } from '~/lib/repositories/investmentContributions';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentContribution } from '~/types';
import { dayKeyFromDateLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { recurrenceFrequencyOf, runDayOf, storedRecurrenceOf } from '~/utils/recurringRules';

interface InvestmentContributionScreenProps {
  holdingId: string;
  onClose: () => void;
}

/** Changes or stops the money an investment is given by itself. Add money starts it. */
export function InvestmentContributionScreen({
  holdingId,
  onClose,
}: InvestmentContributionScreenProps) {
  const { isLoading } = useApp();
  const found = useHolding(holdingId);
  const contribution = found?.item.holding.contribution ?? null;
  // Stopped, here or on another phone, there is nothing left to change.
  useDismissWhenMissing(contribution === null && !isLoading, onClose);
  if (!found || !contribution) return null;
  return <ContributionForm {...found} contribution={contribution} onClose={onClose} />;
}

function ContributionForm({
  view: { account, solo, cash },
  item: { holding },
  contribution,
  onClose,
}: {
  view: InvestmentAccountView;
  item: HoldingView;
  contribution: InvestmentContribution;
  onClose: () => void;
}) {
  const { rateTable, saveInvestmentContribution } = useApp();
  const form = useFormValidation();
  const [amount, setAmount] = useState(decimalInputValue(contribution.amount));
  const [currency, setCurrency] = useState(holding.currency);
  const [every, setEvery] = useState(() =>
    recurrenceFrequencyOf(contribution.pattern, contribution.interval),
  );
  // From the first day still to be added on: what was added already stays as it was.
  const [upcoming] = useState(() =>
    contributionFrom(
      contribution,
      contributionDaysAdded(contribution.id),
      dayKeyFromDateLocal(new Date()),
    ),
  );
  const [nextDate, setNextDate] = useState(upcoming.startDate);
  const [moneyAccountId, setMoneyAccountId] = useState(contribution.moneyAccountId);

  const typed = parseDecimal(amount);
  const converted =
    typed === null ? null : priceInCurrency(typed, currency, holding.currency, rateTable);
  const inHolding = converted === null ? null : normalizeMoneyAmount(converted);
  const errors = {
    amount:
      inHolding === null
        ? I18n.t(amount.trim() ? 'form_errors.amount_invalid' : 'form_errors.amount_required')
        : inHolding <= 0 && I18n.t('form_errors.amount_positive'),
  };

  const handleSave = () => {
    if (!form.validate(errors) || inHolding === null) return;
    saveInvestmentContribution(holding.id, {
      id: contribution.id,
      amount: inHolding,
      moneyAccountId,
      ...storedRecurrenceOf(every.frequency, every.interval),
      // Left where it was, the 31st stays the 31st after a February. Weeks have no such day.
      anchorDay:
        nextDate === upcoming.startDate &&
        (contribution.pattern === 'monthly' || contribution.pattern === 'yearly')
          ? upcoming.anchorDay
          : (runDayOf(nextDate)?.day ?? null),
      startDate: nextDate,
    });
    void triggerHaptic('success');
    onClose();
  };

  const handleStop = () => {
    void triggerHaptic('warning');
    Alert.alert(I18n.t('investments.stop_contribution'), undefined, [
      { text: I18n.t('common.cancel'), style: 'cancel' },
      {
        text: I18n.t('common.delete'),
        style: 'destructive',
        onPress: () => {
          void triggerHaptic('warning');
          // Gone, it closes the screen itself (useDismissWhenMissing).
          saveInvestmentContribution(holding.id, null);
        },
      },
    ]);
  };

  return (
    <EntryFormLayout
      title={String(I18n.t('investments.next_contribution'))}
      holdingName={holding.name}
      form={form}
      onClose={onClose}
      onSave={handleSave}
      onDelete={handleStop}
    >
      <PriceInput
        ref={form.field('amount')}
        currency={currency}
        onCurrencyChange={setCurrency}
        holdingCurrency={holding.currency}
        label={I18n.t('investments.amount')}
        required
        error={form.errorFor(errors.amount)}
        value={amount}
        onChangeText={setAmount}
        known={0}
      />
      <DayField value={nextDate} onChange={setNextDate} from="today" />
      <RepeatField
        value={every.frequency}
        onChange={(frequency) => {
          if (frequency) setEvery({ frequency, interval: 1 });
        }}
      />
      <MoneyAccountField
        account={solo && cash === 0 && moneyAccountId !== account.id ? null : account}
        currency={holding.currency}
        type="buy"
        value={moneyAccountId}
        onChange={setMoneyAccountId}
      />
    </EntryFormLayout>
  );
}
