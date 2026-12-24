import {
  Bell,
  CalendarCheck,
  CalendarRange,
  CreditCard,
  ExternalLink,
  FlaskConical,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Mascot } from '~/components/feedback/Mascot';
import {
  Button,
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSwitchRow,
  Text,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import {
  listAlbumShares,
  subscribeSharedLedgers,
} from '~/features/cloudSync/services/sharedLedgerStore';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { NotificationDetailType } from '~/navigation/settingsStack';
import { reportError } from '~/services/errorReporting';
import { triggerHaptic } from '~/services/haptics';
import {
  fireTestNotification,
  getPermissionStatus,
  type PermissionStatus,
  requestPermissions,
  reviewNotificationUrl,
} from '~/services/notifications';
import { formatTimeOfDay, formatWeekdayMonthDay } from '~/utils/formatters';
import { addCalendarDays } from '~/utils/statementPeriods';

import { reviewReminderStatus } from './notificationCopy';

interface NotificationsScreenProps {
  onBack: () => void;
  onOpenDetail: (type: NotificationDetailType) => void;
}

export function NotificationsScreen({ onBack, onOpenDetail }: NotificationsScreenProps) {
  const { notificationPrefs, updateNotificationPrefs, settings } = useApp();
  const themeColors = useThemeColors();
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('undetermined');

  useEffect(() => {
    void getPermissionStatus().then(setPermissionStatus);
  }, []);

  const ensurePermissions = useCallback(async (): Promise<boolean> => {
    if (permissionStatus === 'granted') return true;
    const status = await requestPermissions();
    setPermissionStatus(status);
    if (status === 'denied') {
      Alert.alert(
        I18n.t('notifications.permission_denied_title'),
        I18n.t('notifications.permission_denied_message'),
        [
          { text: I18n.t('common.cancel'), style: 'cancel' },
          {
            text: I18n.t('notifications.open_settings'),
            onPress: () => void Linking.openSettings(),
          },
        ],
      );
      return false;
    }
    return status === 'granted';
  }, [permissionStatus]);

  const toggleDailyCheckin = useCallback(
    async (value: boolean) => {
      if (value) {
        const granted = await ensurePermissions();
        if (!granted) return;
      }
      updateNotificationPrefs({
        dailyCheckin: { ...notificationPrefs.dailyCheckin, enabled: value },
      });
    },
    [ensurePermissions, notificationPrefs.dailyCheckin, updateNotificationPrefs],
  );

  const toggleRecurringAlert = useCallback(
    (value: boolean) => {
      updateNotificationPrefs({
        recurringAlert: { enabled: value },
      });
    },
    [updateNotificationPrefs],
  );

  const toggleBillDue = useCallback(
    async (value: boolean) => {
      if (value) {
        const granted = await ensurePermissions();
        if (!granted) return;
      }
      updateNotificationPrefs({ billDue: { ...notificationPrefs.billDue, enabled: value } });
    },
    [ensurePermissions, notificationPrefs.billDue, updateNotificationPrefs],
  );

  const toggleGroupActivity = useCallback(
    async (value: boolean) => {
      if (value) {
        const granted = await ensurePermissions();
        if (!granted) return;
      }
      updateNotificationPrefs({ groupActivity: { enabled: value } });
    },
    [ensurePermissions, updateNotificationPrefs],
  );
  // Only someone in a group gets its notifications.
  const groups = useSyncExternalStore(subscribeSharedLedgers, listAlbumShares);

  const toggleReview = useCallback(
    async (key: 'weeklyReview' | 'monthlyReview', value: boolean) => {
      if (value) {
        const granted = await ensurePermissions();
        if (!granted) return;
      }
      updateNotificationPrefs({ [key]: { ...notificationPrefs[key], enabled: value } });
    },
    [ensurePermissions, notificationPrefs, updateNotificationPrefs],
  );

  const fireTestNotificationSafe = useCallback((title: string, body: string, url?: string) => {
    fireTestNotification(title, body, url).catch((error) => {
      reportError(error, { scope: 'notifications' });
    });
  }, []);

  const dailySubtitle = formatTimeOfDay(
    notificationPrefs.dailyCheckin.hour,
    notificationPrefs.dailyCheckin.minute,
  );

  const weeklySubtitle = reviewReminderStatus(
    'weeklyReview',
    settings,
    notificationPrefs.weeklyReview,
  );
  const monthlySubtitle = reviewReminderStatus(
    'monthlyReview',
    settings,
    notificationPrefs.monthlyReview,
  );

  return (
    <SettingsRowsPage title={I18n.t('notifications.title')} onBack={onBack}>
      <View className="items-center">
        <Mascot size={72} name="phone-check" animate />
      </View>

      {permissionStatus === 'denied' && (
        <Animated.View
          entering={FadeIn.duration(300)}
          style={[styles.permissionBanner, { backgroundColor: `${themeColors.accent}14` }]}
          className="rounded-2xl border border-accent/20"
        >
          <View style={styles.permissionBannerContent}>
            <Bell size={18} color={themeColors.accent} />
            <View style={styles.permissionBannerText}>
              <Text variant="bodyStrong" className="text-foreground">
                {I18n.t('notifications.permission_required')}
              </Text>
              <Text variant="caption" tone="muted" className="mt-1">
                {I18n.t('notifications.permission_required_message')}
              </Text>
            </View>
          </View>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onPress={() => void Linking.openSettings()}
          >
            <ExternalLink size={14} color={themeColors.text} />
            <Text>{I18n.t('notifications.open_settings')}</Text>
          </Button>
        </Animated.View>
      )}

      <SettingsRowGroup>
        {/* Daily Check-in */}
        <NotificationRow
          icon={CalendarCheck}
          label={I18n.t('notifications.daily_checkin.label')}
          info={I18n.t('notifications.daily_checkin.description')}
          detail={dailySubtitle}
          value={notificationPrefs.dailyCheckin.enabled}
          onValueChange={(val) => void toggleDailyCheckin(val)}
          onPress={() => {
            onOpenDetail('dailyCheckin');
          }}
          onTest={() => {
            fireTestNotificationSafe(
              I18n.t('notifications.content.daily_title'),
              I18n.t('notifications.content.daily_body'),
            );
            void triggerHaptic('success');
          }}
        />

        {/* Recurring Transactions */}
        <NotificationRow
          icon={RefreshCw}
          label={I18n.t('notifications.recurring.label')}
          info={I18n.t('notifications.recurring.description')}
          value={notificationPrefs.recurringAlert.enabled}
          onValueChange={toggleRecurringAlert}
          onTest={() => {
            fireTestNotificationSafe(
              I18n.t('notifications.content.recurring_title', {
                name: 'Netflix',
                amount: '$15.99',
              }),
              I18n.t('notifications.content.recurring_body'),
            );
            void triggerHaptic('success');
          }}
        />

        {/* Card bill due */}
        <NotificationRow
          icon={CreditCard}
          label={I18n.t('notifications.bill_due.label')}
          info={I18n.t('notifications.bill_due.description')}
          detail={formatTimeOfDay(notificationPrefs.billDue.hour, notificationPrefs.billDue.minute)}
          value={notificationPrefs.billDue.enabled}
          onValueChange={(val) => void toggleBillDue(val)}
          onPress={() => {
            onOpenDetail('billDue');
          }}
          onTest={() => {
            fireTestNotificationSafe(
              I18n.t('notifications.content.bill_due_title', { name: 'Maybank Visa' }),
              I18n.t('notifications.content.bill_due_body', {
                amount: '$1,240.50',
                date: formatWeekdayMonthDay(addCalendarDays(new Date(), 1)),
              }),
            );
            void triggerHaptic('success');
          }}
        />

        {/* Groups: a bill or payment with the user, pushed by the Worker */}
        {groups.length > 0 ? (
          <NotificationRow
            icon={Users}
            label={I18n.t('notifications.group_activity.label')}
            info={I18n.t('notifications.group_activity.description')}
            value={notificationPrefs.groupActivity.enabled}
            onValueChange={(val) => void toggleGroupActivity(val)}
            onTest={() => {
              const group = groups[0];
              fireTestNotificationSafe(
                group.name ?? I18n.t('notifications.group_activity.label'),
                I18n.t('notifications.group_activity.push.bill_added', {
                  actor: 'Ben',
                  title: 'Dinner',
                  money: '$15.00',
                }),
                `money2time://group/${group.ledgerId}`,
              );
              void triggerHaptic('success');
            }}
          />
        ) : null}

        {/* Weekly review */}
        <NotificationRow
          icon={TrendingUp}
          label={I18n.t('notifications.weekly_review.label')}
          info={I18n.t('notifications.weekly_review.description')}
          detail={weeklySubtitle}
          value={notificationPrefs.weeklyReview.enabled}
          onValueChange={(val) => void toggleReview('weeklyReview', val)}
          onPress={() => {
            onOpenDetail('weeklyReview');
          }}
          onTest={() => {
            fireTestNotificationSafe(
              I18n.t('notifications.content.weekly_review_title'),
              I18n.t('notifications.content.weekly_review_body'),
              reviewNotificationUrl('week'),
            );
            void triggerHaptic('success');
          }}
        />

        {/* Monthly review */}
        <NotificationRow
          icon={CalendarRange}
          label={I18n.t('notifications.monthly_review.label')}
          info={I18n.t('notifications.monthly_review.description')}
          detail={monthlySubtitle}
          value={notificationPrefs.monthlyReview.enabled}
          onValueChange={(val) => void toggleReview('monthlyReview', val)}
          onPress={() => {
            onOpenDetail('monthlyReview');
          }}
          onTest={() => {
            fireTestNotificationSafe(
              I18n.t('notifications.content.monthly_review_title'),
              I18n.t('notifications.content.monthly_review_body'),
              reviewNotificationUrl('month'),
            );
            void triggerHaptic('success');
          }}
        />
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}

/** One kind of notification: its switch, and the page with its time where it has one. */
function NotificationRow({
  info,
  onTest,
  ...row
}: React.ComponentProps<typeof SettingsSwitchRow> & { onTest: () => void }) {
  const themeColors = useThemeColors();
  return (
    <SettingsSwitchRow
      {...row}
      // A row that opens a page explains itself there.
      info={row.onPress ? undefined : info}
      extra={
        __DEV__ ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={I18n.t('notifications.send_test')}
            hitSlop={10}
            onPress={onTest}
          >
            <FlaskConical size={14} color={themeColors.textMuted} />
          </Pressable>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  permissionBanner: {
    padding: spacing.sm,
  },
  permissionBannerContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  permissionBannerText: {
    flex: 1,
  },
});
