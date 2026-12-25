import { RefreshCw } from 'lucide-react-native';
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
import { DayField } from '~/features/investments/components/InvestmentFields';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import {
  KEYBOARD_FOOTER_OFFSET,
  KeyboardFooter,
} from '~/features/investments/components/KeyboardFooter';
import { PriceInput } from '~/features/investments/components/PriceInput';
import { useInvestmentAccounts } from '~/features/investments/hooks/useInvestmentAccounts';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import {
  formatPastDay,
  formatUnitPrice,
  typedPrice,
} from '~/features/investments/lib/investmentFormat';
import {
  holdingPosition,
  worthAtPrice,
  worthsTooLow,
} from '~/features/investments/lib/investmentMath';
import { figureInHolding } from '~/features/investments/lib/priceCurrency';
import { saveOrExplain } from '~/features/investments/lib/saveOrExplain';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { isAccountArchived } from '~/utils/accountArchive';
import { convert } from '~/utils/currency';
import { dayKeyFromDateLocal, normalizeMoneyAmount } from '~/utils/formatters';

const SCROLL_CONTENT = { paddingHorizontal: 20, paddingBottom: 40 } as const;

/** Every price of one account, or of them all, on one page: for today or a day gone by, so a weekly check is one pass down the list. */
export function UpdatePricesScreen({
  accountId,
  onClose,
}: {
  /** Left out for every investment there is. */
  accountId?: string;
  onClose: () => void;
}) {
  const { settings, isLoading, rateTable, setInvestmentPrices } = useApp();
  const themeColors = useThemeColors();
  const investmentMoney = useInvestmentMoney();
  const accounts = useInvestmentAccounts();
  const view = accountId ? (accounts.get(accountId) ?? null) : null;
  const [typed, setTyped] = useState<Record<string, string>>({});
  // Rows being typed in another currency than their holding is priced in.
  const [currencies, setCurrencies] = useState<Record<string, string>>({});
  const form = useFormValidation();
  const today = dayKeyFromDateLocal(new Date());
  const [date, setDate] = useState(today);
  // As it stood on that day, prices included, so an old day compares with itself.
  const held = useMemo(
    () =>
      (view ? [view] : [...accounts.values()].filter(({ account }) => !isAccountArchived(account)))
        // What stands on its own first; then portfolios, each under its name.
        .sort((a, b) => Number(b.solo) - Number(a.solo))
        .flatMap(({ account, holdings, solo }) =>
          holdings
            .map((item) => ({
              ...item,
              position: holdingPosition(item.holding, item.entries, date),
            }))
            .filter(({ position }) => position.quantity > 0)
            // What the market prices is shown last, and not typed.
            .sort((a, b) => Number(a.live) - Number(b.live))
            .map((item, index) => ({
              ...item,
              heading: !view && !solo && index === 0 ? account.name : null,
            })),
        ),
    [accounts, date, view],
  );
  const automatic = held.filter(({ live }) => live);
  const missing = accountId !== undefined && view === null;
  useDismissWhenMissing(missing && !isLoading, onClose);
  if (missing) return null;

  const totalCurrency = view?.account.currency ?? settings.currencyCode;
  const updates = held.flatMap((item) => {
    // One that got a market price while this was open is not typed any more.
    if (item.live || item.earning) return [];
    const text = typed[item.holding.id]?.trim();
    if (!text) return [];
    const { id, currency } = item.holding;
    const price = typedPrice(item.holding, text, currencies[id] ?? currency);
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
      price === null
        ? I18n.t('form_errors.amount_invalid')
        : worthsTooLow(item.holding, item.entries, [{ date, price }]) &&
          I18n.t('investments.move_used'),
    ]),
  );

  // The total moves as prices are typed, so the check answers itself.
  const inTotal = (amount: number, currency: string) =>
    convert(normalizeMoneyAmount(amount), currency, totalCurrency, rateTable).value;
  let worth = 0;
  let invested = 0;
  let income = 0;
  for (const item of held) {
    const price = updates.find((update) => update.item === item)?.price ?? null;
    worth += inTotal(
      price === null ? item.position.value : worthAtPrice(item.holding, item.position, price),
      item.holding.currency,
    );
    invested += inTotal(item.position.invested, item.holding.currency);
    income += inTotal(item.position.incomeHeld, item.holding.currency);
  }
  const gain = normalizeMoneyAmount(worth - invested + income);
  const money = (amount: number, showSign = false) =>
    investmentMoney.money(amount, totalCurrency, showSign);

  const handleSave = () => {
    if (!form.validate(errors)) return;
    setInvestmentPrices(
      updates.flatMap(({ item, price }) =>
        price === null ? [] : [{ holdingId: item.holding.id, price, date }],
      ),
    );
    void triggerHaptic('success');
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
          <DayField value={date} onChange={setDate} />
          {held
            .filter(({ live, earning }) => !live && !earning)
            .map((item) => {
              const { holding, position } = item;
              const byValue = holding.unit === 'value';
              const error = form.errorFor(errors[holding.id]);
              return (
                <React.Fragment key={holding.id}>
                  {item.heading ? (
                    <Text variant="label" tone="muted" className="-mb-1.5 px-1" numberOfLines={1}>
                      {item.heading}
                    </Text>
                  ) : null}
                  <View className="flex-row items-start gap-2.5">
                    <InvestmentLogo logoId={holding.logoId} kind={holding.kind} size={42} />
                    <View className="min-w-0 flex-1 pt-0.5">
                      <Text variant="bodyStrong" numberOfLines={1}>
                        {holding.name}
                      </Text>
                      <Text variant="caption" tone="muted" numberOfLines={1}>
                        {position.priceDate
                          ? formatPastDay(position.priceDate, settings.locale)
                          : null}
                        {byValue ? '' : ` · ${formatUnitPrice(position.price, holding.currency)}`}
                      </Text>
                    </View>
                    <View className="w-[156px]">
                      <PriceInput
                        ref={form.field(holding.id)}
                        currency={currencies[holding.id] ?? holding.currency}
                        onCurrencyChange={(currency) =>
                          setCurrencies((current) => ({ ...current, [holding.id]: currency }))
                        }
                        holdingCurrency={holding.currency}
                        value={typed[holding.id] ?? ''}
                        typed={typedPrice(
                          holding,
                          typed[holding.id] ?? '',
                          currencies[holding.id] ?? holding.currency,
                        )}
                        onChangeText={(text) =>
                          setTyped((current) => ({ ...current, [holding.id]: text }))
                        }
                        known={byValue ? position.value : position.price}
                        invalid={!!error}
                        accessibilityLabel={`${holding.name}, ${I18n.t(
                          byValue ? 'investments.worth_then' : 'investments.price_then',
                        )}`}
                      />
                    </View>
                  </View>
                  {error ? (
                    <Text variant="caption" className="-mt-2 text-right text-destructive">
                      {error}
                    </Text>
                  ) : null}
                </React.Fragment>
              );
            })}
          {automatic.length > 0 ? (
            <View>
              <Text variant="label" tone="muted" className="mb-2 px-1">
                {I18n.t('investments.market_prices')}
              </Text>
              <View className="rounded-[20px] border border-border/40 bg-card">
                {automatic.map(({ holding, position }, index) => (
                  <View
                    key={holding.id}
                    className={`flex-row items-center gap-3 px-3.5 py-3 ${index > 0 ? 'border-t border-border/30' : ''}`}
                  >
                    <InvestmentLogo logoId={holding.logoId} kind={holding.kind} size={32} />
                    <Text variant="body" className="min-w-0 flex-1" numberOfLines={1}>
                      {holding.name}
                    </Text>
                    <Text variant="mono" tone="muted">
                      {formatUnitPrice(position.price, holding.currency)}
                    </Text>
                    <RefreshCw size={12} strokeWidth={2.5} color={themeColors.textMuted} />
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </FormScrollView>
      <KeyboardFooter>
        <SettingsActionBar
          onCancel={onClose}
          onSave={() => saveOrExplain(handleSave)}
          saveDisabled={updates.length === 0}
        />
      </KeyboardFooter>
    </SafeAreaView>
  );
}
