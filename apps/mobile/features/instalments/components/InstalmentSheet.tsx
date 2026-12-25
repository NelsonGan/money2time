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
import {
  amountCharacters,
  filledMoney,
  filledNumber,
  parseTypedAmount,
  parseTypedPercent,
  phoneMark,
} from '~/utils/typedAmount';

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

function fillFee(fee: InstalmentFee | null | undefined, currency: string) {
  if (!fee?.value) return null;
  return fee.mode === 'amount' ? filledMoney(fee.value, currency) : filledNumber(fee.value);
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
  const filledFee = fillFee((draft ?? value)?.fee, currency);
  const [feeText, setFeeText] = useState<string>(filledFee?.text ?? '');
  const [totalOverride, setTotalOverride] = useState<number | null>(draft?.totalOverride ?? null);
  const [feeOpen, setFeeOpen] = useState(false);

  // Each opening starts from what the form holds, or the choice left off
  // when the date picker opened.
  useEffect(() => {
    if (!visible) return;
    const initial = draft ?? value ?? DEFAULT_INSTALMENT_CHOICE;
    setChoice({ count: initial.count, frequency: initial.frequency, amount: initial.amount });
    setFeeMode(initial.fee?.mode ?? 'percent_per_payment');
    setFeeText(fillFee(initial.fee, currency)?.text ?? '');
    setTotalOverride(draft?.totalOverride ?? null);
    setFeeOpen(false);
  }, [visible, value, draft, currency]);

  const readFee = (text: string) =>
    feeMode === 'amount'
      ? parseTypedAmount(text, currency, filledFee)
      : parseTypedPercent(text, filledFee);
  const parsedFeeValue = readFee(feeText);
  const badFee = feeText.trim() !== '' && parsedFeeValue === null;
  const activeFee = useMemo<InstalmentFee | null>(
    () =>
      parsedFeeValue !== null && parsedFeeValue > 0
        ? { mode: feeMode, value: parsedFeeValue }
        : null,
    [feeMode, parsedFeeValue],
  );
  const purchaseAmount = totalOverride ?? total;
  const feeSummary = computeInstalmentFee(purchaseAmount, choice.count, activeFee);
  const effectiveTotal = activeFee ? feeSummary.total : purchaseAmount;
  const currencySymbol = currencySymbolForCode(currency);

  const money = (amount: number) => formatAmount(amount, settings, { currencyCode: currency });
  /** The fee as the row shows it: RM50.00, 3% or 1.5%/mo. */
  const feeLabel = (fee: InstalmentFee) =>
    fee.mode === 'amount'
      ? money(fee.value)
      : fee.mode === 'percent'
        ? `${fee.value}%`
        : `${fee.value}${I18n.t(`instalments.fee_per.${choice.frequency}`)}`;
  const plan = useMemo(
    () => describeInstalmentChoice(choice, effectiveTotal, firstPaymentIso),
    [choice, effectiveTotal, firstPaymentIso],
  );
  const hasTotal = Number.isFinite(effectiveTotal) && effectiveTotal > 0;
  // A total under a cent a payment would make payments of zero.
  const canSplit = canSplitInstalments(effectiveTotal, choice.count);
  const canApply = canSplit && plan.valid && !badFee;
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
              <View className="gap-5 px-5 pt-4">
                {/* The answer first: what each payment comes to. */}
                <View className="items-center gap-3 pb-1" accessibilityLiveRegion="polite">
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
                        {/* When it runs, and the odd last payment when the bank's amount is set. */}
                        <Text variant="body" tone="muted" className="text-center">
                          {[
                            `${formatPlanDay(firstPaymentIso)} – ${formatPlanDay(plan.lastDate)}`,
                            plan.custom && plan.valid
                              ? I18n.t('instalments.last_amount', { amount: money(plan.last) })
                              : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </Text>
                        {/* Only once the bank's amount is typed: the way back. */}
                        {plan.custom ? (
                          <Pressable
                            onPress={() => {
                              void triggerHaptic('selection');
                              setChoice((previous) => ({ ...previous, amount: null }));
                            }}
                            accessibilityRole="button"
                            hitSlop={8}
                            className="mt-1 flex-row items-center gap-1.5 active:opacity-70"
                          >
                            <RotateCcw size={14} color={themeColors.primary} />
                            <Text variant="caption" tone="primary" className="font-semibold">
                              {I18n.t('instalments.split_evenly')}
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>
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
                    <View className="flex-row items-center gap-2.5 self-stretch rounded-2xl bg-secondary/40 px-4 py-3.5">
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
                <View className="gap-2.5">
                  <View className="flex-row items-center justify-between gap-3">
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
                  />
                </View>

                {/* How often. */}
                <View className="gap-2.5">
                  <Text variant="bodyStrong">{I18n.t('instalments.frequency_label')}</Text>
                  <Segments
                    options={INSTALMENT_FREQUENCIES.map((frequency) => ({
                      value: frequency,
                      label: I18n.t(`instalments.frequency.${frequency}`),
                    }))}
                    value={choice.frequency}
                    onChange={setFrequency}
                  />
                </View>

                {/* The optional fee and the first payment's date: one grouped list. */}
                <View className="overflow-hidden rounded-2xl bg-secondary/40">
                  {hasTotal ? (
                    <>
                      <ListRow
                        testID="instalment-fee-row"
                        label={I18n.t('instalments.fee_label')}
                        value={activeFee ? feeLabel(activeFee) : I18n.t('common.none')}
                        valueTone={activeFee ? 'primary' : 'muted'}
                        expanded={feeOpen}
                        onPress={() => {
                          void triggerHaptic('selection');
                          setFeeOpen((open) => !open);
                        }}
                      />
                      {/* Optional interest or BNPL processing fee, opened in place. */}
                      {feeOpen || badFee ? (
                        <View className="gap-2.5 px-4 pb-4">
                          <Segments<InstalmentFeeMode>
                            options={INSTALMENT_FEE_MODES.map((mode) => ({
                              value: mode,
                              label:
                                mode === 'amount'
                                  ? currencySymbol
                                  : mode === 'percent'
                                    ? '%'
                                    : I18n.t(`instalments.fee_per.${choice.frequency}`),
                            }))}
                            value={feeMode}
                            onChange={(mode) => {
                              void triggerHaptic('selection');
                              // 3.125% is not a fee of 3.125: it is typed again.
                              if ((mode === 'amount') !== (feeMode === 'amount')) setFeeText('');
                              setFeeMode(mode);
                            }}
                            size="small"
                            testIDPrefix="instalment-fee-mode-"
                          />
                          <View
                            className={cn(
                              'h-11 flex-row items-center gap-2 rounded-xl border bg-background/60 px-3.5',
                              badFee ? 'border-destructive/40' : 'border-transparent',
                            )}
                          >
                            <TextInput
                              testID="instalment-fee-input"
                              value={feeText}
                              onChangeText={(text) => {
                                const next = amountCharacters(text);
                                setFeeText(next);
                                if (choice.amount != null && (readFee(next) ?? 0) > 0) {
                                  setChoice((previous) => ({ ...previous, amount: null }));
                                }
                              }}
                              autoFocus={!activeFee}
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
                                className="h-6 w-6 items-center justify-center rounded-full bg-secondary active:opacity-70"
                              >
                                <X size={13} color={themeColors.textMuted} />
                              </Pressable>
                            ) : null}
                          </View>
                          {badFee ? (
                            <Text variant="caption" tone="error">
                              {I18n.t('form_errors.amount_invalid')}
                            </Text>
                          ) : null}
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
                      <View className="mx-4 h-[0.5px] bg-border" />
                    </>
                  ) : null}

                  {/* When the first payment falls: the form's own date. */}
                  <ListRow
                    label={I18n.t('instalments.first_payment')}
                    value={
                      startsToday
                        ? `${I18n.t('common.today')}, ${formatPlanDay(firstPaymentIso)}`
                        : formatPlanDay(firstPaymentIso)
                    }
                    onPress={() => {
                      // The sheet comes back with what it leaves with, so not without the fee.
                      if (badFee) return;
                      void triggerHaptic('selection');
                      onPickFirstPayment({ ...nextChoiceWithFee(), totalOverride });
                    }}
                  />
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
    const parsed = parseTypedAmount(text, currency);
    if (parsed === null || parsed <= 0) return;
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
          placeholder={phoneMark(amount.toFixed(2))}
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

/**
 * A fixed row of equal segments, iOS style: a plain track and one filled
 * thumb. Unlike SegmentedToggle it may have none picked (a count off the
 * presets), and its segments never move.
 */
function Segments<T extends string | number>({
  options,
  value,
  onChange,
  size = 'default',
  testIDPrefix,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  size?: 'default' | 'small';
  testIDPrefix?: string;
}) {
  const small = size === 'small';
  return (
    <View className="flex-row rounded-full bg-secondary/60 p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            testID={testIDPrefix ? `${testIDPrefix}${option.value}` : undefined}
            onPress={() => {
              if (!selected) onChange(option.value);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            className={cn(
              'flex-1 items-center justify-center rounded-full px-1 active:opacity-70',
              small ? 'h-8' : 'h-10',
              selected ? 'bg-primary' : '',
            )}
          >
            <Text
              variant="body"
              numberOfLines={1}
              className={cn(
                small ? 'text-[14px]' : 'text-[15px]',
                selected ? 'font-semibold text-primary-foreground' : 'text-muted-foreground',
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

/** One row of the grouped list: label, value, chevron. */
function ListRow({
  label,
  value,
  valueTone = 'muted',
  expanded,
  onPress,
  testID,
}: {
  label: string;
  value: string;
  valueTone?: 'muted' | 'primary';
  /** Set for a row that opens in place: the chevron turns down while open. */
  expanded?: boolean;
  onPress: () => void;
  testID?: string;
}) {
  const themeColors = useThemeColors();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={expanded == null ? undefined : { expanded }}
      className="min-h-[52px] flex-row items-center gap-2 px-4 active:opacity-70"
    >
      <Text variant="body" className="flex-1 font-medium">
        {label}
      </Text>
      <Text variant="body" tone={valueTone} numberOfLines={1} className="shrink">
        {value}
      </Text>
      <View style={expanded ? { transform: [{ rotate: '90deg' }] } : undefined}>
        <ChevronRight size={16} color={themeColors.textMuted} />
      </View>
    </Pressable>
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
    delta?: number;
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
    repeat.current.delta = delta;
    repeat.current.delay = setTimeout(() => {
      repeat.current.tick = setInterval(() => step(delta), STEP_REPEAT_INTERVAL_MS);
    }, STEP_REPEAT_DELAY_MS);
  };
  // A touch steps on press-in. TalkBack's double tap, Switch Access and a
  // keyboard press send only a click, which reaches onPress without a
  // press-in, so onPress steps once unless a touch on that button already did.
  const touching = useRef<Record<number, boolean>>({});

  const button = (delta: -1 | 1) => {
    const disabled = delta < 0 ? count <= min : count >= max;
    const Icon = delta < 0 ? Minus : Plus;
    return (
      <Pressable
        onPressIn={() => {
          touching.current[delta] = true;
          start(delta);
        }}
        onPressOut={() => {
          // Pressability can send a quick tap's press-out late, after the
          // other button is already held: leave that button's repeat alone.
          if (repeat.current.delta === delta) stop();
          // onPress for this touch runs before this timer.
          setTimeout(() => {
            touching.current[delta] = false;
          });
        }}
        onPress={() => {
          if (!touching.current[delta]) step(delta);
        }}
        // The step already happened on press-in; no click when the finger lifts.
        android_disableSound
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={I18n.t(
          delta < 0 ? 'instalments.fewer_payments' : 'instalments.more_payments',
        )}
        hitSlop={4}
        className="h-9 w-10 items-center justify-center rounded-full active:bg-secondary"
        style={{ opacity: disabled ? 0.35 : 1 }}
      >
        <Icon size={16} color={themeColors.text} />
      </Pressable>
    );
  };

  return (
    <View className="flex-row items-center rounded-full bg-secondary/60 p-0.5">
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
