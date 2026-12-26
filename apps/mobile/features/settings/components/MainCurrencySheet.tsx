import { TriangleAlert } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Keyboard, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { placeForCurrency } from '~/components/postcard/places';
import { PostcardSheet } from '~/components/postcard/PostcardSheet';
import { Button, Text } from '~/components/ui';
import { CurrencyList } from '~/components/ui/CurrencyList';
import { useApp } from '~/context/AppContext';
import { renderCurrencyNote } from '~/features/settings/components/moneyChanger/Banknote';
import { useKeyboardHeight } from '~/hooks/useKeyboardHeight';
import { useThemeColors } from '~/hooks/useThemeColors';
import { getDeviceRegionCode, I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { currencySymbolForCode, formatFxRate } from '~/utils/currency';
import { parseTypedRate } from '~/utils/typedAmount';

/**
 * Changes the ledger's main currency. The card at the top goes to the picked
 * currency's country, and what the change means is asked under it, in the same
 * sheet: nothing is changed until that is confirmed.
 */
export function MainCurrencySheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { settings, activeLedger, rateTable, changeMainCurrency, fxCurrencies } = useApp();
  const keyboardUp = useKeyboardHeight() > 0;
  const reporting = settings.currencyCode;
  // The rate is the one known at the pick: a refresh must not replace what is being
  // confirmed, or typed, with another.
  const [picked, setPicked] = useState<{
    ledgerId: string;
    from: string;
    to: string;
    knownRate?: number;
  } | null>(null);
  // However it was closed, it opens on the list the next time.
  if (!visible && picked) setPicked(null);
  // Another ledger opened, or its currency changed on another phone, while this was open.
  const target =
    picked && picked.ledgerId === activeLedger.id && picked.from === reporting ? picked.to : null;
  const code = target ?? reporting;
  // The one in use and the ones already tracked are the likely picks.
  const pinned = useMemo(
    () => [...new Set([reporting, ...fxCurrencies])],
    [fxCurrencies, reporting],
  );

  const confirm = (rate: number) => {
    if (!target) return;
    try {
      changeMainCurrency({ ledgerId: activeLedger.id, from: reporting, to: target, rate });
      void triggerHaptic('success');
      onClose();
    } catch (error) {
      Alert.alert(
        I18n.t('errors.generic_operation_failed'),
        error instanceof Error && /^[A-Z]{3}$/.test(error.message)
          ? I18n.t('exchange_rates.add_currency') + ' · ' + error.message
          : undefined,
      );
    }
  };

  return (
    <PostcardSheet
      visible={visible}
      onClose={onClose}
      title={I18n.t(target ? 'exchange_rates.change_title' : 'exchange_rates.main_currency')}
      place={placeForCurrency(code, settings.locale, getDeviceRegionCode())}
      locale={settings.locale}
      currencyCode={code}
      currencySymbol={currencySymbolForCode(code)}
      low={keyboardUp}
      action={
        target ? { label: I18n.t('common.cancel'), onPress: () => setPicked(null) } : undefined
      }
    >
      {target ? (
        <ConfirmChange
          from={reporting}
          to={target}
          knownRate={picked?.knownRate}
          onConfirm={confirm}
        />
      ) : (
        <CurrencyList
          selectedCode={reporting}
          pinnedCodes={pinned}
          renderSymbol={renderCurrencyNote}
          onSelect={(to) => {
            void triggerHaptic('selection');
            Keyboard.dismiss();
            if (to === reporting) {
              onClose();
              return;
            }
            setPicked({
              ledgerId: activeLedger.id,
              from: reporting,
              to,
              knownRate: rateTable.rates[to],
            });
          }}
        />
      )}
    </PostcardSheet>
  );
}

function ConfirmChange({
  from,
  to,
  knownRate,
  onConfirm,
}: {
  from: string;
  to: string;
  knownRate?: number;
  onConfirm: (rate: number) => void;
}) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const rate = knownRate ?? parseTypedRate(text);
  const canConvert = rate !== null && Number.isFinite(rate) && rate >= 1e-12 && rate <= 1e12;

  return (
    <>
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 6, paddingBottom: 16 }}
      >
        <View className="rounded-2xl p-3.5" style={{ backgroundColor: themeColors.primarySoft }}>
          {knownRate ? (
            <Text variant="headingSm" tone="primary" className="text-center">
              1 {from} = {formatFxRate(knownRate)} {to}
            </Text>
          ) : (
            <View className="flex-row items-center gap-2">
              <Text variant="bodyStrong">1 {from} =</Text>
              <TextInput
                value={text}
                onChangeText={setText}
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
                  fontSize: 16,
                }}
              />
              <Text variant="bodyStrong">{to}</Text>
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
      </ScrollView>
      <View className="px-5 pt-2" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
        <Button
          haptic="none"
          disabled={!canConvert}
          onPress={() => {
            if (canConvert) onConfirm(rate);
          }}
        >
          <Text>{I18n.t('accounts.currency_change_action')}</Text>
        </Button>
      </View>
    </>
  );
}
