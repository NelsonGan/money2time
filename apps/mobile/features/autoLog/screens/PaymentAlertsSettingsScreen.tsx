import { Bell, Plus, RefreshCw, ShieldCheck, Smartphone, TriangleAlert } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, View } from 'react-native';

import {
  SettingsRow,
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSwitchRow,
  Text,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import {
  forceRebindNotificationListener,
  getNotificationListenerState,
  isNotificationCaptureSupported,
  type NotificationListenerState,
  openNotificationAccessSettings,
  readListenerStatus,
  rebindNotificationListener,
  unbindNotificationListener,
  waitForNotificationListener,
  writeListenerConfig,
} from '~/services/paymentCapture';
import type { PaymentAlertSource } from '~/types';

import { isPayableAccount } from '../lib/binding';
import { listenerConfigFor } from '../lib/prefs';

interface PaymentAlertsSettingsScreenProps {
  onBack: () => void;
  onOpenSource: (source: PaymentAlertSource) => void;
  onOpenSetup: (step?: 'apps') => void;
}
const QUIET_WARNING_MS = 2 * 24 * 60 * 60 * 1000;
/** How long Reconnect waits for the listener to rebind before showing the status again. */
const RECONNECT_WAIT_MS = 3000;

export function PaymentAlertsSettingsScreen({
  onBack,
  onOpenSource,
  onOpenSetup,
}: PaymentAlertsSettingsScreenProps) {
  const { accounts } = useApp();
  const { paymentAlertPrefs: prefs, updatePaymentAlertPrefs: updatePrefs } = useApp();
  const themeColors = useThemeColors();
  const [listener, setListener] = useState<NotificationListenerState | null>(null);
  const [status, setStatus] = useState(() => readListenerStatus());
  const refreshHealth = useCallback(() => {
    if (!isNotificationCaptureSupported()) return;
    void getNotificationListenerState().then(setListener);
    setStatus(readListenerStatus());
  }, []);
  useEffect(() => {
    refreshHealth();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshHealth();
    });
    return () => subscription.remove();
  }, [refreshHealth]);
  const sources = useMemo(
    () =>
      Object.values(prefs.sources)
        .filter((source) => source.channel === 'android_notification')
        .sort((a, b) => a.label.localeCompare(b.label)),
    [prefs.sources],
  );
  const toggleAlerts = (enabled: boolean) => {
    if (enabled && (!listener?.granted || sources.length === 0)) {
      onOpenSetup(listener?.granted ? 'apps' : undefined);
      return;
    }
    updatePrefs((previous) => ({ ...previous, alertsEnabled: enabled }));
    // Now rather than in PaymentAlertSync's effect, which runs after the
    // rebind below: the listener reads optedOut as it connects.
    writeListenerConfig(listenerConfigFor({ ...prefs, alertsEnabled: enabled }, __DEV__));
    if (enabled) void rebindNotificationListener().then(refreshHealth);
    else void unbindNotificationListener();
  };
  const quiet =
    status.lastNotificationAt !== null && Date.now() - status.lastNotificationAt > QUIET_WARNING_MS;
  const health = !isNotificationCaptureSupported()
    ? I18n.t('payment_alerts.health_unsupported')
    : !prefs.alertsEnabled || listener === null
      ? null
      : !listener.granted
        ? I18n.t('payment_alerts.health_access_off')
        : !listener.connected || quiet
          ? I18n.t('payment_alerts.health_not_receiving')
          : null;
  return (
    <SettingsRowsPage title={I18n.t('payment_alerts.title')} onBack={onBack}>
      <SettingsRowGroup
        footer={`${I18n.t('payment_alerts.card_intro')} ${I18n.t('payment_alerts.master_hint')}`}
      >
        <SettingsSwitchRow
          icon={Bell}
          label={I18n.t('payment_alerts.master_label')}
          value={prefs.alertsEnabled}
          onValueChange={toggleAlerts}
        />
      </SettingsRowGroup>

      {/* Only when nothing is coming through, with both ways to put it right. */}
      {health ? (
        <SettingsRowGroup
          title={I18n.t('payment_alerts.section_status')}
          footer={I18n.t('payment_alerts.health_battery_hint')}
        >
          <View className="flex-row items-center gap-3 py-3">
            <TriangleAlert size={18} color={themeColors.coral} />
            <Text variant="caption" tone="warning" className="flex-1">
              {health}
            </Text>
          </View>
          <SettingsRow
            icon={ShieldCheck}
            label={I18n.t('payment_alerts.access_open_settings')}
            onPress={() => void openNotificationAccessSettings()}
          />
          <SettingsRow
            icon={RefreshCw}
            label={I18n.t('payment_alerts.health_reconnect')}
            onPress={() =>
              // The forced toggle unbinds first: read the state once it is back.
              void forceRebindNotificationListener()
                .then(() => waitForNotificationListener(RECONNECT_WAIT_MS, 1000))
                .then(refreshHealth)
            }
          />
        </SettingsRowGroup>
      ) : null}

      <SettingsRowGroup title={I18n.t('payment_alerts.section_apps')}>
        {sources.map((source) => (
          <SettingsRow
            key={`${source.channel}:${source.sourceKey}`}
            icon={Smartphone}
            label={source.label}
            detail={
              source.enabled
                ? (accounts.find(
                    (account) => account.id === source.accountId && isPayableAccount(account),
                  )?.name ?? I18n.t('transactions.editor.choose_account'))
                : I18n.t('payment_alerts.source_off')
            }
            onPress={() => onOpenSource(source)}
          />
        ))}
        <SettingsRow
          icon={Plus}
          label={I18n.t('payment_alerts.choose_apps')}
          onPress={() => onOpenSetup(listener?.granted ? 'apps' : undefined)}
        />
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}
