import {
  Check,
  ChevronRight,
  Info,
  Minus,
  Pencil,
  Plus,
  ReceiptText,
  RotateCcw,
  X,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '~/components/ui/button';
import { Text } from '~/components/ui/text';
import { ThemeModal } from '~/components/ui/theme-modal';
import { useApp } from '~/context/AppContext';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import { currencySymbolForCode } from '~/utils/currency';
import { dayKeyFromIsoLocal, formatAmount } from '~/utils/formatters';

import { formatPlanDay } from '../lib/format';
import {
  canSplitInstalments,
  clampInstalmentCount,
  computeInstalmentFee,
  INSTALMENT_COUNT_PRESETS,
  INSTALMENT_FREQUENCIES,
  instalmentAmounts,
  type InstalmentFee,
  type InstalmentFeeMode,
  type InstalmentFrequency,
  instalmentScheduleDates,
  isRegularAmountValid,
  MAX_INSTALMENT_COUNT,
  MIN_INSTALMENT_COUNT,
  paymentsAlreadyDue,
  regularAmountImpliesOtherTotal,
  scheduleOfFrequency,
  splitInstalmentAmounts,
} from '../lib/instalmentPlan';

export interface InstalmentChoice {
  count: number;
  frequency: InstalmentFrequency;
  /**
   * Each payment as the bank set it, when it differs from the even split.
   * The last payment takes what is left, so the plan adds up to its total.
   */
  amount?: number | null;
  /** Optional explicit interest or fee applied on top of the purchase amount. */
  fee?: InstalmentFee | null;
}

/** The sheet's unsaved total and choices while the first-payment date picker is open. */
export type InstalmentDraft = InstalmentChoice & { totalOverride: number | null };

const INSTALMENT_FEE_MODES: readonly InstalmentFeeMode[] = [
  'amount',
  'percent',
  'percent_per_payment',
];

export const DEFAULT_INSTALMENT_CHOICE: InstalmentChoice = { count: 12, frequency: 'monthly' };

interface InstalmentSheetProps {
  visible: boolean;
  /** What the plan is set to now, or null when the form has no plan yet. */
  value: InstalmentChoice | null;
  /** A choice not applied yet, kept while the first payment's date is picked. */
  draft?: InstalmentDraft | null;
  /** The purchase amount typed in the form, before any explicit fee. */
  total: number;
  currency: string;
  /** The form's date as an ISO instant: the first payment. */
  firstPaymentIso: string;
  onApply: (choice: InstalmentChoice) => void;
  onRemove: () => void;
  onClose: () => void;
  /**
   * Opens the form's own date picker to move the first payment, handing over
   * the choice so far so the sheet can come back to it.
   */
  onPickFirstPayment: (draft: InstalmentDraft) => void;
  /** Sets the form's amount: the plan's total, when the payments imply another. */
  onSetTotal: (total: number) => void;
  /**
   * The form is an expense saved already, which becomes the plan's first
   * payment rather than a new one being made.
   */
  fromSavedExpense?: boolean;
}

/** The amounts and dates a choice gives, shared by the sheet and the form. */
export function describeInstalmentChoice(
  choice: InstalmentChoice,
  total: number,
  firstPaymentIso: string,
) {
  const { pattern, interval } = scheduleOfFrequency(choice.frequency);
  const custom = choice.amount != null;
  const valid = !custom || isRegularAmountValid(total, choice.count, choice.amount);
  const amounts = valid
    ? instalmentAmounts(total, choice.count, choice.amount)
    : splitInstalmentAmounts(total, choice.count);
  const dates = instalmentScheduleDates(firstPaymentIso, pattern, interval, choice.count);
  return {
    amounts,
    dates,
    /** The bank's amount when set (even when it does not fit the total). */
    regular: custom ? (choice.amount ?? 0) : (amounts[0] ?? 0),
    last: amounts[amounts.length - 1] ?? 0,
    custom,
    /** False when the set amount leaves nothing for the last payment. */
    valid,
    lastDate: dates[dates.length - 1] ?? firstPaymentIso,
  };
}

/**
 * Turns the form's amount into a plan: how many payments, how often, from
 * when. The payment it works out is the hero; everything else is one tap.
 */
export function InstalmentSheet({
  visible,
  value,
  draft = null,
  total,
  currency,
  firstPaymentIso,
  onApply,
  onRemove,
  onClose,
  onPickFirstPayment,
  onSetTotal,
  fromSavedExpense = false,
}: InstalmentSheetProps) {
  const { settings } = useApp();
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const sheetColumnStyle = useSheetColumnStyle();
  // The keyboard's height straight onto the sheet (as QuickAddSheet does;
  // KeyboardAvoidingView races the first open on Android), as padding so the
  // sheet's own background runs on behind the see-through keyboard.
  const keyboard = useReanimatedKeyboardAnimation();
  const keyboardPad = useAnimatedStyle(() => ({
    paddingBottom: -keyboard.height.value,
  }));
  const [choice, setChoice] = useState<InstalmentChoice>(
    draft ?? value ?? DEFAULT_INSTALMENT_CHOICE,
  );
  const [feeMode, setFeeMode] = useState<InstalmentFeeMode>(
    (draft ?? value)?.fee?.mode ?? 'percent_per_payment',
  );
  const [feeText, setFeeText] = useState<string>(
    (draft ?? value)?.fee?.value ? String((draft ?? value)?.fee?.value) : '',
  );
  const [totalOverride, setTotalOverride] = useState<number | null>(draft?.totalOverride ?? null);

  // Each opening starts from what the form holds, or the choice left off
  // when the date picker opened.
  useEffect(() => {
    if (!visible) return;
    const initial = draft ?? value ?? DEFAULT_INSTALMENT_CHOICE;
    setChoice({ count: initial.count, frequency: initial.frequency, amount: initial.amount });
    setFeeMode(initial.fee?.mode ?? 'percent_per_payment');
    setFeeText(initial.fee?.value ? String(initial.fee.value) : '');
    setTotalOverride(draft?.totalOverride ?? null);
  }, [visible, value, draft]);

  const parsedFeeValue = Number(feeText.replace(',', '.'));
  const activeFee = useMemo<InstalmentFee | null>(
    () =>
      feeText.trim().length > 0 && Number.isFinite(parsedFeeValue) && parsedFeeValue > 0
        ? { mode: feeMode, value: parsedFeeValue }
        : null,
    [feeMode, feeText, parsedFeeValue],
  );
  const purchaseAmount = totalOverride ?? total;
  const feeSummary = computeInstalmentFee(purchaseAmount, choice.count, activeFee);
  const effectiveTotal = activeFee ? feeSummary.total : purchaseAmount;
  const currencySymbol = currencySymbolForCode(currency);

  const money = (amount: number) => formatAmount(amount, settings, { currencyCode: currency });
  const plan = useMemo(
    () => describeInstalmentChoice(choice, effectiveTotal, firstPaymentIso),
    [choice, effectiveTotal, firstPaymentIso],
  );
  const hasTotal = Number.isFinite(effectiveTotal) && effectiveTotal > 0;
  // A total under a cent a payment would make payments of zero.
  const canSplit = canSplitInstalments(effectiveTotal, choice.count);
  const canApply = canSplit && plan.valid;
  const startsToday =
    dayKeyFromIsoLocal(firstPaymentIso) === dayKeyFromIsoLocal(new Date().toISOString());
  const alreadyDue = canApply ? paymentsAlreadyDue(plan.dates) : 0;

  const setCount = (count: number) => {
    void triggerHaptic('selection');
    // The bank's amount goes with its number of payments.
    setChoice((previous) => ({ ...previous, count: clampInstalmentCount(count), amount: null }));
  };
  const setFrequency = (frequency: InstalmentFrequency) => {
    void triggerHaptic('selection');
    setChoice((previous) => ({ ...previous, frequency }));
  };
  const nextChoiceWithFee = (): InstalmentChoice => ({
    ...choice,
    fee: activeFee,
  });

  return (
    <ThemeModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
        <Animated.View
          style={[
            sheetColumnStyle,
            styles.sheetShell,
            { backgroundColor: themeColors.card },
            keyboardPad,
          ]}
        >
          <View className="shrink">
            <View className="flex-row items-center px-5 pb-1 pt-5">
              <Text variant="subheading" className="flex-1">
                {I18n.t('instalments.sheet_title')}
              </Text>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.close')}
                hitSlop={8}
                className="h-9 w-9 items-center justify-center rounded-full bg-secondary/50 active:opacity-70"
              >
                <X size={18} color={themeColors.textMuted} />
              </Pressable>
            </View>

            {/* A saved expense is not copied: it becomes payment 1. */}
            {fromSavedExpense ? (
              <View className="mx-5 mt-2 flex-row items-center gap-3 rounded-2xl bg-secondary/50 px-4 py-3">
                <ReceiptText size={18} color={themeColors.textMuted} />
                <Text variant="caption" tone="muted" className="min-w-0 flex-1">
                  {I18n.t('instalments.convert_note', { count: choice.count })}
                </Text>
              </View>
            ) : null}

            <ScrollView
              contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
              keyboardShouldPersistTaps="handled"
            >
              <View className="gap-4 px-5 pt-4">
                {/* The answer first: what each payment comes to. */}
                <View className="items-center gap-4" accessibilityLiveRegion="polite">
                  {canSplit ? (
                    <>
                      <View className="items-center gap-1">
                        <PaymentAmount
                          amount={plan.regular}
                          evenAmount={splitInstalmentAmounts(effectiveTotal, choice.count)[0] ?? 0}
                          currency={currency}
                          perLabel={I18n.t(`instalments.per.${choice.frequency}`)}
                          money={money}
                          onChange={(amount) => {
                            if (amount != null && feeText.trim().length > 0) setFeeText('');
                            setChoice((previous) => ({ ...previous, amount }));
                          }}
                        />
                        {/* Only once the bank's amount is typed: the way back. */}
                        {plan.custom ? (
                          <Pressable
                            onPress={() => {
                              void triggerHaptic('selection');
                              setChoice((previous) => ({ ...previous, amount: null }));
                            }}
                            accessibilityRole="button"
                            hitSlop={8}
                            className="flex-row items-center gap-1.5 active:opacity-70"
                          >
                            <RotateCcw size={14} color={themeColors.primary} />
                            <Text variant="caption" tone="primary" className="font-semibold">
                              {I18n.t('instalments.split_evenly')}
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>
                      <PaymentTimeline
                        count={choice.count}
                        from={formatPlanDay(firstPaymentIso)}
                        to={formatPlanDay(plan.lastDate)}
                        lastAmount={plan.custom && plan.valid ? money(plan.last) : null}
                      />
                      {/* A purchase from a while back: say what saving adds. */}
                      {alreadyDue > 0 ? (
                        <View className="flex-row items-center gap-2 self-stretch rounded-xl bg-secondary/50 px-3 py-2.5">
                          <Info size={16} color={themeColors.textMuted} />
                          <Text variant="caption" tone="muted" className="min-w-0 flex-1">
                            {I18n.t(
                              alreadyDue === 1
                                ? 'instalments.already_due_one'
                                : 'instalments.already_due_other',
                              { count: alreadyDue },
                            )}
                          </Text>
                        </View>
                      ) : null}
                      {plan.custom &&
                      (!plan.valid ||
                        regularAmountImpliesOtherTotal(
                          effectiveTotal,
                          choice.count,
                          plan.regular,
                        )) ? (
                        <InterestTotal
                          sum={Math.round(plan.regular * 100 * choice.count) / 100}
                          needed={!plan.valid}
                          money={money}
                          onUse={(sum) => {
                            // Amount × payments is the new total, so the even
                            // split is the bank's amount exactly.
                            setTotalOverride(sum);
                            setFeeText('');
                            setChoice((previous) => ({
                              ...previous,
                              amount: null,
                              fee: null,
                            }));
                          }}
                        />
                      ) : null}
                    </>
                  ) : (
                    <View className="flex-row items-center gap-2.5 self-stretch rounded-2xl border border-border/30 bg-secondary/40 px-4 py-3.5">
                      <Info size={18} color={themeColors.textMuted} />
                      <Text variant="body" tone="muted" className="min-w-0 flex-1">
                        {hasTotal
                          ? I18n.t('instalments.total_too_small', { count: choice.count })
                          : I18n.t('instalments.enter_total_first')}
                      </Text>
                    </View>
                  )}
                </View>

                {/* How many: one count, stepped or picked from the common ones. */}
                <View className="gap-3 rounded-2xl border border-border/30 bg-secondary/40 p-3">
                  <View className="flex-row items-center justify-between gap-3 pl-1">
                    <Text variant="bodyStrong" className="shrink">
                      {I18n.t('instalments.payments_label')}
                    </Text>
                    <CountStepper
                      count={choice.count}
                      min={MIN_INSTALMENT_COUNT}
                      max={MAX_INSTALMENT_COUNT}
                      onChange={setCount}
                    />
                  </View>
                  {/* Always the same five: a count off them just leaves none picked. */}
                  <Segments<number>
                    options={INSTALMENT_COUNT_PRESETS.map((count) => ({
                      value: count,
                      label: String(count),
                    }))}
                    value={choice.count}
                    onChange={setCount}
                    inset
                  />
                </View>

                {/* How often. */}
                <View className="gap-3 rounded-2xl border border-border/30 bg-secondary/40 p-3">
                  <Text variant="bodyStrong" className="pl-1">
                    {I18n.t('instalments.frequency_label')}
                  </Text>
                  <Segments
                    options={INSTALMENT_FREQUENCIES.map((frequency) => ({
                      value: frequency,
                      label: I18n.t(`instalments.frequency.${frequency}`),
                    }))}
                    value={choice.frequency}
                    onChange={setFrequency}
                    inset
                  />
                </View>

                {/* The optional fee and the first payment's date, as one group. */}
                <View className="overflow-hidden rounded-2xl border border-border/30 bg-secondary/40">
                  {/* Optional interest or BNPL processing fee. */}
                  {hasTotal ? (
                    <View className="gap-2.5 border-b border-border/30 px-4 py-3.5">
                      <View className="flex-row items-center justify-between gap-2">
                        <Text variant="bodyStrong" className="shrink">
                          {I18n.t('instalments.fee_label')}
                        </Text>
                        <View className="flex-row rounded-full border border-border/30 bg-background/60 p-0.5">
                          {INSTALMENT_FEE_MODES.map((mode) => {
                            const selected = feeMode === mode;
                            const label =
                              mode === 'amount'
                                ? currencySymbol
                                : mode === 'percent'
                                  ? '%'
                                  : I18n.t(`instalments.fee_per.${choice.frequency}`);
                            return (
                              <Pressable
                                key={mode}
                                testID={`instalment-fee-mode-${mode}`}
                                onPress={() => {
                                  void triggerHaptic('selection');
                                  setFeeMode(mode);
                                }}
                                accessibilityRole="button"
                                accessibilityState={{ selected }}
                                className={cn(
                                  'h-8 min-w-[44px] items-center justify-center rounded-full px-2.5 active:opacity-70',
                                  selected ? 'border border-primary/40 bg-card' : '',
                                )}
                              >
                                <Text
                                  variant="caption"
                                  numberOfLines={1}
                                  className={cn(
                                    'font-medium',
                                    selected ? 'text-primary' : 'text-muted-foreground',
                                  )}
                                >
                                  {label}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                      <View className="flex-row items-center gap-2 rounded-xl border border-border/40 bg-background/60 px-3.5 py-2.5">
                        <TextInput
                          testID="instalment-fee-input"
                          value={feeText}
                          onChangeText={(text) => {
                            const next = text.replace(/[^0-9.,]/g, '');
                            if (!/^\d*(?:[.,]\d*)?$/.test(next)) return;
                            setFeeText(next);
                            if (choice.amount != null && Number(next.replace(',', '.')) > 0) {
                              setChoice((previous) => ({ ...previous, amount: null }));
                            }
                          }}
                          placeholder="0"
                          placeholderTextColor={themeColors.textMuted}
                          keyboardType="decimal-pad"
                          returnKeyType="done"
                          accessibilityLabel={I18n.t('instalments.fee_label')}
                          className="min-w-0 flex-1 text-[16px] font-medium text-foreground"
                          style={{ color: themeColors.text }}
                        />
                        <Text variant="caption" tone="muted">
                          {feeMode === 'amount'
                            ? currency
                            : feeMode === 'percent'
                              ? '%'
                              : I18n.t(`instalments.fee_per_spaced.${choice.frequency}`)}
                        </Text>
                        {feeText.length > 0 ? (
                          <Pressable
                            testID="instalment-fee-clear"
                            onPress={() => {
                              void triggerHaptic('selection');
                              setFeeText('');
                            }}
                            accessibilityRole="button"
                            accessibilityLabel={I18n.t('common.clear')}
                            hitSlop={8}
                            className="h-6 w-6 items-center justify-center rounded-full bg-secondary/70 active:opacity-70"
                          >
                            <X size={13} color={themeColors.textMuted} />
                          </Pressable>
                        ) : null}
                      </View>
                      {activeFee && feeSummary.feeAmount > 0 ? (
                        <Text variant="caption" tone="muted">
                          <Text variant="caption" tone="primary" className="font-semibold">
                            {I18n.t('instalments.fee_added', {
                              fee: money(feeSummary.feeAmount),
                            })}
                          </Text>
                          {` · ${I18n.t('instalments.fee_total', {
                            total: money(feeSummary.total),
                          })}`}
                        </Text>
                      ) : null}
                    </View>
                  ) : null}

                  {/* When the first payment falls: the form's own date. */}
                  <Pressable
                    onPress={() => {
                      void triggerHaptic('selection');
                      onPickFirstPayment({ ...nextChoiceWithFee(), totalOverride });
                    }}
                    accessibilityRole="button"
                    className="min-h-[52px] flex-row items-center gap-2 px-4 active:opacity-70"
                  >
                    <Text variant="bodyStrong" className="flex-1">
                      {I18n.t('instalments.first_payment')}
                    </Text>
                    <Text variant="body" tone="muted">
                      {startsToday
                        ? `${I18n.t('common.today')}, ${formatPlanDay(firstPaymentIso)}`
                        : formatPlanDay(firstPaymentIso)}
                    </Text>
                    <ChevronRight size={16} color={themeColors.textMuted} />
                  </Pressable>
                </View>

                <View className="gap-1">
                  <Button
                    testID="instalment-sheet-done"
                    onPress={() => {
                      void triggerHaptic('success');
                      if (totalOverride != null) onSetTotal(totalOverride);
                      onApply(nextChoiceWithFee());
                    }}
                    disabled={!canApply}
                    style={{ opacity: canApply ? 1 : 0.5 }}
                    accessibilityRole="button"
                  >
                    <Text>{I18n.t('common.done')}</Text>
                  </Button>
                  {value ? (
                    <Button variant="ghost" size="sm" onPress={onRemove} accessibilityRole="button">
                      <Text className="text-destructive">{I18n.t('instalments.remove')}</Text>
                    </Button>
                  ) : null}
                </View>
              </View>
            </ScrollView>
          </View>
        </Animated.View>
      </View>
    </ThemeModal>
  );
}

/**
 * The payment each period comes to, in large type. Tapping it types the
 * bank's own figure in its place; clearing it, or typing the even split,
 * goes back to the even split.
 */
function PaymentAmount({
  amount,
  evenAmount,
  currency,
  perLabel,
  money,
  onChange,
}: {
  amount: number;
  evenAmount: number;
  currency: string;
  perLabel: string;
  money: (amount: number) => string;
  onChange: (amount: number | null) => void;
}) {
  const themeColors = useThemeColors();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');

  const startEditing = () => {
    void triggerHaptic('selection');
    // Empty, with the current amount as the hint: typing replaces it (iOS
    // does not reliably select an autofocused field's text).
    setText('');
    setEditing(true);
  };
  const commit = () => {
    if (!editing) return;
    setEditing(false);
    Keyboard.dismiss();
    const parsed = Number(text.replace(',', '.'));
    if (!text.trim() || !Number.isFinite(parsed) || parsed <= 0) return;
    const cents = Math.round(parsed * 100) / 100;
    onChange(cents === evenAmount ? null : cents);
  };

  if (editing) {
    return (
      <View className="flex-row items-center gap-2">
        <Text variant="title" tone="muted">
          {currencySymbolForCode(currency)}
        </Text>
        <TextInput
          value={text}
          onChangeText={setText}
          onBlur={commit}
          onSubmitEditing={commit}
          autoFocus
          placeholder={amount.toFixed(2)}
          placeholderTextColor={themeColors.textMuted}
          keyboardType="decimal-pad"
          returnKeyType="done"
          accessibilityLabel={I18n.t('instalments.payment_amount')}
          className="min-w-[96px] border-b-2 border-primary/50 pb-0.5 text-[34px] font-bold text-foreground"
          style={{ color: themeColors.text }}
        />
        <Pressable
          onPress={commit}
          accessibilityRole="button"
          accessibilityLabel={I18n.t('common.done')}
          hitSlop={8}
          className="h-9 w-9 items-center justify-center rounded-full bg-primary active:opacity-70"
        >
          <Check size={18} color="#fff" strokeWidth={3} />
        </Pressable>
      </View>
    );
  }
  return (
    <Pressable
      onPress={startEditing}
      accessibilityRole="button"
      accessibilityLabel={`${money(amount)} ${perLabel}`}
      accessibilityHint={I18n.t('instalments.edit_amount_hint')}
      className="flex-row items-baseline gap-1.5 active:opacity-70"
    >
      <Text variant="display">{money(amount)}</Text>
      <Text variant="body" tone="muted">
        {perLabel}
      </Text>
      <View className="ml-0.5 self-center">
        <Pencil size={15} color={themeColors.textMuted} />
      </View>
    </Pressable>
  );
}

/**
 * When the bank's amount × payments is clearly more than the total (interest
 * or a fee), one quiet row offers that sum as the total. When the amount
 * leaves nothing for the last payment it is the only way on, so it is red.
 */
function InterestTotal({
  sum,
  needed,
  money,
  onUse,
}: {
  sum: number;
  needed: boolean;
  money: (amount: number) => string;
  onUse: (sum: number) => void;
}) {
  const themeColors = useThemeColors();
  const tint = needed ? themeColors.error : themeColors.textMuted;
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onUse(sum);
      }}
      accessibilityRole="button"
      className="flex-row items-center gap-3 self-stretch border-y border-border/30 py-2.5 active:opacity-70"
    >
      <Info size={18} color={tint} />
      <Text
        variant="body"
        tone={needed ? 'error' : 'muted'}
        className="min-w-0 flex-1"
        numberOfLines={1}
      >
        {I18n.t('instalments.total_with_interest', { amount: money(sum) })}
      </Text>
      <View className="rounded-full bg-primary/10 px-3 py-1">
        <Text variant="caption" tone="primary" className="font-semibold">
          {I18n.t('instalments.use_total')}
        </Text>
      </View>
    </Pressable>
  );
}

/** Past this many payments the dots would crowd: the track is drawn plain. */
const MAX_TIMELINE_DOTS = 24;

/** The plan at a glance: one dot per payment between the first and last dates. */
function PaymentTimeline({
  count,
  from,
  to,
  lastAmount,
}: {
  count: number;
  from: string;
  to: string;
  /** The last payment, under its dot, when it differs from the others. */
  lastAmount: string | null;
}) {
  const dots = count <= MAX_TIMELINE_DOTS ? count : 2;
  const lastLabel = I18n.t('instalments.last_short');
  return (
    <View
      className="gap-2 self-stretch"
      accessible
      accessibilityLabel={[`${from} – ${to}`, lastAmount ? `${lastLabel} ${lastAmount}` : null]
        .filter(Boolean)
        .join(', ')}
    >
      <View className="flex-row justify-between gap-2">
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {from}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {to}
        </Text>
      </View>
      <View className="h-2.5 flex-row items-center">
        {Array.from({ length: dots }, (_, index) => {
          const end = index === 0 || index === dots - 1;
          return (
            <React.Fragment key={index}>
              {index > 0 ? <View className="h-[1.5px] flex-1 bg-border" /> : null}
              <View
                className={cn(
                  'rounded-full',
                  end ? 'h-2.5 w-2.5 bg-primary' : 'h-1.5 w-1.5 bg-muted-foreground/40',
                )}
              />
            </React.Fragment>
          );
        })}
      </View>
      {lastAmount ? (
        <Text variant="caption" tone="muted" className="self-end" numberOfLines={1}>
          {`${lastLabel} · `}
          <Text variant="caption" tone="primary" className="font-semibold">
            {lastAmount}
          </Text>
        </Text>
      ) : null}
    </View>
  );
}

/**
 * A fixed row of equal segments. Unlike SegmentedToggle it may have none
 * picked (a count off the presets), and its segments never move.
 */
function Segments<T extends string | number>({
  options,
  value,
  onChange,
  inset = false,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  /** Sits inside a card: a darker track so it still reads as one control. */
  inset?: boolean;
}) {
  return (
    <View
      className={cn(
        'flex-row rounded-xl border border-border/30 p-1',
        inset ? 'bg-background/60' : 'bg-secondary/40',
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              if (!selected) onChange(option.value);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            className={cn(
              'h-10 flex-1 items-center justify-center rounded-lg border px-1 active:opacity-70',
              selected ? 'border-primary/40 bg-primary/15' : 'border-transparent',
            )}
          >
            <Text
              variant="body"
              numberOfLines={1}
              className={cn(
                'text-[15px]',
                selected ? 'font-semibold text-primary' : 'text-muted-foreground',
              )}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Holding − or + keeps stepping, after a short pause, this often. */
const STEP_REPEAT_DELAY_MS = 350;
const STEP_REPEAT_INTERVAL_MS = 90;

/** − count +, with the count always shown between the buttons. */
function CountStepper({
  count,
  min,
  max,
  onChange,
}: {
  count: number;
  min: number;
  max: number;
  onChange: (count: number) => void;
}) {
  const themeColors = useThemeColors();
  // The interval reads the newest count, not the one it started with.
  const countRef = useRef(count);
  countRef.current = count;
  const repeat = useRef<{
    delay?: ReturnType<typeof setTimeout>;
    tick?: ReturnType<typeof setInterval>;
  }>({});

  const stop = () => {
    clearTimeout(repeat.current.delay);
    clearInterval(repeat.current.tick);
    repeat.current = {};
  };
  useEffect(() => stop, []);

  const step = (delta: number) => {
    const next = Math.min(max, Math.max(min, countRef.current + delta));
    if (next === countRef.current) {
      stop();
      return;
    }
    countRef.current = next;
    onChange(next);
  };
  const start = (delta: number) => {
    stop();
    step(delta);
    repeat.current.delay = setTimeout(() => {
      repeat.current.tick = setInterval(() => step(delta), STEP_REPEAT_INTERVAL_MS);
    }, STEP_REPEAT_DELAY_MS);
  };

  const button = (delta: -1 | 1) => {
    const disabled = delta < 0 ? count <= min : count >= max;
    const Icon = delta < 0 ? Minus : Plus;
    return (
      <Pressable
        onPressIn={() => start(delta)}
        onPressOut={stop}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={I18n.t(
          delta < 0 ? 'instalments.fewer_payments' : 'instalments.more_payments',
        )}
        hitSlop={4}
        className="h-9 w-10 items-center justify-center rounded-lg active:bg-secondary"
        style={{ opacity: disabled ? 0.35 : 1 }}
      >
        <Icon size={16} color={themeColors.text} />
      </Pressable>
    );
  };

  return (
    <View className="flex-row items-center rounded-xl border border-border/30 bg-background/60 p-0.5">
      {button(-1)}
      <Text
        variant="bodyStrong"
        className="w-10 text-center text-[17px]"
        style={{ fontVariant: ['tabular-nums'] }}
      >
        {count}
      </Text>
      {button(1)}
    </View>
  );
}

const styles = StyleSheet.create({
  sheetShell: {
    maxHeight: '92%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
});
