import { Bell, Trash2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Alert, Pressable } from 'react-native';

import { SettingsRowGroup, SettingsRowsPage, SettingsSwitchRow, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { PaymentAlertChannel, PaymentAlertSource } from '~/types';

import { PaysFromControl } from '../components/PaysFromControl';
import { findAlertSource, withAlertSource, withoutAlertSource } from '../lib/prefs';

interface PaymentAlertSourceScreenProps {
  channel: PaymentAlertChannel;
  sourceKey: string;
  onBack: () => void;
}

export function PaymentAlertSourceScreen({
  channel,
  sourceKey,
  onBack,
}: PaymentAlertSourceScreenProps) {
  const { paymentAlertPrefs: prefs, updatePaymentAlertPrefs: updatePrefs } = useApp();
  const colors = useThemeColors();
  const source = findAlertSource(prefs, channel, sourceKey);
  const update = useCallback(
    (patch: Partial<PaymentAlertSource>) => {
      updatePrefs((previous) => {
        const current = findAlertSource(previous, channel, sourceKey);
        return current ? withAlertSource(previous, { ...current, ...patch }) : previous;
      });
    },
    [channel, sourceKey, updatePrefs],
  );
  const remove = () => {
    if (!source) return;
    Alert.alert(
      I18n.t('payment_alerts.source_remove_title', { app: source.label }),
      I18n.t('payment_alerts.source_remove_body_android'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('common.remove'),
          style: 'destructive',
          onPress: () => {
            updatePrefs((previous) => withoutAlertSource(previous, channel, sourceKey));
            onBack();
          },
        },
      ],
    );
  };
  return (
    <SettingsRowsPage
      title={source?.label ?? I18n.t('payment_alerts.title')}
      onBack={onBack}
      rightAccessory={
        source ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.remove')}
            hitSlop={8}
            className="h-10 w-10 items-center justify-center rounded-full bg-destructive/10"
            onPress={() => {
              void triggerHaptic('selection');
              remove();
            }}
          >
            <Trash2 size={18} color={colors.error} />
          </Pressable>
        ) : undefined
      }
    >
      {source ? (
        <>
          <SettingsRowGroup footer={I18n.t('payment_alerts.source_enabled_hint')}>
            <SettingsSwitchRow
              icon={Bell}
              label={I18n.t('payment_alerts.master_label')}
              value={source.enabled}
              onValueChange={(enabled) => update({ enabled })}
            />
          </SettingsRowGroup>
          <SettingsRowGroup footer={I18n.t('payment_alerts.account_hint')}>
            <PaysFromControl
              rowLabel={I18n.t('transactions.editor.account')}
              accountId={source.accountId}
              onChange={(accountId) => update({ accountId })}
            />
          </SettingsRowGroup>
        </>
      ) : (
        <Text tone="muted">{I18n.t('payment_alerts.source_missing')}</Text>
      )}
    </SettingsRowsPage>
  );
}
