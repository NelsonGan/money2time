import React, { useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { Input, useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
import {
  DayField,
  IncomeCategoryField,
  KEPT_IN,
  MoneyAccountField,
  REINVESTED,
} from '~/features/investments/components/InvestmentFields';
import { PriceInput } from '~/features/investments/components/PriceInput';
import { useDeleteEntry } from '~/features/investments/hooks/useDeleteEntry';
import { useHoldingEntry } from '~/features/investments/hooks/useHoldingEntry';
import type {
  HoldingView,
  InvestmentAccountView,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import { isJoinedPrice } from '~/features/investments/lib/autoPrice';
import { INTEREST_SOURCE } from '~/features/investments/lib/interest';
import { canDeleteEntry, isJoinedInterest } from '~/features/investments/lib/interestLines';
import {
  decimalInputValue,
  typedMoney,
  typedNumber,
} from '~/features/investments/lib/investmentFormat';
import {
  breaksHistory,
  isKeptIn,
  sortInvestmentEntries,
} from '~/features/investments/lib/investmentMath';
import { keepsPayouts, paidOutName } from '~/features/investments/lib/payouts';
import { priceInCurrency } from '~/features/investments/lib/priceCurrency';
import { saveOrExplain } from '~/features/investments/lib/saveOrExplain';
import { matchCategoryByKeywords } from '~/features/transactions/utils/categoryKeywords';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry } from '~/types';
import { resolveRate } from '~/utils/currency';
import { dayKeyFromDateLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { nowIso } from '~/utils/id';

interface InvestmentPayoutScreenProps {
  holdingId: string;
  entryId?: string;
  /** Interest worked out for a day it was due, to put right: what is saved stands in for it. */
  due?: { date: string; amount: number };
  onClose: () => void;
}

/** Records, or corrects, money a holding paid out: a dividend, interest or rent. */
export function InvestmentPayoutScreen({
  holdingId,
  entryId,
  due,
  onClose,
}: InvestmentPayoutScreenProps) {
  const found = useHoldingEntry(holdingId, entryId, onClose);
  return found ? <PayoutForm {...found} due={due} onClose={onClose} /> : null;
}

function PayoutForm({
  view,
  item,
  entry,
  due,
  onClose,
}: Pick<InvestmentPayoutScreenProps, 'due'> & {
  view: InvestmentAccountView;
  item: HoldingView;
  entry: InvestmentEntry | null;
  onClose: () => void;
}) {
  const { categories, rateTable, getTransactionsByAccount, accounts, saveInvestmentPayout } =
    useApp();
  const { money } = useInvestmentMoney();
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
        .find((line) => line.type === 'dividend' && !isJoinedInterest(line));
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

  const standsIn = due !== undefined || entry?.source === INTEREST_SOURCE;
  // One whose money already bought more has that as a line of its own.
  const boughtMore =
    entry !== null &&
    entries.some(
      ({ type, createdAt, cashAmount }) =>
        type === 'buy' && createdAt === entry.createdAt && cashAmount !== null,
    );
  const canKeep = (keepsPayouts(holding) && !boughtMore) || (entry !== null && isKeptIn(entry));
  const [amount, setAmount] = useState(
    entry ? decimalInputValue(entry.price) : due ? decimalInputValue(due.amount) : '',
  );
  const [currency, setCurrency] = useState(holding.currency);
  const [date, setDate] = useState(entry?.date ?? due?.date ?? dayKeyFromDateLocal(new Date()));
  const [paidTo, setPaidTo] = useState<string | null>(
    // Where the last one went, or kept in: only that shows in what it is worth.
    canKeep &&
      !(due && holding.interest?.paidOut) &&
      (entry ? isKeptIn(entry) : !income || (solo && income.accountId === account.id))
      ? KEPT_IN
      : income?.accountId && (entry || income.accountId !== account.id || !solo)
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
  const keptIn = paidTo === KEPT_IN;
  const typedAmount = typedMoney(amount, currency, entry?.price ?? due?.amount);
  const typedUnits = typedNumber(units);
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
  // What was taken out after this line may be what it left there.
  const breaksLater = (recordedAt?: string) =>
    entry !== null &&
    !item.earning &&
    inHolding !== null &&
    breaksHistory(holding, entries, [
      ...entries.filter(({ id }) => id !== entry.id),
      {
        ...entry,
        date,
        quantity: keptIn ? inHolding : 0,
        price: inHolding,
        transactionId: null,
        createdAt: recordedAt ?? entry.createdAt,
      },
    ]);
  // A worth typed for that day may have it already, which only the user knows.
  const typed = sortInvestmentEntries(entries)
    .filter((line) => line.type === 'price' && line.date === date && !isJoinedPrice(line))
    .at(-1);
  const wasKeptThen = entry !== null && isKeptIn(entry) && entry.date === date;
  const asks = keptIn && typed !== undefined && !wasKeptThen;
  const usedSince = !asks && breaksLater() && I18n.t('investments.move_used');
  const errors = {
    amount: positive(inHolding, amount) || usedSince,
    units: reinvests && positive(typedUnits, units),
    // An income entry needs one to be edited anywhere else.
    category:
      paidTo !== null &&
      !keptIn &&
      !incomeCategories.some(({ id }) => id === categoryId) &&
      I18n.t('transactions.editor.choose_category'),
  };

  const save = (recordedAt?: string) => {
    if (typedAmount === null) return;
    if (recordedAt && breaksLater(recordedAt)) throw new Error(I18n.t('investments.move_used'));
    saveInvestmentPayout(
      holding.id,
      {
        date,
        amount: typedAmount,
        currency,
        moneyAccountId: reinvests || keptIn ? null : paidTo,
        categoryId,
        keptIn,
        recordedAt,
        standsIn,
        reinvestedUnits: reinvests ? typedUnits : null,
      },
      entry?.id,
    );
    void triggerHaptic('success');
    onClose();
  };

  const handleSave = () => {
    if (!form.validate(errors)) return;
    if (!asks) {
      save();
      return;
    }
    Alert.alert(
      I18n.t('investments.in_value_title', { amount: money(typed.price, holding.currency) }),
      undefined,
      [
        // Recorded with the worth, it comes before it.
        {
          text: I18n.t('investments.in_value'),
          onPress: () => saveOrExplain(() => save(typed.createdAt)),
        },
        {
          text: I18n.t('investments.not_in_value'),
          // The last thing that day, so it comes on top of it.
          onPress: () => saveOrExplain(() => save(nowIso())),
        },
      ],
      { cancelable: true },
    );
  };

  return (
    <EntryFormLayout
      title={name}
      holdingName={holding.name}
      form={form}
      onClose={onClose}
      onSave={handleSave}
      onDelete={entry && canDeleteEntry(entries, entry) ? () => confirmDelete(entry) : undefined}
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
        typed={typedAmount}
        onChangeText={setAmount}
        known={0}
        autoFocus={!entry && !due}
      />
      {/* On another day it would come on top of the interest it stands in for. */}
      <DayField value={date} onChange={setDate} disabled={standsIn} />
      <MoneyAccountField
        // On its own it keeps no cash, unless some was moved into it.
        account={solo && cash === 0 && paidTo !== account.id ? null : account}
        currency={holding.currency}
        type="sell"
        value={paidTo}
        onChange={setPaidTo}
        // One already recorded has its purchase as a line of its own.
        // Something with no units has it kept in instead.
        reinvestsIn={entry || byValue ? undefined : account.currency}
        keptIn={canKeep ? holding : undefined}
      />
      {reinvests ? (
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
      {paidTo !== null && !keptIn ? (
        <IncomeCategoryField
          value={categoryId}
          error={form.errorFor(errors.category)}
          onChange={setCategoryId}
        />
      ) : null}
    </EntryFormLayout>
  );
}
