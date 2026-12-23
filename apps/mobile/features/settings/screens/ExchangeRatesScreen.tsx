import {
  ChevronRight,
  GripVertical,
  Landmark,
  Plus,
  RefreshCw,
  Trash2,
  TriangleAlert,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import Sortable from 'react-native-sortables';

import {
  Card,
  CardContent,
  CurrencyPickerSheet,
  SETTINGS_HORIZONTAL_PADDING,
  SETTINGS_ROW_CLASS,
  SettingsGroupTitle,
  SettingsHeader,
  SettingsPageLayout,
  SettingsRow,
  SettingsRowGroup,
  ShownSettingScope,
  Text,
  ThemeModal,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { myGroupsCurrencies } from '~/features/albums/services/albumGroupStore';
import { useSharedLedger } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import {
  currencyNameForCode,
  formatFxRate,
  isAutoRateSupported,
  parseEditableFxValue,
} from '~/utils/currency';

interface ExchangeRatesScreenProps {
  onBack: () => void;
}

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
    changeMainCurrency,
    fxCurrencies,
    addFxCurrency,
    removeFxCurrency,
    reorderFxCurrencies,
  } = useApp();
  const bottomNavInset = useSettingsBottomNavInset();
  const themeColors = useThemeColors();
  const { checkLimit } = useProGate();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  // Sortable items are absolutely positioned while dragging, so '100%' width
  // doesn't resolve — give each row an explicit pixel width like the other
  // reorderable settings lists.
  const { contentWidth } = useDeviceLayout();
  const rowWidth = Math.max(contentWidth - SETTINGS_HORIZONTAL_PADDING * 2, 0);

  const reporting = settings.currencyCode;
  const [refreshing, setRefreshing] = useState(false);
  const [rateVersion, setRateVersion] = useState(0);
  const [mainPickerVisible, setMainPickerVisible] = useState(false);
  const [addPickerVisible, setAddPickerVisible] = useState(false);
  const [editCode, setEditCode] = useState<string | null>(null);
  const shared = useSharedLedger(activeLedger.id) !== null;
  const [pending, setPending] = useState<{
    ledgerId: string;
    from: string;
    to: string;
    initialRate?: number;
  } | null>(null);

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
  const displayCodes = useMemo(() => {
    const seen = new Set<string>();
    const ordered: string[] = [];
    for (const code of fxCurrencies) {
      if (code === reporting || seen.has(code)) continue;
      seen.add(code);
      ordered.push(code);
    }
    for (const code of currenciesInUse) {
      if (code === reporting || seen.has(code)) continue;
      seen.add(code);
      ordered.push(code);
    }
    return ordered;
  }, [currenciesInUse, fxCurrencies, reporting]);

  const excludeFromPicker = useMemo(() => [reporting, ...displayCodes], [reporting, displayCodes]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    const result = await refreshExchangeRates();
    setRefreshing(false);
    setRateVersion((v) => v + 1);
    if (result.ok) void triggerHaptic('success');
    else void triggerHaptic('warning');
  }, [refreshExchangeRates]);

  const handlePickMainCurrency = useCallback(
    (code: string) => {
      if (code === reporting) return;
      setPending({
        ledgerId: activeLedger.id,
        from: reporting,
        to: code,
        initialRate: rateTable.rates[code],
      });
    },
    [reporting, activeLedger.id, rateTable],
  );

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
    if (!checkLimit('subcurrencies', addedSubcurrencyCount)) return;
    void triggerHaptic('selection');
    setAddPickerVisible(true);
  }, [addedSubcurrencyCount, checkLimit]);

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

  const editRow = editCode ? rateByQuote.get(editCode) : undefined;

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        title={I18n.t('exchange_rates.title')}
        onBack={onBack}
      />
      <Animated.ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          {
            paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
            paddingTop: spacing.xs,
            paddingBottom: 32,
          },
          bottomNavInset,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ShownSettingScope scrollRef={scrollRef}>
          <SettingsRowGroup>
            {/* A shared ledger's currency is not one person's to change. */}
            <SettingsRow
              icon={Landmark}
              label={I18n.t('exchange_rates.main_currency')}
              detail={`${reporting} · ${currencyNameForCode(reporting)}`}
              value={shared ? I18n.t('shared_ledgers.status_shared') : undefined}
              onPress={shared ? undefined : () => setMainPickerVisible(true)}
            />
            <SettingsRow
              icon={RefreshCw}
              label={I18n.t('exchange_rates.update_rates')}
              detail={
                asOfDate
                  ? I18n.t('exchange_rates.as_of', { date: asOfDate })
                  : I18n.t('exchange_rates.never_updated')
              }
              busy={refreshing}
              disabled={refreshing}
              onPress={() => void handleRefresh()}
            />
          </SettingsRowGroup>
          {settings.lastRateFetchError ? (
            <Text variant="caption" className="mt-2 px-1" style={{ color: themeColors.error }}>
              {settings.lastRateFetchError}
            </Text>
          ) : null}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <SettingsGroupTitle>
                  {I18n.t('exchange_rates.subcurrencies_title')}
                </SettingsGroupTitle>
                <Pressable
                  onPress={handleOpenAddPicker}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('exchange_rates.add_currency')}
                  hitSlop={8}
                  className="flex-row items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 active:opacity-80"
                >
                  <Plus size={13} color={themeColors.primary} />
                  <Text variant="caption" style={{ color: themeColors.primary }}>
                    {I18n.t('exchange_rates.add')}
                  </Text>
                </Pressable>
              </View>
            </View>
            {displayCodes.length === 0 ? (
              <Card>
                <CardContent>
                  <Text variant="caption" tone="muted">
                    {I18n.t('exchange_rates.no_foreign_accounts')}
                  </Text>
                </CardContent>
              </Card>
            ) : (
              <Sortable.Flex
                activeItemScale={1.02}
                activeItemShadowOpacity={0.08}
                customHandle
                dragActivationDelay={0}
                flexDirection="column"
                flexWrap="nowrap"
                gap={8}
                inactiveItemOpacity={1}
                onDragEnd={({ fromIndex, toIndex, order }) => {
                  if (fromIndex === toIndex) return;
                  reorderFxCurrencies(order(displayCodes));
                  void triggerHaptic('selection');
                }}
                scrollableRef={scrollRef}
                width="fill"
              >
                {displayCodes.map((code) => {
                  const row = rateByQuote.get(code);
                  const isManual = row?.source === 'manual';
                  return (
                    <View
                      key={code}
                      style={[
                        styles.itemCard,
                        {
                          width: rowWidth,
                          backgroundColor: themeColors.card,
                          borderColor: themeColors.border,
                        },
                      ]}
                    >
                      <Sortable.Handle>
                        <View
                          accessible
                          accessibilityRole="button"
                          accessibilityLabel={`${I18n.t('common.reorder')} ${code}`}
                          style={styles.dragHandle}
                        >
                          <GripVertical size={16} color={themeColors.textMuted} />
                        </View>
                      </Sortable.Handle>
                      <Pressable
                        onPress={() => {
                          void triggerHaptic('selection');
                          setEditCode(code);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`${code}, ${currencyNameForCode(code)}`}
                        accessibilityValue={{
                          text: [
                            row ? formatFxRate(row.rate) : '—',
                            isManual ? I18n.t('exchange_rates.manual_badge') : null,
                          ]
                            .filter(Boolean)
                            .join(', '),
                        }}
                        className={cn(SETTINGS_ROW_CLASS, 'min-w-0 active:opacity-60')}
                      >
                        <View className="min-w-0 flex-1">
                          <Text variant="bodyStrong">{code}</Text>
                          <Text variant="caption" tone="muted" numberOfLines={1}>
                            {currencyNameForCode(code)}
                          </Text>
                        </View>
                        {isManual ? <ManualBadge /> : null}
                        <Text variant="body" tone="muted">
                          {row ? formatFxRate(row.rate) : '—'}
                        </Text>
                        <ChevronRight size={16} color={themeColors.textMuted} />
                      </Pressable>
                    </View>
                  );
                })}
              </Sortable.Flex>
            )}
          </View>
        </ShownSettingScope>
      </Animated.ScrollView>

      <CurrencyPickerSheet
        visible={mainPickerVisible}
        onClose={() => setMainPickerVisible(false)}
        onSelect={handlePickMainCurrency}
        selectedCode={reporting}
        title={I18n.t('exchange_rates.main_currency')}
      />
      <CurrencyPickerSheet
        visible={addPickerVisible}
        onClose={() => setAddPickerVisible(false)}
        onSelect={(code) => void handleAddCurrency(code)}
        excludeCodes={excludeFromPicker}
        title={I18n.t('exchange_rates.add_currency')}
      />
      <RateEditModal
        code={editCode}
        reporting={reporting}
        currentRate={editRow?.rate ?? null}
        manual={editRow?.source === 'manual'}
        canUseAutomatic={
          !!editCode && isAutoRateSupported(editCode) && isAutoRateSupported(reporting)
        }
        removable={editCode ? !currenciesInUse.has(editCode) : false}
        onClose={() => setEditCode(null)}
        onSave={handleSaveRate}
        onUseAutomatic={handleUseAutomatic}
        onRemove={handleRemoveCurrency}
      />
      {pending && pending.ledgerId === activeLedger.id && pending.from === reporting && !shared ? (
        <MainCurrencyModal
          code={pending.to}
          reporting={reporting}
          initialRate={pending.initialRate}
          onClose={() => setPending(null)}
          onConfirm={(rate) => {
            try {
              changeMainCurrency({
                ledgerId: pending.ledgerId,
                from: pending.from,
                to: pending.to,
                rate,
              });
              setPending(null);
              void triggerHaptic('success');
            } catch (error) {
              Alert.alert(
                I18n.t('errors.generic_operation_failed'),
                error instanceof Error && /^[A-Z]{3}$/.test(error.message)
                  ? I18n.t('exchange_rates.add_currency') + ' · ' + error.message
                  : undefined,
              );
            }
          }}
        />
      ) : null}
    </SettingsPageLayout>
  );
}

/** Marks a rate the user typed, which "Update rates" leaves alone. */
function ManualBadge() {
  return (
    <View className="shrink-0 rounded-full bg-accent/20 px-2 py-0.5">
      <Text variant="caption" numberOfLines={1}>
        {I18n.t('exchange_rates.manual_badge')}
      </Text>
    </View>
  );
}

function MainCurrencyModal({
  code,
  reporting,
  initialRate,
  onClose,
  onConfirm,
}: {
  code: string;
  reporting: string;
  initialRate?: number;
  onClose: () => void;
  onConfirm: (rate: number) => void;
}) {
  const themeColors = useThemeColors();
  const [text, setText] = useState('');
  const rate = initialRate ?? parseEditableFxValue(text);
  const canConvert = rate !== null && Number.isFinite(rate) && rate >= 1e-12 && rate <= 1e12;

  return (
    <ThemeModal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          className="flex-1 items-center justify-center bg-black/40 px-6 py-12"
          onPress={onClose}
        >
          <Pressable
            className="w-full max-w-[360px] rounded-[28px] border border-border/30 bg-card overflow-hidden"
            onPress={(e) => e.stopPropagation()}
          >
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ padding: 20 }}
            >
              <Text variant="heading">{I18n.t('exchange_rates.change_title')}</Text>
              <View
                className="mt-4 rounded-2xl p-3"
                style={{ backgroundColor: themeColors.primarySoft }}
              >
                {initialRate ? (
                  <Text variant="headingSm" tone="primary" className="text-center">
                    1 {reporting} = {formatFxRate(initialRate)} {code}
                  </Text>
                ) : (
                  <View className="flex-row items-center gap-2">
                    <Text variant="bodyStrong">1 {reporting} =</Text>
                    <TextInput
                      value={text}
                      onChangeText={setText}
                      keyboardType="decimal-pad"
                      accessibilityLabel={I18n.t('exchange_rates.edit_rate_title')}
                      placeholder="0"
                      placeholderTextColor={themeColors.textMuted}
                      style={{
                        flex: 1,
                        color: themeColors.text,
                        borderColor: themeColors.border,
                        backgroundColor: themeColors.card,
                        borderWidth: 1,
                        borderRadius: 12,
                        paddingHorizontal: 12,
                        paddingVertical: 10,
                        fontSize: 16,
                      }}
                    />
                    <Text variant="bodyStrong">{code}</Text>
                  </View>
                )}
              </View>
              <View className="mt-4 flex-row items-start gap-2">
                <TriangleAlert size={22} color={themeColors.coral} />
                <Text variant="bodyStrong" className="flex-1">
                  {I18n.t('exchange_rates.change_warning')}
                </Text>
              </View>
              <Text variant="body" tone="muted" className="mt-3">
                {I18n.t('exchange_rates.change_message')}
              </Text>
              <View className="mt-5 flex-row items-center justify-end gap-2.5">
                <Pressable
                  onPress={onClose}
                  className="min-h-[44px] flex-1 items-center justify-center rounded-pill bg-secondary/60 px-2 py-2.5"
                  accessibilityRole="button"
                >
                  <Text variant="bodyStrong" className="text-center">
                    {I18n.t('common.cancel')}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => canConvert && onConfirm(rate)}
                  disabled={!canConvert}
                  style={{ backgroundColor: themeColors.primary, opacity: canConvert ? 1 : 0.4 }}
                  className="min-h-[44px] flex-[1.6] items-center justify-center rounded-pill px-2 py-2.5"
                  accessibilityRole="button"
                >
                  <Text variant="bodyStrong" tone="inverse" className="text-center">
                    {I18n.t('accounts.currency_change_action')}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </ThemeModal>
  );
}

interface RateEditModalProps {
  code: string | null;
  reporting: string;
  currentRate: number | null;
  manual: boolean;
  canUseAutomatic: boolean;
  removable: boolean;
  onClose: () => void;
  onSave: (code: string, rate: number) => void;
  /** False when the rate could not be fetched. */
  onUseAutomatic: (code: string, stillWanted: () => boolean) => Promise<boolean>;
  onRemove: (code: string) => void;
}

function RateEditModal({
  code,
  reporting,
  currentRate,
  manual,
  canUseAutomatic,
  removable,
  onClose,
  onSave,
  onUseAutomatic,
  onRemove,
}: RateEditModalProps) {
  const themeColors = useThemeColors();
  const [draft, setDraft] = useState('');
  const [edited, setEdited] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [failed, setFailed] = useState(false);
  const shownRate = currentRate != null ? formatFxRate(currentRate) : '';

  useEffect(() => {
    if (code) setDraft(shownRate);
    setEdited(false);
  }, [code, shownRate]);

  // Closing the popup gives up on its fetch, which must then replace no rate
  // and leave the next popup alone, even one for the same currency.
  const opening = useRef(0);
  useEffect(() => {
    setFetching(false);
    setFailed(false);
    return () => {
      opening.current += 1;
    };
  }, [code]);

  const handleSave = () => {
    if (!code) return;
    const parsed = parseEditableFxValue(draft);
    // Untouched: saving it would turn an automatic rate into a manual one.
    if (edited && parsed !== null) onSave(code, parsed);
    onClose();
  };

  const handleUseAutomatic = async () => {
    if (!code) return;
    setFailed(false);
    setFetching(true);
    const current = opening.current;
    const stillWanted = () => opening.current === current;
    const restored = await onUseAutomatic(code, stillWanted);
    if (!stillWanted()) return;
    setFetching(false);
    if (restored) onClose();
    else setFailed(true);
  };

  return (
    <ThemeModal visible={!!code} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessible={false}
        className="flex-1 items-center justify-center bg-black/40 px-6"
        onPress={onClose}
      >
        <Pressable
          accessible={false}
          className="w-full max-w-[340px] rounded-[28px] border border-border/30 bg-card p-5"
          onPress={(e) => e.stopPropagation()}
        >
          <View className="flex-row items-start justify-between gap-3">
            <View className="min-w-0 shrink">
              <Text variant="heading">{code ?? ''}</Text>
              <Text variant="caption" tone="muted">
                {code ? currencyNameForCode(code) : ''}
              </Text>
            </View>
            {manual ? <ManualBadge /> : null}
          </View>

          <View className="mt-4 flex-row items-center gap-2">
            <Text variant="body" tone="muted">
              1 {reporting} =
            </Text>
            <TextInput
              value={draft}
              editable={!fetching}
              onChangeText={(text) => {
                setDraft(text);
                setEdited(true);
              }}
              keyboardType="decimal-pad"
              accessibilityLabel={I18n.t('exchange_rates.edit_rate_title')}
              placeholder="0"
              placeholderTextColor={themeColors.textMuted}
              allowFontScaling={false}
              style={{
                flex: 1,
                color: themeColors.text,
                borderColor: themeColors.border,
                backgroundColor: themeColors.card,
                borderWidth: 1,
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
                textAlign: 'right',
                fontSize: 16,
              }}
            />
            <Text variant="body" tone="muted">
              {code}
            </Text>
          </View>

          {manual && canUseAutomatic ? (
            <Pressable
              onPress={() => void handleUseAutomatic()}
              disabled={fetching}
              accessibilityRole="button"
              accessibilityState={{ disabled: fetching, busy: fetching }}
              className="mt-3 min-h-[44px] flex-row items-center justify-center gap-2 rounded-pill bg-primary/10 px-4 py-2.5 active:opacity-70"
            >
              {fetching ? (
                <ActivityIndicator size="small" color={themeColors.primary} />
              ) : (
                <RefreshCw size={16} color={themeColors.primary} />
              )}
              <Text variant="bodyStrong" tone="primary" className="shrink text-center">
                {I18n.t('exchange_rates.use_automatic')}
              </Text>
            </Pressable>
          ) : null}
          {failed ? (
            <Text
              variant="caption"
              tone="error"
              accessibilityLiveRegion="polite"
              className="mt-2 text-center"
            >
              {I18n.t('errors.generic_operation_failed')}
            </Text>
          ) : null}

          <View className="mt-5 flex-row flex-wrap items-center justify-between gap-2">
            {removable && code ? (
              <Pressable
                onPress={() => {
                  onRemove(code);
                  onClose();
                }}
                className="flex-row items-center gap-1.5 rounded-pill bg-secondary/60 px-4 py-2.5"
                accessibilityRole="button"
              >
                <Trash2 size={15} color={themeColors.error} />
                <Text variant="caption" style={{ color: themeColors.error }}>
                  {I18n.t('exchange_rates.remove_currency')}
                </Text>
              </Pressable>
            ) : (
              <View />
            )}
            <View className="ml-auto flex-row items-center gap-2">
              <Pressable
                onPress={onClose}
                className="rounded-pill bg-secondary/60 px-4 py-2.5"
                accessibilityRole="button"
              >
                <Text variant="caption" tone="muted">
                  {I18n.t('common.cancel')}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={fetching}
                className={cn(
                  'rounded-pill bg-primary px-4 py-2.5 shadow-glow',
                  fetching && 'opacity-50',
                )}
                accessibilityRole="button"
              >
                <Text variant="caption" tone="inverse">
                  {I18n.t('common.save')}
                </Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </ThemeModal>
  );
}

const styles = StyleSheet.create({
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingLeft: 8,
    paddingRight: 14,
  },
  dragHandle: {
    paddingVertical: 14,
    paddingRight: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: { marginTop: 20, gap: 8 },
  sectionHeader: { paddingHorizontal: 4 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
