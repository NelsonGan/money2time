import React, { useCallback, useMemo, useReducer, useRef, useState } from 'react';
import { Keyboard, type TextInputInstance, View } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import Sortable from 'react-native-sortables';

import { placeForCurrency } from '~/components/postcard/places';
import {
  AddIconButton,
  CurrencyPickerSheet,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  ShownSetting,
  ShownSettingScope,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import { myGroupsCurrencies } from '~/features/albums/services/albumGroupStore';
import { formatPlanDay } from '~/features/instalments/lib/format';
import { sanitizeAmountInput } from '~/features/onboarding/lib/onboardingMath';
import { MainCurrencySheet } from '~/features/settings/components/MainCurrencySheet';
import { renderCurrencyNote } from '~/features/settings/components/moneyChanger/Banknote';
import {
  boardFigure,
  boardSlots,
  keyAmounts,
  noteFigure,
  quoteOf,
  quoteText,
} from '~/features/settings/components/moneyChanger/board';
import {
  counterOf,
  counterReducer,
  NEW_COUNTER,
} from '~/features/settings/components/moneyChanger/counter';
import {
  AmountKeys,
  boardWidth,
  EmptyBoard,
  MACHINE_MAX_WIDTH,
  MoneyChanger,
} from '~/features/settings/components/moneyChanger/MoneyChanger';
import {
  type FigureEditor,
  NOTE_HEADROOM,
  NoteCounter,
  type NoteFace,
} from '~/features/settings/components/moneyChanger/NoteCounter';
import { machineOf, noteStock } from '~/features/settings/components/moneyChanger/noteStock';
import { RateRow } from '~/features/settings/components/moneyChanger/RateRow';
import { RateSheet } from '~/features/settings/components/moneyChanger/RateSheet';
import { useSharedLedger } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useProGate } from '~/hooks/useProGate';
import { getDeviceRegionCode, I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import {
  currencyNameForCode,
  currencySymbolForCode,
  isAutoRateSupported,
  resolveRate,
} from '~/utils/currency';

interface ExchangeRatesScreenProps {
  onBack: () => void;
}

/** While the page slides in, before the flaps fall for the first time. */
const FIRST_FLAP_MS = 240;
/** Longer amounts than this are typing mistakes. */
const MAX_TYPED = 12;
/** What people change money into most, first in the list to add from. */
const LIKELY_CURRENCIES = [
  'USD',
  'EUR',
  'SGD',
  'JPY',
  'THB',
  'IDR',
  'CNY',
  'KRW',
  'GBP',
  'AUD',
  'TWD',
  'HKD',
];

/**
 * Settings › Multi currency, as a money changer's counter. The note in the
 * machine is the money in hand, the main currency's to begin with, and the
 * board shows what it is worth in every other one. A tap on a row opens that
 * currency, to change its rate, convert from it or remove it, and a tap on the
 * row's small note puts that note on the counter straight away.
 */
export function ExchangeRatesScreen({ onBack }: ExchangeRatesScreenProps) {
  const {
    settings,
    accounts,
    listExchangeRates,
    refreshExchangeRates,
    setManualExchangeRate,
    restoreAutomaticExchangeRate,
    activeLedger,
    rateTable,
    fxCurrencies,
    addFxCurrency,
    removeFxCurrency,
    reorderFxCurrencies,
  } = useApp();
  const bottomNavInset = useSettingsBottomNavInset();
  const isDark = useResolvedTheme() === 'dark';
  const machine = machineOf(isDark);
  const { checkLimit } = useProGate();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const { contentWidth } = useDeviceLayout();
  const width = Math.min(contentWidth - SETTINGS_HORIZONTAL_PADDING * 2, MACHINE_MAX_WIDTH);

  const reporting = settings.currencyCode;
  const [refreshing, setRefreshing] = useState(false);
  const [rateVersion, setRateVersion] = useState(0);
  const [mainPickerVisible, setMainPickerVisible] = useState(false);
  const [addPickerVisible, setAddPickerVisible] = useState(false);
  const [editCode, setEditCode] = useState<string | null>(null);
  const shared = useSharedLedger(activeLedger.id) !== null;
  // A shared ledger's currency is not one person's to change. Closed for good, or the
  // sheet would come up by itself once a ledger that is not shared is open.
  if (shared && mainPickerVisible) setMainPickerVisible(false);

  // `listExchangeRates` reads the table; bumping `rateVersion` after a write re-reads it.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rateRows = useMemo(() => listExchangeRates(), [listExchangeRates, rateVersion, rateTable]);
  const rateByQuote = useMemo(() => new Map(rateRows.map((r) => [r.quoteCurrency, r])), [rateRows]);
  const asOfDate = useMemo(() => {
    let latest: string | null = null;
    for (const r of rateRows) {
      // A rate the user typed says nothing about when the others were updated.
      if (r.source === 'manual') continue;
      if (!latest || r.asOfDate > latest) latest = r.asOfDate;
    }
    return latest;
  }, [rateRows]);

  // Currencies the user's accounts use — always shown (rates are needed for
  // them) and not removable. Excludes the reporting currency itself.
  const currenciesInUse = useMemo(() => {
    const set = new Set<string>();
    for (const account of accounts) {
      if (account.currency && account.currency !== reporting) set.add(account.currency);
    }
    return set;
  }, [accounts, reporting]);

  // The tracked list = the sub-currencies the user added (in their saved order)
  // plus any account currency not yet tracked, appended. The stored order drives
  // display so drag-to-reorder is stable.
  const tracked = useMemo(
    () => [...new Set([...fxCurrencies, ...currenciesInUse])].filter((code) => code !== reporting),
    [currenciesInUse, fxCurrencies, reporting],
  );

  const [counterState, updateCounter] = useReducer(counterReducer, NEW_COUNTER);
  // A currency that is gone is off the counter for good, or its note would come back
  // out by itself once the currency is added again.
  if (counterState.picked !== null && !tracked.includes(counterState.picked)) {
    updateCounter({ type: 'put', code: null });
  }
  const counter = counterOf(counterState, tracked, reporting, rateTable);
  const { code: onCounter, amount, draft } = counter;
  const inputRef = useRef<TextInputInstance>(null);
  /** Counted up when new rates are in, so every flap falls once. */
  const [wave, setWave] = useState(0);
  const [openedAt] = useState(() => Date.now());

  /** For everything that takes over from typing, and does not wait for the field to say so. */
  const stopTyping = useCallback(() => {
    updateCounter({ type: 'endTyping' });
    Keyboard.dismiss();
  }, []);
  const pickAmount = (value: number) => {
    void triggerHaptic('selection');
    updateCounter({ type: 'set', code: onCounter, amount: value });
    Keyboard.dismiss();
  };
  const openCurrency = useCallback(
    (code: string) => {
      stopTyping();
      setEditCode(code);
    },
    [stopTyping],
  );
  const convertFrom = useCallback(
    (code: string) => {
      updateCounter({ type: 'put', code: code === reporting ? null : code });
      Keyboard.dismiss();
    },
    [reporting],
  );

  const mainSymbol = currencySymbolForCode(reporting);
  const manualTag = String(I18n.t('exchange_rates.manual_badge'));
  const isMainOut = onCounter === reporting;
  const counterRow = rateByQuote.get(onCounter);
  const counterQuote = quoteOf(counterRow?.rate);
  const mainLabel = String(I18n.t('exchange_rates.main_currency'));
  const action = isMainOut
    ? [mainLabel, shared && I18n.t('shared_ledgers.status_shared')].filter(Boolean).join(' · ')
    : counterQuote
      ? quoteText(counterQuote, onCounter, mainSymbol)
      : String(I18n.t('exchange_rates.edit_rate_title'));
  const isManualOut = !isMainOut && counterRow?.source === 'manual';
  const { locale } = settings;
  const face = useMemo<NoteFace>(
    () => ({
      code: onCounter,
      name: currencyNameForCode(onCounter),
      symbol: currencySymbolForCode(onCounter),
      figure: noteFigure(amount),
      place: placeForCurrency(onCounter, locale, getDeviceRegionCode()),
      stock: noteStock(onCounter, isDark),
      action,
      actionIcon: !isMainOut ? 'edit' : shared ? null : 'open',
      tag: isManualOut ? manualTag : null,
    }),
    [action, amount, isDark, isMainOut, isManualOut, locale, manualTag, onCounter, shared],
  );
  const editor: FigureEditor = {
    inputRef,
    draft,
    label: String(I18n.t('form_errors.amount_required')),
    onStart: () => updateCounter({ type: 'type', code: onCounter, text: '' }),
    onChange: (text) =>
      updateCounter({
        type: 'type',
        code: onCounter,
        text: sanitizeAmountInput(text).slice(0, MAX_TYPED),
      }),
    onEnd: () => updateCounter({ type: 'endTyping' }),
  };

  const handleRefresh = useCallback(async () => {
    void triggerHaptic('selection');
    setRefreshing(true);
    const result = await refreshExchangeRates();
    setRefreshing(false);
    setRateVersion((v) => v + 1);
    if (result.ok) {
      setWave((count) => count + 1);
      void triggerHaptic('success');
    } else {
      void triggerHaptic('warning');
    }
  }, [refreshExchangeRates]);

  // Free tier may hold a single sub-currency; adding more requires Pro. Account
  // currencies and the currencies the user's groups use (added for them, see
  // features/albums/lib/groupCurrencies.ts) don't count against it.
  const addedSubcurrencyCount = useMemo(() => {
    const groupCurrencies = new Set(myGroupsCurrencies());
    return fxCurrencies.filter(
      (c) => c !== reporting && !currenciesInUse.has(c) && !groupCurrencies.has(c),
    ).length;
  }, [currenciesInUse, fxCurrencies, reporting]);
  const handleOpenAddPicker = useCallback(() => {
    stopTyping();
    if (!checkLimit('subcurrencies', addedSubcurrencyCount)) return;
    setAddPickerVisible(true);
  }, [addedSubcurrencyCount, checkLimit, stopTyping]);
  const excludeFromPicker = useMemo(() => [reporting, ...tracked], [reporting, tracked]);

  const handleAddCurrency = useCallback(
    async (code: string) => {
      await addFxCurrency(code);
      setRateVersion((v) => v + 1);
      void triggerHaptic('success');
    },
    [addFxCurrency],
  );

  const handleSaveRate = useCallback(
    (code: string, rate: number) => {
      setManualExchangeRate(code, rate);
      setRateVersion((v) => v + 1);
      void triggerHaptic('success');
    },
    [setManualExchangeRate],
  );

  const handleUseAutomatic = useCallback(
    async (code: string, stillWanted: () => boolean) => {
      const restored = await restoreAutomaticExchangeRate(code, stillWanted);
      setRateVersion((v) => v + 1);
      if (stillWanted()) void triggerHaptic(restored ? 'success' : 'warning');
      return restored;
    },
    [restoreAutomaticExchangeRate],
  );

  const handleRemoveCurrency = useCallback(
    (code: string) => {
      removeFxCurrency(code);
      setRateVersion((v) => v + 1);
    },
    [removeFxCurrency],
  );

  const pressNote = () => {
    if (!isMainOut) {
      openCurrency(onCounter);
      return;
    }
    stopTyping();
    setMainPickerVisible(true);
  };

  const editRow = editCode ? rateByQuote.get(editCode) : undefined;
  const slots = boardSlots(tracked, reporting, onCounter);
  const startAfter = Date.now() - openedAt < FIRST_FLAP_MS ? FIRST_FLAP_MS : 0;

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-0"
        title={I18n.t('exchange_rates.title')}
        onBack={onBack}
        rightAccessory={
          <AddIconButton
            onPress={handleOpenAddPicker}
            accessibilityLabel={I18n.t('exchange_rates.add_currency')}
          />
        }
      />
      <Animated.ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          {
            paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
            paddingTop: NOTE_HEADROOM,
            paddingBottom: 32,
          },
          bottomNavInset,
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <ShownSettingScope scrollRef={scrollRef} style={{ alignItems: 'center' }}>
          <MoneyChanger
            width={width}
            counter={
              <ShownSetting label={mainLabel} litClassName="bottom-0 left-3.5 right-3.5 top-0">
                <NoteCounter
                  face={face}
                  machineWidth={width}
                  editor={editor}
                  onAction={isMainOut && shared ? undefined : pressNote}
                />
              </ShownSetting>
            }
            keys={
              <AmountKeys
                amounts={keyAmounts(counter.handy)}
                amount={amount}
                isTyping={draft !== null}
                onPick={pickAmount}
                onType={() => (draft === null ? inputRef.current?.focus() : stopTyping())}
              />
            }
            updated={
              asOfDate
                ? I18n.t('exchange_rates.as_of', { date: formatPlanDay(asOfDate) })
                : I18n.t('exchange_rates.never_updated')
            }
            isUpdating={refreshing}
            onUpdate={() => void handleRefresh()}
          >
            {slots.length === 0 ? (
              <EmptyBoard width={boardWidth(width)} machine={machine} onAdd={handleOpenAddPicker} />
            ) : (
              // The last row's line is left under the board's edge.
              <View style={{ marginBottom: -1 }}>
                <Sortable.Flex
                  activeItemScale={1.02}
                  activeItemShadowOpacity={0.2}
                  customHandle
                  dragActivationDelay={0}
                  flexDirection="column"
                  flexWrap="nowrap"
                  gap={0}
                  inactiveItemOpacity={1}
                  onDragEnd={({ fromIndex, toIndex, order }) => {
                    if (fromIndex === toIndex) return;
                    reorderFxCurrencies(order(tracked));
                    void triggerHaptic('selection');
                  }}
                  scrollableRef={scrollRef}
                  width="fill"
                >
                  {slots.map(({ slot, code }, index) => {
                    const rate = resolveRate(onCounter, code, rateTable);
                    const row = rateByQuote.get(code);
                    const quote = quoteOf(row?.rate);
                    return (
                      <RateRow
                        // Its place on the board, whatever is shown there.
                        key={slot}
                        code={code}
                        name={currencyNameForCode(code)}
                        symbol={currencySymbolForCode(code)}
                        stock={noteStock(code, isDark)}
                        detail={
                          code === reporting
                            ? mainLabel
                            : quote
                              ? quoteText(quote, code, mainSymbol)
                              : String(I18n.t('albums.rates.no_rate'))
                        }
                        tag={row?.source === 'manual' ? manualTag : null}
                        figure={
                          rate === null ? '––' : boardFigure(counter.worth * rate, code, rateTable)
                        }
                        width={boardWidth(width)}
                        index={index}
                        wave={wave}
                        startAfter={startAfter}
                        canReorder={slots.length > 1}
                        machine={machine}
                        onOpen={code === reporting ? null : openCurrency}
                        onConvert={convertFrom}
                      />
                    );
                  })}
                </Sortable.Flex>
              </View>
            )}
          </MoneyChanger>
          {settings.lastRateFetchError ? (
            <Text variant="caption" tone="error" className="mt-3 text-center" style={{ width }}>
              {I18n.t('errors.generic_operation_failed')}
            </Text>
          ) : null}
        </ShownSettingScope>
      </Animated.ScrollView>

      <MainCurrencySheet visible={mainPickerVisible} onClose={() => setMainPickerVisible(false)} />
      <CurrencyPickerSheet
        visible={addPickerVisible}
        onClose={() => setAddPickerVisible(false)}
        onSelect={(code) => void handleAddCurrency(code)}
        excludeCodes={excludeFromPicker}
        pinnedCodes={LIKELY_CURRENCIES}
        renderSymbol={renderCurrencyNote}
        title={I18n.t('exchange_rates.add_currency')}
      />
      <RateSheet
        code={editCode}
        main={reporting}
        rate={editRow?.rate ?? null}
        isManual={editRow?.source === 'manual'}
        canUseAutomatic={
          !!editCode && isAutoRateSupported(editCode) && isAutoRateSupported(reporting)
        }
        canRemove={editCode ? !currenciesInUse.has(editCode) : false}
        onConvert={editCode === onCounter ? null : convertFrom}
        onClose={() => setEditCode(null)}
        onSave={handleSaveRate}
        onUseAutomatic={handleUseAutomatic}
        onRemove={handleRemoveCurrency}
      />
    </SettingsPageLayout>
  );
}
