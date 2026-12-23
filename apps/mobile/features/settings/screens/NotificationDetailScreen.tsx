import { CalendarDays } from 'lucide-react-native';
import React from 'react';

import { SettingsRow, SettingsRowGroup, SettingsRowsPage } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { TimeOfDayRow } from '~/features/settings/components/TimeOfDayRow';
import { I18n } from '~/lib/i18n';
import type { NotificationDetailType } from '~/navigation/settingsStack';

import { reviewReminderDayLabel } from './notificationCopy';

interface NotificationDetailScreenProps {
  /** Card bill reminders have their own screens (BillDueReminderScreens). */
  type: Exclude<NotificationDetailType, 'billDue'>;
  onBack: () => void;
}

const COPY = {
  dailyCheckin: 'daily_checkin',
  weeklyReview: 'weekly_review',
  monthlyReview: 'monthly_review',
} as const;

/** When a reminder arrives. What it is stays under the time, so nobody has to guess. */
export function NotificationDetailScreen({ type, onBack }: NotificationDetailScreenProps) {
  const { notificationPrefs, updateNotificationPrefs, settings } = useApp();
  const prefs = notificationPrefs[type];
  const copy = `notifications.${COPY[type]}`;
  const time = (
    <TimeOfDayRow
      label={I18n.t(
        type === 'dailyCheckin' ? 'notifications.daily_checkin.time' : 'notifications.review.time',
      )}
      hour={prefs.hour}
      minute={prefs.minute}
      onChange={({ hour, minute }) =>
        updateNotificationPrefs({ [type]: { ...prefs, hour, minute } })
      }
    />
  );

  return (
    <SettingsRowsPage title={I18n.t(`${copy}.label`)} onBack={onBack}>
      {type === 'dailyCheckin' ? (
        <SettingsRowGroup footer={I18n.t(`${copy}.description`)}>{time}</SettingsRowGroup>
      ) : (
        <>
          {/* The day is not a choice here: a review only makes sense once the
              period has closed, so it follows the week / month start in Display. */}
          <SettingsRowGroup footer={I18n.t('notifications.review.fires_on_hint')}>
            <SettingsRow
              icon={CalendarDays}
              label={I18n.t('notifications.review.fires_on')}
              value={reviewReminderDayLabel(type, settings)}
            />
          </SettingsRowGroup>
          <SettingsRowGroup footer={I18n.t(`${copy}.description`)}>{time}</SettingsRowGroup>
        </>
      )}
    </SettingsRowsPage>
  );
}
