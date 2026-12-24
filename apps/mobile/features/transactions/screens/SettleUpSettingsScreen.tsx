import { ImagePlus, Trash2, Wallet } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Image, View } from 'react-native';

import {
  AccountPickerSheet,
  SettingsRow,
  SettingsRowGroup,
  SettingsRowsPage,
} from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { pickPaybackAccountId } from '~/features/transactions/lib/entryDefaults';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { pickLibraryImage } from '~/services/libraryImagePicker';
import { deletePaymentQr, getPaymentQrUri, savePaymentQr } from '~/services/userAssets';

interface SettleUpSettingsScreenProps {
  onBack: () => void;
}

/**
 * Full-page settings for Settle Up: the default paid-to account and the payment
 * QR shared onto every receipt. Reached from the gear button on the Settle Up
 * header (and from the "add your payment QR" prompt shown when sharing a
 * receipt without a QR attached).
 */
export function SettleUpSettingsScreen({ onBack }: SettleUpSettingsScreenProps) {
  const { settings, updateSettings, accounts, accountGroups, getAccountById } = useApp();

  const [accountPickerVisible, setAccountPickerVisible] = useState(false);

  const qrUri = useMemo(() => getPaymentQrUri(settings.paymentQrUri), [settings.paymentQrUri]);
  // Skip a uri that failed to load natively; see CategoryEmoji for why.
  const [brokenQrUri, setBrokenQrUri] = useState<string | null>(null);
  const effectiveQrUri = qrUri !== brokenQrUri ? qrUri : null;

  // The effective default is never empty: fall back to the first live account
  // so a brand-new user still gets a sensible "paid to" on their first split,
  // and an archived "paid to" account shows what new splits will really use.
  const defaultPaybackAccountId = useMemo(
    () => pickPaybackAccountId(accounts, settings.defaultPaybackAccountId),
    [settings.defaultPaybackAccountId, accounts],
  );
  const defaultPaybackAccount = defaultPaybackAccountId
    ? getAccountById(defaultPaybackAccountId)
    : null;

  const handlePickDefaultAccount = useCallback(
    (accountId: string) => {
      void triggerHaptic('selection');
      updateSettings({ defaultPaybackAccountId: accountId });
      setAccountPickerVisible(false);
    },
    [updateSettings],
  );

  const handlePickQr = useCallback(async () => {
    await pickLibraryImage(
      (uri) => {
        const previous = settings.paymentQrUri;
        const relativePath = savePaymentQr(uri);
        updateSettings({ paymentQrUri: relativePath });
        if (previous) deletePaymentQr(previous);
        trackEvent(AnalyticsEvents.SETTLE_UP_QR_SET);
      },
      { aspect: [1, 1], kind: 'qr' },
    );
  }, [settings.paymentQrUri, updateSettings]);

  const handleRemoveQr = useCallback(() => {
    const previous = settings.paymentQrUri;
    updateSettings({ paymentQrUri: null });
    if (previous) deletePaymentQr(previous);
  }, [settings.paymentQrUri, updateSettings]);

  return (
    <SettingsRowsPage
      title={I18n.t('transactions.settleUp.settings_title')}
      onBack={onBack}
      overlay={
        <AccountPickerSheet
          visible={accountPickerVisible}
          onClose={() => setAccountPickerVisible(false)}
          accounts={accounts}
          accountGroups={accountGroups}
          selectedAccountId={defaultPaybackAccountId}
          onSelect={handlePickDefaultAccount}
        />
      }
    >
      {/* New splits pre-fill their payback with it. */}
      <SettingsRowGroup>
        <SettingsRow
          icon={Wallet}
          label={I18n.t('transactions.settleUp.default_account_title')}
          info={I18n.t('transactions.settleUp.default_account_subtitle')}
          value={defaultPaybackAccount?.name ?? I18n.t('common.no_account')}
          onPress={() => setAccountPickerVisible(true)}
        />
      </SettingsRowGroup>

      {/* Attached once and shared onto every receipt. */}
      <SettingsRowGroup
        title={I18n.t('transactions.settleUp.qr_card_title')}
        info={I18n.t('transactions.settleUp.qr_card_subtitle')}
      >
        {effectiveQrUri ? (
          <View className="items-center py-4">
            <Image
              {...REPLAY_PRIVATE}
              source={{ uri: effectiveQrUri }}
              style={{ width: 200, height: 200, borderRadius: 18, backgroundColor: '#fff' }}
              resizeMode="contain"
              onError={() => setBrokenQrUri(effectiveQrUri)}
            />
          </View>
        ) : null}
        <SettingsRow
          icon={ImagePlus}
          label={I18n.t(
            effectiveQrUri ? 'transactions.settleUp.qr_replace' : 'transactions.settleUp.qr_add',
          )}
          onPress={() => void handlePickQr()}
        />
        {effectiveQrUri ? (
          <SettingsRow
            icon={Trash2}
            danger
            label={I18n.t('common.remove')}
            onPress={handleRemoveQr}
          />
        ) : null}
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}
