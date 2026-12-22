import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Input, Text, useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
import { DayField, MoneyAccountField } from '~/features/investments/components/InvestmentFields';
import { PriceInput } from '~/features/investments/components/PriceInput';
import { RepeatField } from '~/features/investments/components/RepeatField';
import { useDeleteEntry } from '~/features/investments/hooks/useDeleteEntry';
import { useHoldingEntry } from '~/features/investments/hooks/useHoldingEntry';
import type {
  HoldingView,
  InvestmentAccountView,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import { contributionAfter, countRepeating } from '~/features/investments/lib/contributions';
import { canDeleteEntry } from '~/features/investments/lib/interestLines';
import {
  decimalInputValue,
  formatQuantity,
  parseDecimal,
} from '~/features/investments/lib/investmentFormat';
import {
  breaksHistory,
  isFreeUnits,
  positionBefore,
  roundingSlack,
  tradeTotal,
  unitsToTake,
} from '~/features/investments/lib/investmentMath';
import { payoutOf } from '~/features/investments/lib/payouts';
import { figureInHolding } from '~/features/investments/lib/priceCurrency';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry } from '~/types';
import { currencySymbolForCode, resolveRate } from '~/utils/currency';
import { dayKeyFromDateLocal, formatAmount } from '~/utils/formatters';
import { newId } from '~/utils/id';
import { type RecurrenceFrequency, storedRecurrenceOf } from '~/utils/recurringRules';

interface InvestmentEntryScreenProps {
  holdingId: string;
  type: 'buy' | 'sell' | 'price';
  entryId?: string;
  /** Units got for nothing: a bonus share, an airdrop, a staking reward. Asks only how many. */
  free?: boolean;
  onClose: () => void;
}

/** Records, or corrects, one line of a holding's history: a buy, a sale or a price. */
export function InvestmentEntryScreen({
  holdingId,
  type,
  entryId,
  free,
  onClose,
}: InvestmentEntryScreenProps) {
  const found = useHoldingEntry(holdingId, entryId, onClose);
  return found ? <EntryForm {...found} type={type} free={free} onClose={onClose} /> : null;
}

/** The account that paid or was paid, read back off the transfer; null when the money is not tracked. */
function useMoneyAccountOf(entry: InvestmentEntry | null, accountId: string): string | null {
  const { getTransactionsByAccount } = useApp();
  return useMemo(() => {
    if (!entry || entry.cashAmount === null) return null;
    const transfer = entry.transactionId
      ? getTransactionsByAccount(accountId).find((tx) => tx.id === entry.transactionId)
      : null;
    if (!transfer) return accountId;
    return transfer.fromAccountId === accountId ? transfer.toAccountId : transfer.fromAccountId;
  }, [accountId, entry, getTransactionsByAccount]);
}

function EntryForm({
  view,
  item,
  entry,
  type,
  free = false,
  onClose,
}: Pick<InvestmentEntryScreenProps, 'type' | 'free' | 'onClose'> & {
  view: InvestmentAccountView;
  item: HoldingView;
  entry: InvestmentEntry | null;
}) {
  const {
    settings,
    rateTable,
    recurringRules,
    investmentHoldings,
    saveInvestmentTrade,
    saveInvestmentContribution,
    setInvestmentPrices,
    correctInvestmentPrice,
  } = useApp();
  const { checkLimit } = useProGate();
  const { money } = useInvestmentMoney();
  const form = useFormValidation();
  const confirmDelete = useDeleteEntry();
  const { account, cash, solo } = view;
  const { holding, entries } = item;
  const byValue = holding.unit === 'value';
  const isFree = free || (entry !== null && isFreeUnits(entry));

  const savedMoneyAccount = useMoneyAccountOf(entry, account.id);
  const [date, setDate] = useState(entry?.date ?? dayKeyFromDateLocal(new Date()));
  // Something tracked by its worth is typed as money: what went in or out, or
  // what it all came to.
  const [amount, setAmount] = useState(
    byValue && entry
      ? decimalInputValue(entry.type === 'price' ? entry.price : entry.quantity)
      : '',
  );
  const [quantity, setQuantity] = useState(
    entry?.quantity ? decimalInputValue(entry.quantity) : '',
  );
  const [price, setPrice] = useState(entry ? decimalInputValue(entry.price) : '');
  // What the figures are being typed in; they are saved in the holding's own.
  const [currency, setCurrency] = useState(holding.currency);
  const [fee, setFee] = useState(entry?.fee ? decimalInputValue(entry.fee) : '');
  const [moneyAccountId, setMoneyAccountId] = useState<string | null>(
    // A new trade uses the cash sitting in the account, when there is some.
    isFree
      ? null
      : entry
        ? savedMoneyAccount
        : (cash > 0 || (type === 'sell' && !solo)) &&
            resolveRate(holding.currency, account.currency, rateTable) !== null
          ? account.id
          : null,
  );

  // Money can go on being added by itself; one that is already is changed on its own page.
  const canRepeat = byValue && type === 'buy' && !isFree && entry === null && !holding.contribution;
  const [repeat, setRepeat] = useState<RecurrenceFrequency | null>(null);

  // The holding as it stood that day without this line, which is what the line
  // is applied to.
  const before = positionBefore(holding, entries, date, entry);
  const inHolding = (typed: number | null) =>
    typed === null ? null : figureInHolding(typed, currency, holding, rateTable);
  const typedAmount = parseDecimal(amount);
  // Tracked by its worth, units are money, so they are counted in the holding's.
  const typedQuantity = byValue ? inHolding(typedAmount) : parseDecimal(quantity);
  const typedPrice = isFree
    ? 0
    : !byValue
      ? parseDecimal(price)
      : type === 'price'
        ? typedAmount
        : 1;
  const priceInHolding = inHolding(typedPrice);
  const typedFee = fee.trim() ? parseDecimal(fee) : 0;

  const required = (value: number | null, text: string) =>
    value === null
      ? I18n.t(text.trim() ? 'form_errors.amount_invalid' : 'form_errors.amount_required')
      : value <= 0 && I18n.t('form_errors.amount_positive');
  // What was sold or moved after this line still has to be there.
  // Interest goes with it, so saving checks one that earns.
  const breaksLater =
    !item.earning &&
    typedQuantity !== null &&
    priceInHolding !== null &&
    breaksHistory(holding, entries, [
      ...entries.filter(({ id }) => id !== entry?.id),
      {
        type,
        date,
        quantity: type === 'price' ? 0 : typedQuantity,
        price: byValue && type !== 'price' ? 1 : priceInHolding,
        fee: 0,
        cashAmount: null,
        // Where the line will stand: a price moved to another day goes last.
        createdAt:
          entry && (type !== 'price' || entry.date === date)
            ? entry.createdAt
            : new Date().toISOString(),
      },
    ]);
  const most = Math.min(before.quantity, entry ? before.quantity : item.position.quantity);
  const oversold =
    type === 'sell' &&
    typedQuantity !== null &&
    typedQuantity > 0 &&
    (typedQuantity > before.quantity + roundingSlack(holding, before.quantity) || breaksLater) &&
    I18n.t('investments.only_have', {
      quantity: byValue
        ? formatAmount(most, settings, { currencyCode: holding.currency })
        : formatQuantity(most, holding),
    });
  const usedSince = breaksLater && I18n.t('investments.move_used');
  const errors = byValue
    ? {
        amount:
          required(typedQuantity, amount) ||
          oversold ||
          (type === 'price' && before.quantity <= 0 && I18n.t('investments.nothing_held')) ||
          usedSince,
      }
    : {
        quantity: type !== 'price' && (required(typedQuantity, quantity) || oversold || usedSince),
        // A share can become worthless, so a price of nothing is a price.
        price:
          priceInHolding === null
            ? required(null, price)
            : priceInHolding < 0 && I18n.t('form_errors.amount_invalid'),
        fee: (typedFee === null || typedFee < 0) && I18n.t('form_errors.amount_invalid'),
      };

  const handleSave = () => {
    if (!form.validate(errors) || typedPrice === null || priceInHolding === null) return;
    if (type === 'price') {
      if (entry) correctInvestmentPrice(entry.id, priceInHolding, date);
      else setInvestmentPrices([{ holdingId: holding.id, price: priceInHolding, date }]);
    } else {
      // An amount is passed on as it was typed, so that is what the bank pays.
      const units = byValue ? typedAmount : typedQuantity;
      if (units === null) return;
      // Counted with the recurring entries it is one of.
      const repeating = countRepeating(recurringRules, investmentHoldings);
      if (repeat && !checkLimit('recurring', repeating)) return;
      saveInvestmentTrade(
        holding.id,
        {
          type,
          date,
          quantity: type === 'sell' && !byValue ? unitsToTake(before.quantity, units) : units,
          price: typedPrice,
          fee: typedFee ?? 0,
          currency,
          moneyAccountId,
        },
        entry?.id,
      );
      const contribution =
        repeat && typedQuantity !== null
          ? contributionAfter(date, storedRecurrenceOf(repeat, 1), {
              id: newId(),
              amount: typedQuantity,
              moneyAccountId,
            })
          : null;
      if (contribution) saveInvestmentContribution(holding.id, contribution);
    }
    void triggerHaptic('success');
    onClose();
  };

  const title = isFree
    ? payoutOf(holding) === 'rewards'
      ? 'investments.payout.rewards'
      : 'investments.free_units'
    : type === 'price'
      ? byValue
        ? 'investments.update_value'
        : 'investments.update_price'
      : type === 'buy'
        ? byValue
          ? 'investments.add_money'
          : 'investments.buy'
        : byValue
          ? 'investments.take_out'
          : 'investments.sell';
  const priceField = {
    currency,
    onCurrencyChange: setCurrency,
    holdingCurrency: holding.currency,
  };
  const isToday = date === dayKeyFromDateLocal(new Date());
  const total =
    type !== 'price' && !isFree && !byValue && typedQuantity !== null && typedPrice !== null
      ? tradeTotal({ type, quantity: typedQuantity, price: typedPrice, fee: typedFee ?? 0 })
      : null;
  // The only entry is what makes the holding exist; deleting it is deleting that.
  const canDelete = entry !== null && canDeleteEntry(entries, entry);

  return (
    <EntryFormLayout
      title={String(I18n.t(title))}
      holdingName={holding.name}
      form={form}
      onClose={onClose}
      onSave={handleSave}
      onDelete={entry && canDelete ? () => confirmDelete(entry) : undefined}
    >
      {byValue ? (
        <PriceInput
          {...priceField}
          ref={form.field('amount')}
          label={I18n.t(
            type !== 'price'
              ? 'investments.amount'
              : isToday
                ? 'investments.worth_now'
                : 'investments.worth_then',
          )}
          required
          error={form.errorFor(errors.amount)}
          value={amount}
          onChangeText={setAmount}
          known={type === 'price' ? before.value : 0}
          autoFocus={!entry}
        />
      ) : (
        <>
          {type !== 'price' ? (
            <Input
              ref={form.field('quantity')}
              label={I18n.t(`investments.unit.${holding.unit}`)}
              required
              error={form.errorFor(errors.quantity)}
              variant="numeric"
              value={quantity}
              onChangeText={setQuantity}
              placeholder="0"
              autoFocus={!entry}
            />
          ) : null}
          {isFree ? null : (
            <PriceInput
              {...priceField}
              ref={form.field('price')}
              label={I18n.t(
                type !== 'price'
                  ? 'investments.price_each'
                  : isToday
                    ? 'investments.price_now'
                    : 'investments.price_then',
              )}
              required
              error={form.errorFor(errors.price)}
              value={price}
              onChangeText={setPrice}
              known={before.price}
              autoFocus={!entry && type === 'price'}
            />
          )}
          {type !== 'price' && !isFree ? (
            <Input
              ref={form.field('fee')}
              label={I18n.t('investments.fee')}
              error={form.errorFor(errors.fee)}
              variant="currency"
              currencySymbol={currencySymbolForCode(currency)}
              value={fee}
              onChangeText={setFee}
              placeholder="0.00"
            />
          ) : null}
        </>
      )}
      <DayField value={date} onChange={setDate} />
      {canRepeat ? <RepeatField value={repeat} onChange={setRepeat} canStop /> : null}
      {type !== 'price' && !isFree ? (
        <MoneyAccountField
          // On its own it keeps no cash, unless some was moved into it.
          account={solo && cash === 0 && moneyAccountId !== account.id ? null : account}
          currency={holding.currency}
          type={type}
          value={moneyAccountId}
          onChange={setMoneyAccountId}
        />
      ) : null}
      {total !== null ? (
        <View className="mt-1 flex-row items-center justify-between px-1">
          <Text variant="label" tone="muted">
            {I18n.t('investments.total')}
          </Text>
          <Text variant="monoLg">{money(total, currency)}</Text>
        </View>
      ) : null}
    </EntryFormLayout>
  );
}
