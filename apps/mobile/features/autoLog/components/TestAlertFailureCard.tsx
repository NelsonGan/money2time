import { ChevronRight, CircleCheck } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import {
  openAppDetailsSettings,
  openAppNotificationSettings,
  openNotificationAccessSettings,
} from '~/services/paymentCapture';

import type { TestAlertFailure } from '../lib/testAlert';

interface TestAlertFailureCardProps {
  failure: TestAlertFailure;
  /** OPPO, realme and OnePlus name the battery switches; other phones get the general advice. */
  colorOs: boolean;
  onChooseApps: () => void;
}

function FixRow({
  label,
  detail,
  done,
  onPress,
}: {
  label: string;
  detail?: string;
  /** Shows the setting as already on, with a check before its detail. */
  done?: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      className="flex-row items-center gap-3 py-3"
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
    >
      <View className="flex-1 gap-1">
        <Text variant="bodyStrong" className="text-foreground">
          {label}
        </Text>
        {detail ? (
          <View className="flex-row items-start gap-1.5">
            {done ? (
              <View className="pt-0.5">
                <CircleCheck size={14} color={colors.success} />
              </View>
            ) : null}
            <Text variant="caption" tone="muted" className="flex-1">
              {detail}
            </Text>
          </View>
        ) : null}
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </Pressable>
  );
}

function Divider() {
  return <View className="h-px bg-warning/30" />;
}

/**
 * What went wrong with the setup test and the settings that fix it, one tap
 * each. The copy names the cause the screen found, never a guess list.
 */
export function TestAlertFailureCard({
  failure,
  colorOs,
  onChooseApps,
}: TestAlertFailureCardProps) {
  const copy = {
    access_off: ['test_failed_access_title', 'test_failed_access_body'],
    notifications_blocked: ['test_failed_blocked_title', 'test_failed_blocked_body'],
    post_failed: ['test_failed_post_title', null],
    not_received: ['test_failed_missed_title', 'test_failed_missed_body'],
    not_captured: ['test_failed_missed_title', 'test_failed_missed_body'],
    no_account: ['test_failed_no_account_title', 'test_failed_no_account_body'],
    text_hidden: ['test_failed_hidden_title', 'test_failed_hidden_body'],
    read_failed: ['test_scan_failed_title', 'test_failed_read_body'],
  } as const satisfies Record<TestAlertFailure, readonly [string, string | null]>;
  const [title, body] = copy[failure];
  const missed = failure === 'not_received' || failure === 'not_captured';
  return (
    <View
      className="rounded-2xl border border-warning/40 bg-warning/10 px-4 pt-4 pb-1"
      accessibilityLiveRegion="polite"
    >
      <View className="gap-1 pb-3">
        <Text variant="bodyStrong" className="text-foreground">
          {I18n.t(`payment_alerts.${title}`)}
        </Text>
        {body ? (
          <Text variant="caption" tone="muted">
            {I18n.t(`payment_alerts.${body}`)}
          </Text>
        ) : null}
      </View>
      {failure === 'access_off' ? (
        <>
          <Divider />
          <FixRow
            label={I18n.t('payment_alerts.test_fix_access')}
            onPress={() => void openNotificationAccessSettings()}
          />
        </>
      ) : null}
      {failure === 'notifications_blocked' ? (
        <>
          <Divider />
          <FixRow
            label={I18n.t('payment_alerts.test_fix_notifications')}
            onPress={() => void openAppNotificationSettings()}
          />
        </>
      ) : null}
      {missed ? (
        <>
          <Divider />
          <FixRow
            label={I18n.t('payment_alerts.test_fix_access')}
            detail={I18n.t('payment_alerts.test_fix_access_on')}
            done
            onPress={() => void openNotificationAccessSettings()}
          />
          <Divider />
          <FixRow
            label={I18n.t('payment_alerts.test_fix_battery')}
            detail={I18n.t(
              colorOs
                ? 'payment_alerts.test_fix_battery_coloros'
                : 'payment_alerts.test_fix_battery_detail',
            )}
            onPress={() => void openAppDetailsSettings()}
          />
        </>
      ) : null}
      {failure === 'no_account' ? (
        <>
          <Divider />
          <FixRow label={I18n.t('payment_alerts.choose_apps')} onPress={onChooseApps} />
        </>
      ) : null}
      {failure === 'post_failed' || failure === 'read_failed' || failure === 'text_hidden' ? (
        <View className="pb-2" />
      ) : null}
    </View>
  );
}
