import { Image } from 'expo-image';
import { Camera, CircleCheck } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  TextInput,
  type TextInputInstance,
  View,
} from 'react-native';
import { useKeyboardState } from 'react-native-keyboard-controller';

import { CategoryEmoji, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import {
  evaluateExpression,
  sanitizeInitialAmount,
} from '~/features/transactions/components/editor/calculatorEngine';
import { MiniNumpad } from '~/features/transactions/components/editor/MiniNumpad';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import type { ReceiptSource } from '~/services/receiptPicker';
import { deleteReceiptImage, getReceiptUri, isPdfReceipt } from '~/services/userAssets';
import { currencySymbolForCode } from '~/utils/currency';

import { useReceiptPrompt } from '../hooks/useSnapReceipt';
import { formatTaxMoney } from '../lib/format';

interface TaxAmountSheetProps {
  visible: boolean;
  currency: string;
  /** Asks for a description too: an amount typed in, not part of an entry. */
  withLabel: boolean;
  /** Asks for a receipt photo too: a typed-in amount on a line that needs receipts. */
  withReceipt?: boolean;
  descriptionPlaceholder?: string;
  initialAmount?: number | null;
  initialLabel?: string | null;
  initialReceiptUri?: string | null;
  /**
   * What the amount typed so far would take off the tax, shown under it as it
   * is typed. Absent when there is no estimate to show (no income entered, no
   * Pro, or a line that adds income).
   */
  taxSaving?: ((amount: number) => number) | null;
  onClose: () => void;
  /** `receiptUri`: the photo to keep (null for none); the caller deletes a replaced one. */
  onSave: (amount: number, label: string, receiptUri: string | null) => void;
}

/**
 * Types in an amount claimed on the app's calculator pad (and, for a typed-in
 * claim, what it is and, on a line that needs receipts, its receipt photo),
 * with the tax it saves updating as it is typed.
 */
export function TaxAmountSheet({
  visible,
  currency,
  withLabel,
  withReceipt = false,
  descriptionPlaceholder,
  initialAmount,
  initialLabel,
  initialReceiptUri,
  taxSaving,
  onClose,
  onSave,
}: TaxAmountSheetProps) {
  const themeColors = useThemeColors();
  const askForReceipt = useReceiptPrompt();
  const [expression, setExpression] = useState('');
  // Remounts the pad on each open, seeded with that open's amount.
  const [padKey, setPadKey] = useState(0);
  // The description has focus (the pad steps aside while its keyboard shows).
  const [labelFocused, setLabelFocused] = useState(false);
  const [label, setLabel] = useState('');
  const [receiptUri, setReceiptUri] = useState<string | null>(null);
  // Photos taken in this sheet and not yet saved with a claim: dropped on close.
  const pickedRef = useRef<string[]>([]);
  // Where the last pick came from, for the analytics event sent on save.
  const sourceRef = useRef<ReceiptSource>('camera');
  const labelInputRef = useRef<TextInputInstance>(null);

  // The pad steps aside only while the description has the on-screen
  // keyboard: Android's Back hides it without a blur, and a hardware keyboard
  // never shows it, and either way the pad (and its Save key) must stay.
  const keyboardVisible = useKeyboardState((state) => state.isVisible);
  const padHidden = labelFocused && keyboardVisible;

  useEffect(() => {
    if (!visible) return;
    setExpression(initialAmount != null ? sanitizeInitialAmount(String(initialAmount)) : '');
    setPadKey((key) => key + 1);
    setLabelFocused(false);
    setLabel(initialLabel ?? '');
    setReceiptUri(initialReceiptUri ?? null);
    pickedRef.current = [];
  }, [initialAmount, initialLabel, initialReceiptUri, visible]);

  const parsed = Math.max(0, evaluateExpression(expression));
  const valid = parsed > 0 && (!withLabel || !!label.trim());
  // Not rerun for each letter of the description.
  const saving = useMemo(
    () => (taxSaving && parsed > 0 ? taxSaving(parsed) : null),
    [taxSaving, parsed],
  );
  // Shown in whole units: a saving under half of one reads as none.
  const savingText =
    saving == null
      ? null
      : Math.round(saving) > 0
        ? I18n.t('tax_relief.line.saves_live', {
            amount: formatTaxMoney(saving, currency, true),
          })
        : I18n.t('tax_relief.line.saves_none');
  const symbol = currencySymbolForCode(currency);
  const amountText = `${symbol}${expression || '0'}`;
  const keptReceipt = withReceipt ? receiptUri : (initialReceiptUri ?? null);

  const dropPicked = (keep: string | null) => {
    for (const path of pickedRef.current) if (path !== keep) deleteReceiptImage(path);
    pickedRef.current = [];
  };

  const close = () => {
    dropPicked(null);
    onClose();
  };

  const save = () => {
    if (!valid) {
      void triggerHaptic('warning');
      // The pad has no disabled state: point at the missing description.
      if (parsed > 0 && withLabel && !label.trim()) labelInputRef.current?.focus();
      return;
    }
    void triggerHaptic('success');
    dropPicked(keptReceipt);
    // Counted once it is kept with the claim, not when picked: closing the
    // sheet drops a pick.
    if (withReceipt && keptReceipt && keptReceipt !== (initialReceiptUri ?? null)) {
      void trackEvent(AnalyticsEvents.TAX_RECEIPT_SNAPPED, {
        source: sourceRef.current,
        target: 'amount',
      });
    }
    onSave(Math.round(parsed * 100) / 100, label.trim(), keptReceipt);
  };

  const pickReceipt = () =>
    askForReceipt({
      title: I18n.t('transactions.editor.receipt.label'),
      // Swapping the one this claim holds (or a pick not saved yet) adds none.
      replacing: !!receiptUri || !!initialReceiptUri,
      onSaved: (path, source) => {
        pickedRef.current.push(path);
        sourceRef.current = source;
        setReceiptUri(path);
      },
      onBlocked: close,
    });

  const openReceiptActions = () => {
    void triggerHaptic('selection');
    Alert.alert(I18n.t('transactions.editor.receipt.label'), undefined, [
      { text: I18n.t('transactions.editor.receipt.replace'), onPress: pickReceipt },
      {
        text: I18n.t('transactions.editor.receipt.remove'),
        style: 'destructive',
        onPress: () => setReceiptUri(null),
      },
      { text: I18n.t('common.cancel'), style: 'cancel' },
    ]);
  };

  const receiptFileUri = receiptUri ? getReceiptUri(receiptUri) : null;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={close}
      avoidKeyboard
      maxHeight="92%"
      // The pad brings its own bottom inset.
      style={padHidden ? { paddingBottom: 16 } : null}
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-4 px-6 pt-4">
          <Text variant="heading">{I18n.t('tax_relief.line.amount_title')}</Text>
          {withLabel ? (
            <View className="gap-1.5">
              <Text variant="caption" tone="muted">
                {I18n.t('tax_relief.line.description_label')}
              </Text>
              <TextInput
                ref={labelInputRef}
                value={label}
                onChangeText={setLabel}
                placeholder={
                  descriptionPlaceholder ?? I18n.t('tax_relief.line.description_placeholder')
                }
                placeholderTextColor={themeColors.textMuted}
                maxLength={80}
                returnKeyType="next"
                submitBehavior="blurAndSubmit"
                onFocus={() => setLabelFocused(true)}
                onBlur={() => setLabelFocused(false)}
                className="rounded-2xl border border-border/40 bg-card px-4 py-3 text-[16px]"
                style={{ color: themeColors.text }}
                accessibilityLabel={I18n.t('tax_relief.line.description_label')}
              />
            </View>
          ) : null}
          <Pressable
            onPress={Keyboard.dismiss}
            accessible
            accessibilityLabel={I18n.t('tax_relief.line.amount_label', { currency })}
            // The label replaces the children's text: the saving goes here too.
            accessibilityValue={{ text: savingText ? `${amountText}, ${savingText}` : amountText }}
            testID="tax-amount-value"
            className="items-center gap-1 rounded-3xl border border-border/40 bg-card px-4 py-4"
          >
            <Text variant="caption" tone="muted">
              {I18n.t('tax_relief.line.amount_label', { currency })}
            </Text>
            <Text
              variant="display"
              numberOfLines={1}
              adjustsFontSizeToFit
              tone={expression ? undefined : 'muted'}
              className="text-center"
              {...REPLAY_PRIVATE}
            >
              {amountText}
            </Text>
            {saving != null ? (
              <View testID="tax-amount-saving" className="min-h-5 justify-center">
                <Text
                  variant="caption"
                  tone={Math.round(saving) > 0 ? 'success' : 'muted'}
                  className="font-semibold"
                >
                  {savingText}
                </Text>
              </View>
            ) : null}
          </Pressable>
          {withReceipt ? (
            <View className="gap-1.5">
              <Text variant="caption" tone="muted">
                {I18n.t('transactions.editor.receipt.label')}
              </Text>
              {receiptUri ? (
                <Pressable
                  onPress={openReceiptActions}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('transactions.editor.receipt.label')}
                  className="flex-row items-center gap-3 rounded-2xl border border-border/40 bg-card p-2 active:opacity-70"
                >
                  {receiptFileUri && isPdfReceipt(receiptFileUri) ? (
                    <View className="h-12 w-12 items-center justify-center rounded-xl bg-secondary/60">
                      <CategoryEmoji icon="document" size={32} />
                    </View>
                  ) : receiptFileUri ? (
                    <Image
                      source={{ uri: receiptFileUri }}
                      style={{ width: 48, height: 48, borderRadius: 12 }}
                      contentFit="cover"
                      {...REPLAY_PRIVATE}
                    />
                  ) : null}
                  <CircleCheck size={16} color={themeColors.success} />
                  <Text variant="body" tone="success" className="flex-1">
                    {I18n.t('tax_relief.receipt')}
                  </Text>
                  <Text variant="caption" tone="primary" className="pr-2 font-semibold">
                    {I18n.t('transactions.editor.receipt.replace')}
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={pickReceipt}
                  accessibilityRole="button"
                  className="flex-row items-center justify-center gap-2 rounded-2xl border border-dashed border-border/60 bg-card px-4 py-3 active:opacity-70"
                >
                  <Camera size={18} color={themeColors.primary} />
                  <Text variant="bodyStrong" tone="primary">
                    {I18n.t('tax_relief.snap_receipt')}
                  </Text>
                </Pressable>
              )}
            </View>
          ) : null}
        </View>
      </ScrollView>
      {/* Kept mounted while the description has the keyboard, so what was
          typed on it stays. */}
      <View className="pt-4" style={padHidden ? { display: 'none' } : null}>
        <MiniNumpad
          key={padKey}
          initialExpression={initialAmount != null ? String(initialAmount) : ''}
          onValueChange={setExpression}
          onConfirm={save}
          confirmLabel={I18n.t('common.save')}
        />
      </View>
    </BottomSheetModal>
  );
}
