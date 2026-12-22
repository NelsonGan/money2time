import React, { useMemo, useState } from 'react';

import { Input, useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
import {
  IncomeCategoryField,
  MoneyAccountField,
  PastDateField,
  REINVESTED,
} from '~/features/investments/components/InvestmentFields';
import { PriceInput } from '~/features/investments/components/PriceInput';
import { useDeleteEntry } from '~/features/investments/hooks/useDeleteEntry';
import { useHoldingEntry } from '~/features/investments/hooks/useHoldingEntry';
import type {
  HoldingView,
  InvestmentAccountView,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { decimalInputValue, parseDecimal } from '~/features/investments/lib/investmentFormat';
import { sortInvestmentEntries } from '~/features/investments/lib/investmentMath';
import { paidOutName } from '~/features/investments/lib/payouts';
import { priceInCurrency } from '~/features/investments/lib/priceCurrency';
import { matchCategoryByKeywords } from '~/features/transactions/utils/categoryKeywords';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry } from '~/types';
import { resolveRate } from '~/utils/currency';
import { dayKeyFromDateLocal, normalizeMoneyAmount } from '~/utils/formatters';

interface InvestmentPayoutScreenProps {
  holdingId: string;
  entryId?: string;
  onClose: () => void;
}

/** Records, or corrects, money a holding paid out: a dividend, interest or rent. */
export function InvestmentPayoutScreen({
  holdingId,
  entryId,
  onClose,
}: InvestmentPayoutScreenProps) {
  const found = useHoldingEntry(holdingId, entryId, onClose);
  return found ? <PayoutForm {...found} onClose={onClose} /> : null;
}

function PayoutForm({
  view,
  item,
  entry,
  onClose,
}: {
  view: InvestmentAccountView;
  item: HoldingView;
  entry: InvestmentEntry | null;
  onClose: () => void;
}) {
  const { categories, rateTable, getTransactionsByAccount, accounts, saveInvestmentPayout } =
    useApp();
  const form = useFormValidation();
  const confirmDelete = useDeleteEntry();
  const { account, cash, solo } = view;
  const { holding, entries } = item;
  const byValue = holding.unit === 'value';
  const name = String(I18n.t(`investments.payout.${paidOutName(holding)}`));

  // A new one goes where the last one did, and under the same category.
  const income = useMemo(() => {
    const like =
      entry ??
      sortInvestmentEntries(entries)
        .reverse()
        .find(({ type }) => type === 'dividend');
    if (!like?.transactionId) return null;
    for (const { id } of accounts) {
      const found = getTransactionsByAccount(id).find((tx) => tx.id === like.transactionId);
      if (found) return found;
    }
    return null;
  }, [accounts, entries, entry, getTransactionsByAccount]);
  const incomeCategories = useMemo(
    () => categories.filter((category) => category.type === 'income'),
    [categories],
  );

  const [amount, setAmount] = useState(entry ? decimalInputValue(entry.price) : '');
  const [currency, setCurrency] = useState(holding.currency);
  const [date, setDate] = useState(entry?.date ?? dayKeyFromDateLocal(new Date()));
  const [paidTo, setPaidTo] = useState<string | null>(
    income?.accountId && (entry || income.accountId !== account.id || !solo)
      ? income.accountId
      : entry || solo || resolveRate(holding.currency, account.currency, rateTable) === null
        ? null
        : account.id,
  );
  const [units, setUnits] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(
    () =>
      income?.categoryId ??
      matchCategoryByKeywords(name, incomeCategories)?.categoryId ??
      matchCategoryByKeywords('dividend', incomeCategories)?.categoryId ??
      null,
  );

  const reinvests = paidTo === REINVESTED;
  const typedAmount = parseDecimal(amount);
  const typedUnits = parseDecimal(units);
  const converted =
    typedAmount === null
      ? null
      : priceInCurrency(typedAmount, currency, holding.currency, rateTable);
  // Less than a cent is nothing paid.
  const inHolding = converted === null ? null : normalizeMoneyAmount(converted);
  const positive = (value: number | null, text: string) =>
    value === null
      ? I18n.t(text.trim() ? 'form_errors.amount_invalid' : 'form_errors.amount_required')
      : value <= 0 && I18n.t('form_errors.amount_positive');
  const errors = {
    amount: positive(inHolding, amount),
    units: reinvests && !byValue && positive(typedUnits, units),
    // An income entry needs one to be edited anywhere else.
    category:
      paidTo !== null &&
      !incomeCategories.some(({ id }) => id === categoryId) &&
      I18n.t('transactions.editor.choose_category'),
  };

  const handleSave = () => {
    if (!form.validate(errors) || typedAmount === null) return;
    saveInvestmentPayout(
      holding.id,
      {
        date,
        amount: typedAmount,
        currency,
        moneyAccountId: reinvests ? null : paidTo,
        categoryId,
        // Money put back into something with no units is counted as money.
        reinvestedUnits: !reinvests ? null : byValue ? typedAmount : typedUnits,
      },
      entry?.id,
    );
    void triggerHaptic('success');
    onClose();
  };

  return (
    <EntryFormLayout
      title={name}
      holdingName={holding.name}
      form={form}
      onClose={onClose}
      onSave={handleSave}
      onDelete={entry && entries.length > 1 ? () => confirmDelete(entry) : undefined}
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
        autoFocus={!entry}
      />
      <PastDateField value={date} onChange={setDate} />
      <MoneyAccountField
        // On its own it keeps no cash, unless some was moved into it.
        account={solo && cash === 0 && paidTo !== account.id ? null : account}
        currency={holding.currency}
        type="sell"
        value={paidTo}
        onChange={setPaidTo}
        // One already recorded has its purchase as a line of its own.
        reinvestsIn={entry ? undefined : account.currency}
      />
      {reinvests && !byValue ? (
        <Input
          ref={form.field('units')}
          label={I18n.t(`investments.unit.${holding.unit}`)}
          required
          error={form.errorFor(errors.units)}
          variant="numeric"
          value={units}
          onChangeText={setUnits}
          placeholder="0"
        />
      ) : null}
      {paidTo !== null ? (
        <IncomeCategoryField
          value={categoryId}
          error={form.errorFor(errors.category)}
          onChange={setCategoryId}
        />
      ) : null}
    </EntryFormLayout>
  );
}
