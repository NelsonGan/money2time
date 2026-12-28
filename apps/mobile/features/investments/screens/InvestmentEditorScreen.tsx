import { ChevronRight, Trash2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CurrencyPickerSheet,
  FormScrollView,
  Input,
  SelectField,
  SettingsActionBar,
  SettingsHeader,
  Text,
  useFormValidation,
} from '~/components/ui';
import { INVESTMENT_ASSETS, INVESTMENT_KIND_UNITS } from '~/constants/investmentAssets';
import { useApp } from '~/context/AppContext';
import { AutoPriceRow } from '~/features/investments/components/AutoPriceRow';
import { InterestFields } from '~/features/investments/components/InterestFields';
import { DayField, MoneyAccountField } from '~/features/investments/components/InvestmentFields';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import {
  KEYBOARD_FOOTER_OFFSET,
  KeyboardFooter,
} from '~/features/investments/components/KeyboardFooter';
import { useHoldingGate } from '~/features/investments/hooks/useHoldingGate';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import { useMarketSnapshot } from '~/features/investments/hooks/useMarketPrices';
import {
  assetAfterEdit,
  assetToFollow,
  followsMarket,
  marketPriceFor,
} from '~/features/investments/lib/autoPrice';
import {
  draftTerms,
  interestErrors,
  newInterest,
  worthAtMaturity,
} from '~/features/investments/lib/interestForm';
import { formatPriceTime, formatUnitPrice } from '~/features/investments/lib/investmentFormat';
import { priceCurrencies } from '~/features/investments/lib/priceCurrency';
import { saveOrExplain } from '~/features/investments/lib/saveOrExplain';
import type { AccountLogoPickerSession } from '~/features/settings/lib/accountLogoPickerBridge';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { useNewAccountGate } from '~/hooks/useNewAccountGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import {
  type Account,
  INVESTMENT_KINDS,
  type InvestmentHolding,
  type InvestmentKind,
  type InvestmentUnit,
} from '~/types';
import { cn } from '~/utils';
import { currencySymbolForCode, resolveRate } from '~/utils/currency';
import { dayKeyFromDateLocal, formatShortDate, normalizeMoneyAmount } from '~/utils/formatters';
import {
  numberInputText,
  parseTypedAmount,
  parseTypedDecimal,
  parseTypedPercent,
} from '~/utils/typedAmount';

/** Shares, coins and units differ in name only; a gram, an ounce or a whole worth do not. */
const isCount = (unit: InvestmentUnit) => unit === 'share' || unit === 'coin' || unit === 'unit';

const SCROLL_CONTENT = { padding: 20, paddingBottom: 40 } as const;

interface InvestmentEditorScreenProps {
  /** Adding: the account it goes in, and what was picked or typed. */
  accountId?: string;
  /** Adding with no `accountId`: it is an account of its own, in this group. */
  accountGroup?: string | null;
  assetId?: string;
  name?: string;
  /** Editing: the holding whose details change. */
  holdingId?: string;
  onClose: () => void;
  /** Leaves once an investment has been added; `onClose` when left out. */
  onAdded?: (holdingId: string) => void;
  onOpenLogoPicker: (session: AccountLogoPickerSession) => void;
}

export function InvestmentEditorScreen(props: InvestmentEditorScreenProps) {
  const { accounts, investmentHoldings, isLoading } = useApp();
  const holding = investmentHoldings.find((item) => item.id === props.holdingId) ?? null;
  const accountId = holding?.accountId ?? props.accountId;
  const account = accounts.find((item) => item.id === accountId) ?? null;
  const missing =
    (accountId !== undefined && !account) || (props.holdingId !== undefined && !holding);
  useDismissWhenMissing(missing && !isLoading, props.onClose);
  if (missing) return null;
  return <EditorForm {...props} account={account} holding={holding} />;
}

/** Adds a holding with what is owned of it, or edits what it is called and looks like. */
function EditorForm({
  assetId,
  name: typedName,
  accountGroup = null,
  account,
  holding,
  onClose,
  onAdded,
  onOpenLogoPicker,
}: InvestmentEditorScreenProps & { account: Account | null; holding: InvestmentHolding | null }) {
  const {
    accounts,
    settings,
    fxCurrencies,
    rateTable,
    addInvestment,
    updateInvestment,
    deleteInvestment,
  } = useApp();
  const canAddAccount = useNewAccountGate();
  const canAddHolding = useHoldingGate();
  const themeColors = useThemeColors();
  const { money } = useInvestmentMoney();
  const form = useFormValidation();
  const asset = useMemo(() => INVESTMENT_ASSETS.find((item) => item.id === assetId), [assetId]);
  const start = holding ?? asset;

  // An account of its own is kept in the user's currency.
  const accountCurrency = account?.currency ?? settings.currencyCode;

  const [name, setName] = useState(start?.name ?? typedName ?? '');
  const [symbol, setSymbol] = useState(start?.symbol ?? '');
  const [logoId, setLogoId] = useState<string | null>(start?.logoId ?? null);
  const [kind, setKind] = useState<InvestmentKind>(start?.kind ?? 'stock');
  const [unit, setUnit] = useState<InvestmentUnit>(
    holding?.unit ?? INVESTMENT_KIND_UNITS[kind][0]!,
  );
  const [currency, setCurrency] = useState(() => {
    // The market's own currency, unless there is no rate to bring it home with.
    if (holding) return holding.currency;
    const usual = asset?.currency ?? accountCurrency;
    return resolveRate(usual, accountCurrency, rateTable) === null ? accountCurrency : usual;
  });
  const [quantity, setQuantity] = useState('');
  const [cost, setCost] = useState('');
  const [worth, setWorth] = useState('');
  const [autoPrice, setAutoPrice] = useState<boolean | null>(null);
  const [date, setDate] = useState(dayKeyFromDateLocal(new Date()));
  const [moneyAccountId, setMoneyAccountId] = useState<string | null>(null);
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [interest, setInterest] = useState(() =>
    newInterest(asset?.pays ?? 'monthly', currency, asset?.product === 'deposit'),
  );

  const byValue = unit === 'value';
  // Money that earns interest is worth what was put in, and that.
  const isSavings = kind === 'savings';
  const asksInterest = !holding && byValue && (isSavings || kind === 'bond');
  // Picked from the list, its name and kind are known; there is no need to ask.
  const asksWhat = holding !== null || !asset;
  const hasSymbol = kind === 'stock' || kind === 'etf' || kind === 'crypto';
  const units = INVESTMENT_KIND_UNITS[kind];

  // Its price can come from the market: on for one picked from the list, offered
  // for one typed in with a ticker that is on it.
  const ownAssetId = holding ? assetAfterEdit(holding, { kind, symbol }) : (asset?.id ?? null);
  const followable = assetToFollow({ kind, unit, symbol, assetId: ownAssetId });
  const followed = holding ? followsMarket(holding) : asset !== undefined;
  // It can follow an asset only a newer app lists: that is left alone.
  const followsUnlisted = !followed && !followable && holding?.priceSource === 'auto';
  const quote = useMarketSnapshot(!byValue)?.prices[followable?.id ?? ''];
  const marketPrice = quote ? marketPriceFor({ kind, unit, currency }, quote, rateTable) : null;
  const wantsAuto =
    followable !== null && (autoPrice ?? (followed && followable.id === ownAssetId));
  const follows = marketPrice !== null && wantsAuto;

  // Something counted has a price each; anything else is money.
  const read = (text: string) =>
    byValue ? parseTypedAmount(text, currency) : parseTypedDecimal(text);
  const typedQuantity = parseTypedDecimal(quantity);
  const typedWorth = follows ? marketPrice : read(worth);
  // Left out, what it cost is what it is worth: a purchase made today.
  const typedCost = cost.trim() && !isSavings ? read(cost) : typedWorth;
  const amountError = (value: number | null, text: string) =>
    value === null
      ? I18n.t(text.trim() ? 'form_errors.amount_invalid' : 'form_errors.amount_required')
      : value <= 0 && I18n.t('form_errors.amount_positive');
  // Savings can be left as they are; a deposit without its rate would say nothing.
  const fixed = interest.term !== null;
  const badInterest = interestErrors(interest, date, fixed);
  const errors = {
    name: !name.trim() && I18n.t('form_errors.name_required'),
    ...(holding
      ? {}
      : {
          quantity: !byValue && amountError(typedQuantity, quantity),
          worth: !follows && amountError(typedWorth, worth),
          // Free shares cost nothing, so zero is fine for something counted.
          cost:
            !isSavings &&
            cost.trim() &&
            (typedCost === null || typedCost < 0 || (byValue && typedCost === 0)) &&
            I18n.t('form_errors.amount_invalid'),
          ...(asksInterest ? badInterest : {}),
        }),
  };

  const rate = asksInterest ? parseTypedPercent(interest.rate) : null;
  const terms = draftTerms(interest, date);
  const maturity =
    rate !== null &&
    typedCost !== null &&
    typedCost > 0 &&
    !Object.values(badInterest).some(Boolean)
      ? worthAtMaturity(terms, rate, typedCost)
      : null;

  // Its history is in its unit, so it can only become what is counted the same way.
  const kinds = INVESTMENT_KINDS.filter(
    (option) =>
      !holding ||
      INVESTMENT_KIND_UNITS[option].some(
        (other) => other === unit || (isCount(other) && isCount(unit)),
      ),
  );
  const handleKindChange = (next: InvestmentKind) => {
    setKind(next);
    if (!holding && !INVESTMENT_KIND_UNITS[next].includes(unit)) {
      setUnit(INVESTMENT_KIND_UNITS[next][0]!);
    }
  };

  const handleSave = () => {
    if (!form.validate(errors)) return;
    const details = {
      kind,
      name: name.trim(),
      // Gold's code is not asked for, but it stays while the kind does.
      symbol: hasSymbol || kind === start?.kind ? symbol.trim() || null : null,
      logoId,
      // A ticker's asset is a guess until it is followed.
      assetId: wantsAuto ? followable.id : ownAssetId,
      priceSource:
        wantsAuto || (followsUnlisted && ownAssetId !== null)
          ? ('auto' as const)
          : ('manual' as const),
    };
    if (holding) {
      updateInvestment(holding.id, details);
      void triggerHaptic('success');
      onClose();
      return;
    }
    if (typedWorth === null || typedCost === null) return;
    if (!(account ? canAddHolding(account.id) : canAddAccount('investment'))) return;
    // Tracked by its worth, it holds the money put in, then what that came to.
    const trade = byValue
      ? { quantity: typedCost, price: 1 }
      : { quantity: typedQuantity ?? 0, price: typedCost };
    const id = addInvestment(
      {
        ...details,
        unit,
        currency,
        interest: rate === null ? null : terms,
      },
      account ? { accountId: account.id } : { accountId: null, accountGroup },
      { ...trade, type: 'buy', date, fee: 0, currency, moneyAccountId },
      // A purchase made today at today's price already says what it is worth.
      follows ||
        isSavings ||
        // Money that earns is worth what was put in and its interest, unless more was typed.
        (typedWorth === typedCost && (rate !== null || date === dayKeyFromDateLocal(new Date())))
        ? null
        : typedWorth,
      rate,
    );
    void triggerHaptic('success');
    if (onAdded) onAdded(id);
    else onClose();
  };

  const handleDelete = () => {
    if (!holding) return;
    void triggerHaptic('warning');
    Alert.alert(I18n.t('investments.delete_title'), I18n.t('investments.delete_message'), [
      { text: I18n.t('common.cancel'), style: 'cancel' },
      {
        text: I18n.t('common.delete'),
        style: 'destructive',
        onPress: () => {
          void triggerHaptic('warning');
          // Gone, it closes the screen itself (useDismissWhenMissing).
          saveOrExplain(() => deleteInvestment(holding.id));
        },
      },
    ]);
  };

  const currencySymbol = currencySymbolForCode(currency);
  // Adding, it waits for a price to show; one already followed can always be let go.
  const autoRow =
    followable && (marketPrice !== null || (holding && followed)) ? (
      <AutoPriceRow
        value={wantsAuto}
        onChange={setAutoPrice}
        detail={[
          ...(asset || followable.id === holding?.assetId ? [] : [followable.name]),
          ...(quote && marketPrice !== null
            ? [
                formatUnitPrice(marketPrice, currency),
                formatPriceTime(new Date(quote.asOf).toISOString(), settings.locale),
              ]
            : []),
        ].join(' · ')}
      />
    ) : null;
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onClose}
        title={holding ? I18n.t('investments.edit') : (asset?.name ?? I18n.t('investments.add'))}
        rightAccessory={
          holding ? (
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
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              onOpenLogoPicker({
                selectedLogoId: logoId,
                onSelect: setLogoId,
                investing: !isSavings,
              });
            }}
            className="items-center gap-2"
            accessibilityRole="button"
            accessibilityLabel={I18n.t('accounts.logo.label')}
          >
            <InvestmentLogo logoId={logoId} kind={kind} size={72} />
            <Text variant="caption" tone="primary">
              {I18n.t('investments.change_logo')}
            </Text>
          </Pressable>

          {asksWhat ? (
            <>
              <Input
                ref={form.field('name')}
                label={I18n.t('investments.name')}
                required
                error={form.errorFor(errors.name)}
                value={name}
                onChangeText={setName}
              />
              {kinds.length > 1 ? (
                <SelectField
                  label={String(I18n.t('investments.type'))}
                  value={kind}
                  onChange={(next) => handleKindChange(next as InvestmentKind)}
                  options={kinds.map((option) => ({
                    value: option,
                    label: String(I18n.t(`investments.kind.${option}`)),
                    icon: <InvestmentLogo logoId={null} kind={option} size={26} />,
                  }))}
                  optionsLayout="list"
                  listItemAlignment="center"
                />
              ) : null}
              {hasSymbol ? (
                <Input
                  label={I18n.t('investments.symbol')}
                  value={symbol}
                  onChangeText={setSymbol}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  placeholder={kind === 'crypto' ? 'BTC' : 'AAPL'}
                />
              ) : null}
            </>
          ) : null}

          {holding ? (
            autoRow
          ) : (
            <>
              {units.length > 1 ? (
                <View>
                  <Text variant="label" tone="muted" className="mb-2.5 px-1">
                    {I18n.t('investments.track_by')}
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {units.map((option) => {
                      const selected = option === unit;
                      return (
                        <Pressable
                          key={option}
                          onPress={() => {
                            void triggerHaptic('selection');
                            setUnit(option);
                          }}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          className={cn(
                            'rounded-full border px-4 py-2.5',
                            selected
                              ? 'border-primary/50 bg-primary/15'
                              : 'border-border/40 bg-card',
                          )}
                        >
                          <Text variant="caption" tone={selected ? 'primary' : 'muted'}>
                            {I18n.t(`investments.unit.${option}`)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}
              <View className="flex-row gap-3">
                <View className="flex-1">
                  {byValue ? (
                    <Input
                      ref={form.field('worth')}
                      label={I18n.t(isSavings ? 'investments.amount' : 'investments.worth_now')}
                      required
                      error={form.errorFor(errors.worth)}
                      variant="currency"
                      currencySymbol={currencySymbol}
                      value={worth}
                      onChangeText={setWorth}
                      placeholder="0.00"
                    />
                  ) : (
                    <Input
                      ref={form.field('quantity')}
                      label={I18n.t(`investments.unit.${unit}`)}
                      required
                      error={form.errorFor(errors.quantity)}
                      variant="numeric"
                      value={quantity}
                      onChangeText={setQuantity}
                      placeholder="0"
                    />
                  )}
                </View>
                <View className="w-[110px]">
                  <Text variant="label" tone="muted" className="mb-2.5 px-1">
                    {I18n.t('accounts.currency')}
                  </Text>
                  <Pressable
                    onPress={() => {
                      void triggerHaptic('selection');
                      setShowCurrencyPicker(true);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${I18n.t('accounts.currency')}, ${currency}`}
                    className="h-[54px] flex-row items-center justify-between rounded-[22px] border border-border/30 bg-card px-4"
                  >
                    <Text variant="body">{currency}</Text>
                    <ChevronRight size={16} color={themeColors.textMuted} />
                  </Pressable>
                </View>
              </View>
              {autoRow}
              {byValue || follows ? null : (
                <Input
                  ref={form.field('worth')}
                  label={I18n.t('investments.price_now')}
                  required
                  error={form.errorFor(errors.worth)}
                  variant="currency"
                  currencySymbol={currencySymbol}
                  value={worth}
                  onChangeText={setWorth}
                  placeholder="0.00"
                />
              )}
              {isSavings ? null : (
                <Input
                  ref={form.field('cost')}
                  label={I18n.t(byValue ? 'investments.money_put_in' : 'investments.average_cost')}
                  error={form.errorFor(errors.cost)}
                  variant="currency"
                  currencySymbol={currencySymbol}
                  value={cost}
                  onChangeText={setCost}
                  placeholder={
                    (follows
                      ? numberInputText(
                          marketPrice >= 1 ? normalizeMoneyAmount(marketPrice) : marketPrice,
                        )
                      : worth.trim()) || '0.00'
                  }
                />
              )}
              {asksInterest ? (
                <InterestFields
                  draft={interest}
                  onChange={setInterest}
                  startDate={date}
                  currency={currency}
                  form={form}
                  errors={badInterest}
                  rateRequired={fixed}
                />
              ) : null}
              <DayField value={date} onChange={setDate} />
              <MoneyAccountField
                account={account}
                currency={currency}
                type="buy"
                value={moneyAccountId}
                onChange={setMoneyAccountId}
              />
              {maturity !== null && terms.maturesOn ? (
                <View className="flex-row items-center justify-between gap-3 rounded-[18px] bg-primary/10 px-4 py-3">
                  <Text variant="body" tone="muted" className="shrink" numberOfLines={1}>
                    {formatShortDate(terms.maturesOn, settings.locale)}
                  </Text>
                  <Text variant="monoLg" tone="primary" numberOfLines={1}>
                    {money(maturity, currency)}
                  </Text>
                </View>
              ) : null}
            </>
          )}
        </View>
      </FormScrollView>
      <KeyboardFooter>
        <SettingsActionBar onCancel={onClose} onSave={() => saveOrExplain(handleSave)} />
      </KeyboardFooter>
      <CurrencyPickerSheet
        visible={showCurrencyPicker}
        onClose={() => setShowCurrencyPicker(false)}
        onSelect={(code) => {
          setCurrency(code);
          // An account with no rate from it can no longer be what pays.
          const paying = accounts.find(({ id }) => id === moneyAccountId);
          if (paying && resolveRate(code, paying.currency, rateTable) === null) {
            setMoneyAccountId(null);
          }
          setShowCurrencyPicker(false);
        }}
        selectedCode={currency}
        restrictToCodes={priceCurrencies(accountCurrency, rateTable)}
        pinnedCodes={[
          ...new Set([
            ...(asset?.currency ? [asset.currency] : []),
            accountCurrency,
            settings.currencyCode,
            ...fxCurrencies,
          ]),
        ]}
        title={String(I18n.t('accounts.currency'))}
      />
    </SafeAreaView>
  );
}
