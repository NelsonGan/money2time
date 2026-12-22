import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FormScrollView,
  SettingsActionBar,
  SettingsHeader,
  Text,
  useFormValidation,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { GainPill } from '~/features/investments/components/GainPill';
import { PastDateField } from '~/features/investments/components/InvestmentFields';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import {
  KEYBOARD_FOOTER_OFFSET,
  KeyboardFooter,
} from '~/features/investments/components/KeyboardFooter';
import { PriceInput } from '~/features/investments/components/PriceInput';
import { useInvestmentAccounts } from '~/features/investments/hooks/useInvestmentAccounts';
import { formatUnitPrice, typedPrice } from '~/features/investments/lib/investmentFormat';
import { holdingPosition, worthAtPrice } from '~/features/investments/lib/investmentMath';
import { figureInHolding } from '~/features/investments/lib/priceCurrency';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { I18n } from '~/lib/i18n';
import { convert } from '~/utils/currency';
import {
  dayKeyFromDateLocal,
  formatAmount,
  formatRelativeDate,
  normalizeMoneyAmount,
} from '~/utils/formatters';

const SCROLL_CONTENT = { paddingHorizontal: 20, paddingBottom: 40 } as const;

/** Every price in an account on one page, for today or a day gone by, so a weekly check is one pass down the list. */
export function UpdatePricesScreen({
  accountId,
  onClose,
}: {
  accountId: string;
  onClose: () => void;
}) {
  const { settings, currentMonthWage, isLoading, rateTable, setInvestmentPrices } = useApp();
  const view = useInvestmentAccounts().get(accountId) ?? null;
  const [typed, setTyped] = useState<Record<string, string>>({});
  // Rows being typed in another currency than their holding is priced in.
  const [currencies, setCurrencies] = useState<Record<string, string>>({});
  const form = useFormValidation();
  const today = dayKeyFromDateLocal(new Date());
  const [date, setDate] = useState(today);
  // As it stood on that day, prices included, so an old day compares with itself.
  const held = useMemo(
    () =>
      (view?.holdings ?? [])
        .map((item) => ({ ...item, position: holdingPosition(item.holding, item.entries, date) }))
        .filter(({ position }) => position.quantity > 0),
    [date, view],
  );
  useDismissWhenMissing(view === null && !isLoading, onClose);
  if (!view) return null;

  const { account } = view;
  const updates = held.flatMap((item) => {
    const text = typed[item.holding.id]?.trim();
    if (!text) return [];
    const { id, currency } = item.holding;
    const price = typedPrice(item.holding, text);
    return [
      {
        item,
        price:
          price === null
            ? null
            : figureInHolding(price, currencies[id] ?? currency, item.holding, rateTable),
      },
    ];
  });
  const errors = Object.fromEntries(
    updates.map(({ item, price }) => [
      item.holding.id,
      price === null && I18n.t('form_errors.amount_invalid'),
    ]),
  );

  // The total moves as prices are typed, so the check answers itself.
  const inAccount = (amount: number, currency: string) =>
    convert(normalizeMoneyAmount(amount), currency, account.currency, rateTable).value;
  let worth = 0;
  let invested = 0;
  let income = 0;
  for (const item of held) {
    const price = updates.find((update) => update.item === item)?.price ?? null;
    worth += inAccount(
      price === null ? item.position.value : worthAtPrice(item.holding, item.position, price),
      item.holding.currency,
    );
    invested += inAccount(item.position.invested, item.holding.currency);
    income += inAccount(item.position.incomeHeld, item.holding.currency);
  }
  const gain = normalizeMoneyAmount(worth - invested + income);
  const money = (amount: number, showSign = false) =>
    formatAmount(amount, settings, {
      showSign,
      currencyCode: account.currency,
      trueHourlyRate: currentMonthWage?.trueHourlyRate ?? 0,
    });

  const handleSave = () => {
    if (!form.validate(errors)) return;
    setInvestmentPrices(
      updates.flatMap(({ item, price }) =>
        price === null ? [] : [{ holdingId: item.holding.id, price, date }],
      ),
    );
    onClose();
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onClose}
        title={I18n.t('investments.update_prices')}
      />
      <View className="mx-5 mb-4 flex-row items-center justify-between gap-3 rounded-[20px] border border-border/40 bg-card px-4 py-3.5">
        <View className="min-w-0 flex-1">
          <Text variant="label" tone="muted">
            {I18n.t('investments.holdings')}
          </Text>
          <Text variant="monoLg" className="mt-1" adjustsFontSizeToFit numberOfLines={1}>
            {money(worth)}
          </Text>
        </View>
        <GainPill amount={money(gain, true)} ratio={invested > 0 ? gain / invested : null} />
      </View>
      <FormScrollView
        form={form}
        bottomOffset={KEYBOARD_FOOTER_OFFSET}
        contentContainerStyle={SCROLL_CONTENT}
      >
        <View className="gap-5">
          <PastDateField value={date} onChange={setDate} />
          {held.map((item) => {
            const { holding, position } = item;
            const byValue = holding.unit === 'value';
            return (
              <View key={holding.id} className="flex-row items-start gap-3">
                <InvestmentLogo logoId={holding.logoId} kind={holding.kind} size={42} />
                <View className="min-w-0 flex-1 pt-0.5">
                  <Text variant="bodyStrong" numberOfLines={1}>
                    {holding.name}
                  </Text>
                  <Text variant="caption" tone="muted" numberOfLines={1}>
                    {position.priceDate
                      ? formatRelativeDate(position.priceDate, settings.locale)
                      : null}
                    {byValue ? '' : ` · ${formatUnitPrice(position.price, holding.currency)}`}
                  </Text>
                </View>
                <View className="w-[152px]">
                  <PriceInput
                    ref={form.field(holding.id)}
                    currency={currencies[holding.id] ?? holding.currency}
                    onCurrencyChange={(currency) =>
                      setCurrencies((current) => ({ ...current, [holding.id]: currency }))
                    }
                    holdingCurrency={holding.currency}
                    value={typed[holding.id] ?? ''}
                    onChangeText={(text) =>
                      setTyped((current) => ({ ...current, [holding.id]: text }))
                    }
                    known={byValue ? position.value : position.price}
                    invalid={!!form.errorFor(errors[holding.id])}
                    accessibilityLabel={`${holding.name}, ${I18n.t(
                      byValue ? 'investments.worth_then' : 'investments.price_then',
                    )}`}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </FormScrollView>
      <KeyboardFooter>
        <SettingsActionBar
          onCancel={onClose}
          onSave={handleSave}
          saveDisabled={updates.length === 0}
        />
      </KeyboardFooter>
    </SafeAreaView>
  );
}
