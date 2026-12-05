import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, TextInput, type TextInputInstance, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FatButton, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';

import { parseTaxAmount } from '../lib/format';

interface TaxAmountSheetProps {
  visible: boolean;
  currency: string;
  /** Asks for a description too: an amount typed in, not part of an entry. */
  withLabel: boolean;
  descriptionPlaceholder?: string;
  initialAmount?: number | null;
  initialLabel?: string | null;
  onClose: () => void;
  onSave: (amount: number, label: string) => void;
}

/** Types in an amount claimed (and, for a typed-in claim, what it is). */
export function TaxAmountSheet({
  visible,
  currency,
  withLabel,
  descriptionPlaceholder,
  initialAmount,
  initialLabel,
  onClose,
  onSave,
}: TaxAmountSheetProps) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [amountText, setAmountText] = useState('');
  const [label, setLabel] = useState('');
  const amountInputRef = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (!visible) return;
    setAmountText(initialAmount != null ? String(initialAmount) : '');
    setLabel(initialLabel ?? '');
  }, [initialAmount, initialLabel, visible]);

  const parsed = parseTaxAmount(amountText);
  const valid = parsed > 0 && (!withLabel || !!label.trim());

  const save = () => {
    if (!valid) return;
    onSave(Math.round(parsed * 100) / 100, label.trim());
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      avoidKeyboard
      maxHeight="92%"
      style={{ paddingBottom: Math.max(insets.bottom, 16) + 4 }}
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
                value={label}
                onChangeText={setLabel}
                placeholder={
                  descriptionPlaceholder ?? I18n.t('tax_relief.line.description_placeholder')
                }
                placeholderTextColor={themeColors.textMuted}
                maxLength={80}
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => amountInputRef.current?.focus()}
                className="rounded-2xl border border-border/40 bg-card px-4 py-3 text-[16px]"
                style={{ color: themeColors.text }}
                accessibilityLabel={I18n.t('tax_relief.line.description_label')}
              />
            </View>
          ) : null}
          <View className="gap-1.5">
            <Text variant="caption" tone="muted">
              {I18n.t('tax_relief.line.amount_label', { currency })}
            </Text>
            <TextInput
              ref={amountInputRef}
              value={amountText}
              onChangeText={setAmountText}
              placeholder="0.00"
              placeholderTextColor={themeColors.textMuted}
              keyboardType="decimal-pad"
              returnKeyType="done"
              onSubmitEditing={save}
              autoFocus={!withLabel}
              className="rounded-2xl border border-border/40 bg-card px-4 py-3 text-[22px] font-semibold"
              style={{ color: themeColors.text }}
              accessibilityLabel={I18n.t('tax_relief.line.amount_label', {
                currency,
              })}
            />
          </View>
          <FatButton
            label={I18n.t('common.save')}
            onPress={save}
            disabled={!valid}
            haptic="success"
          />
        </View>
      </ScrollView>
    </BottomSheetModal>
  );
}
