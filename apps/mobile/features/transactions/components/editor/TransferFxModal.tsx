import { ArrowRight, ArrowRightLeft, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, TextInput, View } from 'react-native';

import { Text, ThemeModal } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { RateTable } from '~/types';
import { convert, currencySymbolForCode, resolveRate } from '~/utils/currency';
import {
  type Filled,
  filledMoney,
  numberInputText,
  parseTypedAmount,
  parseTypedRate,
} from '~/utils/typedAmount';

interface TransferFxModalProps {
  visible: boolean;
  fromCurrency: string;
  toCurrency: string;
  /** Sent amount in the from-currency. */
  fromAmount: number;
  rateTable: RateTable;
  /** Current received amount (to-currency); empty string means "auto". */
  toAmount: string;
  /** Exact current rate when the caller already has a frozen conversion snapshot. */
  initialRate?: number | null;
  /** Optional copy overrides let other transaction conversions reuse this UI. */
  title?: string;
  targetAmountLabel?: string;
  onClose: () => void;
  /** `toAmount` is a plain number ("22.5"), whatever marks were typed. */
  onApply: (toAmount: string, rate?: number) => void;
}

/**
 * A computed rate for its field: 6 places, or 6 digits of one below 1. Only the
 * text is rounded. A rounded rupiah rate, applied untouched, moved the amount.
 */
function filledFxRate(n: number): Filled | null {
  if (!Number.isFinite(n) || n <= 0) return null;
  const shown = n >= 1 ? Math.round(n * 1e6) / 1e6 : Number(n.toPrecision(6));
  return { text: numberInputText(shown), value: n };
}

export function TransferFxModal({
  visible,
  fromCurrency,
  toCurrency,
  fromAmount,
  rateTable,
  toAmount,
  initialRate,
  title,
  targetAmountLabel,
  onClose,
  onApply,
}: TransferFxModalProps) {
  const themeColors = useThemeColors();
  const [rateStr, setRateStr] = useState('');
  const [rateFilled, setRateFilled] = useState<Filled | null>(null);
  const [receivedStr, setReceivedStr] = useState('');
  // An amount this modal worked out can have more decimals than it shows.
  const [receivedFilled, setReceivedFilled] = useState<Filled | null>(null);
  const readReceived = (text: string) => {
    const value = parseTypedAmount(text, toCurrency, receivedFilled);
    return value !== null && value > 0 ? value : null;
  };
  const rate = parseTypedRate(rateStr, rateFilled);
  const received = readReceived(receivedStr);
  const fillRate = useCallback((value: number) => {
    const filled = filledFxRate(value);
    setRateStr(filled?.text ?? '');
    setRateFilled(filled);
  }, []);
  const fillReceived = useCallback(
    (value: number) => {
      const known = Number.isFinite(value) && value > 0;
      const filled = known ? filledMoney(Math.round(value * 1e6) / 1e6, toCurrency) : null;
      setReceivedStr(filled?.text ?? '');
      setReceivedFilled(filled);
    },
    [toCurrency],
  );

  // Seed the fields whenever the sheet opens from the current received amount
  // (or the latest cached rate when the user hasn't overridden it), and again
  // when the rates arrive or refresh, until something is typed.
  const typed = useRef(false);
  useEffect(() => {
    if (!visible) {
      typed.current = false;
      return;
    }
    if (typed.current) return;
    const fallbackRate = resolveRate(fromCurrency, toCurrency, rateTable) ?? 0;
    const initial = toAmount.trim()
      ? Number(toAmount)
      : convert(fromAmount, fromCurrency, toCurrency, rateTable).value;
    const effectiveRate =
      initialRate != null && Number.isFinite(initialRate) && initialRate > 0
        ? initialRate
        : fromAmount > 0 && Number.isFinite(initial) && initial > 0
          ? initial / fromAmount
          : fallbackRate;
    fillRate(effectiveRate);
    fillReceived(initial);
  }, [
    visible,
    fromCurrency,
    toCurrency,
    fromAmount,
    rateTable,
    toAmount,
    initialRate,
    fillRate,
    fillReceived,
  ]);

  const handleRateChange = (text: string) => {
    typed.current = true;
    setRateStr(text);
    const r = parseTypedRate(text, rateFilled);
    if (r !== null && fromAmount > 0) {
      fillReceived(r * fromAmount);
    }
  };

  const handleReceivedChange = (text: string) => {
    typed.current = true;
    setReceivedStr(text);
    const v = readReceived(text);
    if (v !== null && fromAmount > 0) fillRate(v / fromAmount);
  };

  const handleDone = () => {
    if (rate === null || received === null) return;
    void triggerHaptic('selection');
    Keyboard.dismiss();
    onApply(String(received), rate);
    onClose();
  };

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  const valid = rate !== null && received !== null;
  const rateLabel = I18n.t('transactions.editor.fx_rate');
  const amountLabel = targetAmountLabel ?? I18n.t('transactions.editor.fx_received');

  const rateFieldStyle = {
    flex: 1,
    minWidth: 104,
    color: themeColors.text,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    paddingVertical: 4,
    textAlign: 'right' as const,
    fontSize: 16,
    fontWeight: '600' as const,
  };
  const amountFieldStyle = {
    flex: 1,
    minHeight: 44,
    color: themeColors.text,
    paddingHorizontal: 0,
    paddingVertical: 0,
    textAlign: 'right' as const,
    fontSize: 30,
    fontWeight: '700' as const,
  };

  return (
    <ThemeModal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <Pressable
        className="flex-1 items-center justify-center bg-black/45 px-5"
        onPress={handleClose}
      >
        <Pressable
          className="w-full max-w-[360px] overflow-hidden rounded-[30px] border border-border/30 bg-background shadow-float"
          onPress={(e) => e.stopPropagation()}
        >
          <View className="flex-row items-center gap-3 px-5 pb-4 pt-5">
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.close')}
              hitSlop={8}
              className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
            >
              <X size={17} color={themeColors.textMuted} />
            </Pressable>
            <View className="min-w-0 flex-1">
              <Text variant="subheading" numberOfLines={1}>
                {title ?? I18n.t('transactions.editor.fx_title')}
              </Text>
              <View className="mt-0.5 flex-row items-center gap-1.5">
                <Text variant="caption" tone="muted">
                  {fromCurrency}
                </Text>
                <ArrowRightLeft size={12} color={themeColors.textMuted} strokeWidth={2.2} />
                <Text variant="caption" tone="muted">
                  {toCurrency}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={handleDone}
              disabled={!valid}
              accessibilityRole="button"
              accessibilityState={{ disabled: !valid }}
              className="h-9 items-center justify-center rounded-pill bg-primary px-4 shadow-glow active:opacity-90 disabled:opacity-40"
            >
              <Text variant="caption" tone="inverse">
                {I18n.t('common.done')}
              </Text>
            </Pressable>
          </View>

          <View className="px-5 pb-5">
            <View className="rounded-[22px] border border-primary/20 bg-primary/10 px-4 pb-3 pt-3.5">
              <View className="flex-row items-center justify-between gap-3">
                <Text variant="caption" tone="muted">
                  {amountLabel}
                </Text>
                <View className="rounded-full bg-background/80 px-2.5 py-1">
                  <Text variant="caption" style={{ color: themeColors.primary }}>
                    {toCurrency}
                  </Text>
                </View>
              </View>
              <View className="mt-1 flex-row items-center gap-3">
                <Text style={{ color: themeColors.primary, fontSize: 24, fontWeight: '600' }}>
                  {currencySymbolForCode(toCurrency)}
                </Text>
                <TextInput
                  value={receivedStr}
                  onChangeText={handleReceivedChange}
                  keyboardType="decimal-pad"
                  accessibilityLabel={amountLabel}
                  placeholder="0"
                  placeholderTextColor={themeColors.textMuted}
                  allowFontScaling={false}
                  selectTextOnFocus
                  selectionColor={themeColors.primary}
                  style={amountFieldStyle}
                />
              </View>
            </View>

            <View className="mt-3 rounded-[18px] border border-border/30 bg-card px-4 py-3.5">
              <Text variant="caption" tone="muted">
                {rateLabel}
              </Text>
              <View className="mt-2 flex-row items-center gap-2">
                <Text variant="caption" tone="muted">
                  1 {fromCurrency}
                </Text>
                <ArrowRight size={14} color={themeColors.textMuted} />
                <TextInput
                  value={rateStr}
                  onChangeText={handleRateChange}
                  keyboardType="decimal-pad"
                  accessibilityLabel={rateLabel}
                  placeholder="0"
                  placeholderTextColor={themeColors.textMuted}
                  allowFontScaling={false}
                  selectTextOnFocus
                  selectionColor={themeColors.primary}
                  style={rateFieldStyle}
                />
                <Text variant="caption" tone="muted">
                  {toCurrency}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </ThemeModal>
  );
}
