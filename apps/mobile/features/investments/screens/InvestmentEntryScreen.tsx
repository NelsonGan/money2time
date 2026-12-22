import { Trash2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FormScrollView,
  Input,
  SettingsActionBar,
  SettingsHeader,
  Text,
  useFormValidation,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import {
  MoneyAccountField,
  PastDateField,
} from '~/features/investments/components/InvestmentFields';
import {
  KEYBOARD_FOOTER_OFFSET,
  KeyboardFooter,
} from '~/features/investments/components/KeyboardFooter';
import { PriceInput } from '~/features/investments/components/PriceInput';
import {
  type HoldingView,
  type InvestmentAccountView,
  useHolding,
} from '~/features/investments/hooks/useInvestmentAccounts';
import {
  decimalInputValue,
  formatQuantity,
  parseDecimal,
} from '~/features/investments/lib/investmentFormat';
import { positionBefore, tradeTotal } from '~/features/investments/lib/investmentMath';
import { priceInCurrency } from '~/features/investments/lib/priceCurrency';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry, InvestmentEntryType } from '~/types';
import { currencySymbolForCode } from '~/utils/currency';
import { dayKeyFromDateLocal, formatAmount } from '~/utils/formatters';

const SCROLL_CONTENT = { padding: 20, paddingBottom: 40 } as const;
/** A sale of everything typed back from a rounded figure is still everything. */
const SELL_TOLERANCE = 1e-6;

interface InvestmentEntryScreenProps {
  holdingId: string;
  type: InvestmentEntryType;
  entryId?: string;
  onClose: () => void;
}

/** Records, or corrects, one line of a holding's history: a buy, a sale or a price. */
export function InvestmentEntryScreen(props: InvestmentEntryScreenProps) {
  const { isLoading } = useApp();
  const found = useHolding(props.holdingId);
  const missing =
    !found ||
    (props.entryId !== undefined && !found.item.entries.some(({ id }) => id === props.entryId));
  useDismissWhenMissing(missing && !isLoading, props.onClose);
  return missing ? null : <EntryForm {...props} view={found.view} item={found.item} />;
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
  holdingId,
  type,
  entryId,
  onClose,
  view,
  item,
}: InvestmentEntryScreenProps & { view: InvestmentAccountView; item: HoldingView }) {
  const {
    settings,
    currentMonthWage,
    rateTable,
    saveInvestmentTrade,
    deleteInvestmentEntry,
    setInvestmentPrices,
    correctInvestmentPrice,
  } = useApp();
  const themeColors = useThemeColors();
  const form = useFormValidation();
  const { account, cash, solo } = view;
  const { holding, entries } = item;
  const entry = entries.find(({ id }) => id === entryId) ?? null;
  const byValue = holding.unit === 'value';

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
    entry ? savedMoneyAccount : cash > 0 || (type === 'sell' && !solo) ? account.id : null,
  );

  // The holding as it stood that day without this line, which is what the line
  // is applied to.
  const before = positionBefore(holding, entries, date, entry);
  const inHolding = (typed: number | null) =>
    typed === null ? null : priceInCurrency(typed, currency, holding.currency, rateTable);
  const typedAmount = parseDecimal(amount);
  // Tracked by its worth, units are money, so they are counted in the holding's.
  const typedQuantity = byValue ? inHolding(typedAmount) : parseDecimal(quantity);
  const typedPrice = !byValue ? parseDecimal(price) : type === 'price' ? typedAmount : 1;
  const priceInHolding = inHolding(typedPrice);
  const typedFee = fee.trim() ? parseDecimal(fee) : 0;

  const required = (value: number | null, text: string) =>
    value === null
      ? I18n.t(text.trim() ? 'form_errors.amount_invalid' : 'form_errors.amount_required')
      : value <= 0 && I18n.t('form_errors.amount_positive');
  const oversold =
    type === 'sell' &&
    typedQuantity !== null &&
    typedQuantity > before.quantity * (1 + SELL_TOLERANCE) &&
    I18n.t('investments.only_have', {
      quantity: byValue
        ? formatAmount(before.value, settings, { currencyCode: holding.currency })
        : formatQuantity(before.quantity, holding),
    });
  const errors = byValue
    ? {
        amount:
          required(typedQuantity, amount) ||
          oversold ||
          (type === 'price' && before.quantity <= 0 && I18n.t('investments.nothing_held')),
      }
    : {
        quantity: type !== 'price' && (required(typedQuantity, quantity) || oversold),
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
      else setInvestmentPrices([{ holdingId, price: priceInHolding, date }]);
    } else {
      // An amount is passed on as it was typed, so that is what the bank pays.
      const units = byValue ? typedAmount : typedQuantity;
      if (units === null) return;
      const held = byValue ? units : before.quantity;
      saveInvestmentTrade(
        holdingId,
        {
          type,
          date,
          quantity: type === 'sell' ? Math.min(units, held) : units,
          price: typedPrice,
          fee: typedFee ?? 0,
          currency,
          moneyAccountId,
        },
        entry?.id,
      );
    }
    void triggerHaptic('success');
    onClose();
  };

  const handleDelete = () => {
    if (!entry) return;
    Alert.alert(
      I18n.t('investments.delete_entry_title'),
      entry.transactionId ? I18n.t('investments.delete_entry_transfer') : undefined,
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('common.delete'),
          style: 'destructive',
          onPress: () => {
            void triggerHaptic('warning');
            // Gone, it closes the screen itself (useDismissWhenMissing).
            deleteInvestmentEntry(entry.id);
          },
        },
      ],
    );
  };

  const title =
    type === 'price'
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
    type !== 'price' && !byValue && typedQuantity !== null && typedPrice !== null
      ? tradeTotal({ type, quantity: typedQuantity, price: typedPrice, fee: typedFee ?? 0 })
      : null;
  // The only entry is what makes the holding exist; deleting it is deleting that.
  const canDelete = entry !== null && entries.length > 1;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onClose}
        title={I18n.t(title)}
        subtitle={
          <Text variant="caption" tone="muted" className="text-center" numberOfLines={1}>
            {holding.name}
          </Text>
        }
        rightAccessory={
          canDelete ? (
            <Pressable
              onPress={handleDelete}
              hitSlop={8}
              className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card"
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.delete')}
            >
              <Trash2 size={18} color={themeColors.coral} />
            </Pressable>
          ) : undefined
        }
      />
      <FormScrollView
        form={form}
        bottomOffset={KEYBOARD_FOOTER_OFFSET}
        contentContainerStyle={SCROLL_CONTENT}
      >
        <View className="gap-4">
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
              {type !== 'price' ? (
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
          <PastDateField value={date} onChange={setDate} />
          {type !== 'price' ? (
            <MoneyAccountField
              // On its own it keeps no cash, unless some was moved into it.
              account={solo && cash === 0 && moneyAccountId !== account.id ? null : account}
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
              <Text variant="monoLg">
                {formatAmount(total, settings, {
                  currencyCode: currency,
                  trueHourlyRate: currentMonthWage?.trueHourlyRate ?? 0,
                })}
              </Text>
            </View>
          ) : null}
        </View>
      </FormScrollView>
      <KeyboardFooter>
        <SettingsActionBar onCancel={onClose} onSave={handleSave} />
      </KeyboardFooter>
    </SafeAreaView>
  );
}
