import { Bell, CalendarDays } from 'lucide-react-native';
import React, { useCallback, useMemo, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  SelectField,
  SETTINGS_FORM_BOTTOM_PADDING,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { NotificationDetailType } from '~/navigation/settingsStack';
import { triggerHaptic } from '~/services/haptics';
import { BILL_DUE_DAYS_BEFORE_OPTIONS } from '~/services/notifications.shared';
import type { BillDueDaysBefore } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { formatTimeOfDay, formatWeekdayMonthDay } from '~/utils/formatters';

import { useBillDueCards } from '../hooks/useBillDueCards';
import { billDueRemindersForCards } from '../lib/billDueReminders';
import {
  billDueDaysBeforeLabel,
  billDueTileUnit,
  reviewReminderDayLabel,
} from './notificationCopy';

interface NotificationDetailScreenProps {
  type: NotificationDetailType;
  onBack: () => void;
}

function buildTimeOptions(): { value: string; label: string }[] {
  const options: { value: string; label: string }[] = [];
  for (let h = 0; h < 24; h++) {
    for (const m of [0, 30]) {
      options.push({ value: `${h}:${m}`, label: formatTimeOfDay(h, m) });
    }
  }
  return options;
}

export function NotificationDetailScreen({ type, onBack }: NotificationDetailScreenProps) {
  if (type === 'billDue') return <BillDueDetailScreen onBack={onBack} />;
  return <ReminderTimeDetailScreen type={type} onBack={onBack} />;
}

/** The daily check-in and the reviews: a time of day, and for a review the day it comes. */
function ReminderTimeDetailScreen({
  type,
  onBack,
}: {
  type: Exclude<NotificationDetailType, 'billDue'>;
  onBack: () => void;
}) {
  const { notificationPrefs, updateNotificationPrefs, settings } = useApp();
  const bottomNavInset = useSettingsBottomNavInset();

  const timeOptions = useMemo(buildTimeOptions, []);

  const isReview = type === 'weeklyReview' || type === 'monthlyReview';
  const reviewKey = type === 'monthlyReview' ? 'monthlyReview' : 'weeklyReview';
  const reviewPrefs = notificationPrefs[reviewKey];

  const handleDailyTimeChange = useCallback(
    (val: string) => {
      void triggerHaptic('selection');
      const [h, m] = val.split(':').map(Number);
      updateNotificationPrefs({
        dailyCheckin: { ...notificationPrefs.dailyCheckin, hour: h, minute: m },
      });
    },
    [notificationPrefs.dailyCheckin, updateNotificationPrefs],
  );

  const handleReviewTimeChange = useCallback(
    (val: string) => {
      void triggerHaptic('selection');
      const [h, m] = val.split(':').map(Number);
      updateNotificationPrefs({ [reviewKey]: { ...reviewPrefs, hour: h, minute: m } });
    },
    [reviewKey, reviewPrefs, updateNotificationPrefs],
  );

  const title = isReview
    ? I18n.t(`notifications.${type === 'monthlyReview' ? 'monthly_review' : 'weekly_review'}.title`)
    : I18n.t('notifications.daily_checkin.title');
  const description = isReview
    ? I18n.t(
        `notifications.${type === 'monthlyReview' ? 'monthly_review' : 'weekly_review'}.description`,
      )
    : I18n.t('notifications.daily_checkin.description');

  return (
    <SettingsPageLayout>
      <ScrollView className="flex-1" contentContainerStyle={[styles.scrollContent, bottomNavInset]}>
        <View style={styles.contentBody}>
          <SettingsHeader className="px-0 pt-5 pb-3" onBack={onBack} title={title} />

          <Text variant="caption" tone="muted" className="mb-4">
            {description}
          </Text>

          {isReview ? (
            <View style={styles.fieldGroup}>
              {/* The day is not a choice here: a review only makes sense once the
                  period has closed, so it follows the week / month start set in
                  Display settings. Shown read-only with a pointer to where it
                  lives. */}
              <View className="rounded-2xl border border-border/30 bg-card px-4 py-3">
                <Text variant="caption" tone="muted">
                  {I18n.t('notifications.review.fires_on')}
                </Text>
                <Text variant="bodyStrong" className="mt-0.5 text-foreground">
                  {reviewReminderDayLabel(reviewKey, settings)}
                </Text>
                <Text variant="caption" tone="muted" className="mt-1">
                  {I18n.t('notifications.review.fires_on_hint')}
                </Text>
              </View>
              <SelectField
                label={I18n.t('notifications.review.time')}
                value={`${reviewPrefs.hour}:${reviewPrefs.minute}`}
                options={timeOptions}
                onChange={handleReviewTimeChange}
              />
            </View>
          ) : (
            <View style={styles.fieldGroup}>
              <SelectField
                label={I18n.t('notifications.daily_checkin.time')}
                value={`${notificationPrefs.dailyCheckin.hour}:${notificationPrefs.dailyCheckin.minute}`}
                options={timeOptions}
                onChange={handleDailyTimeChange}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SettingsPageLayout>
  );
}

/**
 * Card bill reminders: which days before a bill to be reminded (any of the
 * offered ones, at least one) and at what time, with the next reminder those
 * make spelled out so the choice can be checked against a real bill.
 */
function BillDueDetailScreen({ onBack }: { onBack: () => void }) {
  const { notificationPrefs, updateNotificationPrefs } = useApp();
  const bottomNavInset = useSettingsBottomNavInset();
  const themeColors = useThemeColors();
  const timeOptions = useMemo(buildTimeOptions, []);
  const billDue = notificationPrefs.billDue;
  const cards = useBillDueCards();
  // What the last tap asked for: two taps a render apart would otherwise
  // both start from the same days and the second would undo the first.
  const latest = useRef(billDue);
  latest.current = billDue;

  const update = useCallback(
    (changes: Partial<typeof billDue>) => {
      latest.current = { ...latest.current, ...changes };
      updateNotificationPrefs({ billDue: latest.current });
    },
    [updateNotificationPrefs],
  );

  const toggleDay = useCallback(
    (day: BillDueDaysBefore) => {
      const { daysBefore } = latest.current;
      const chosen = daysBefore.includes(day);
      // The switch on the list turns reminders off; here one day always stays.
      if (chosen && daysBefore.length === 1) {
        void triggerHaptic('warning');
        return;
      }
      void triggerHaptic('selection');
      update({
        daysBefore: BILL_DUE_DAYS_BEFORE_OPTIONS.filter((option) =>
          option === day ? !chosen : daysBefore.includes(option),
        ),
      });
    },
    [update],
  );

  const handleTimeChange = useCallback(
    (val: string) => {
      void triggerHaptic('selection');
      const [hour, minute] = val.split(':').map(Number);
      update({ hour, minute });
    },
    [update],
  );

  // Off, there is nothing to preview.
  const next = useMemo(
    () => (billDue.enabled ? billDueRemindersForCards(cards, new Date(), billDue)[0] : undefined),
    [billDue, cards],
  );
  // A card has a due date to count to: a fixed day, or days after a statement
  // day (without one, the rule has nothing to count from).
  const hasDueDate = cards.some(
    ({ account }) =>
      !isAccountArchived(account) &&
      (account.creditDueDay != null ||
        (account.creditDueDaysAfterStatement != null && account.creditStatementDay != null)),
  );
  const status = next
    ? I18n.t('notifications.bill_due.next', {
        name: next.accountName,
        date: formatWeekdayMonthDay(next.remindAt),
      })
    : I18n.t(
        hasDueDate ? 'notifications.bill_due.none_ahead' : 'notifications.bill_due.no_due_date',
      );

  return (
    <SettingsPageLayout>
      <ScrollView className="flex-1" contentContainerStyle={[styles.scrollContent, bottomNavInset]}>
        <View style={styles.contentBody}>
          <SettingsHeader
            className="px-0 pt-5 pb-3"
            onBack={onBack}
            title={I18n.t('notifications.bill_due.label')}
          />

          <View style={styles.fieldGroup}>
            <View>
              <Text variant="caption" tone="muted" className="mb-2.5 px-1">
                {I18n.t('notifications.bill_due.remind_me')}
              </Text>
              <View className="flex-row gap-2">
                {BILL_DUE_DAYS_BEFORE_OPTIONS.map((day) => {
                  const selected = billDue.daysBefore.includes(day);
                  // The last day chosen cannot be turned off here.
                  const locked = selected && billDue.daysBefore.length === 1;
                  const tone = selected ? 'text-primary-foreground' : 'text-foreground';
                  return (
                    <Pressable
                      key={day}
                      accessibilityRole="checkbox"
                      accessibilityLabel={billDueDaysBeforeLabel(day)}
                      accessibilityState={{ checked: selected, disabled: locked }}
                      onPress={() => toggleDay(day)}
                      className={
                        selected
                          ? 'min-h-20 flex-1 items-center justify-center rounded-2xl bg-primary px-1 py-2'
                          : 'min-h-20 flex-1 items-center justify-center rounded-2xl border border-border/50 bg-card px-1 py-2'
                      }
                    >
                      {day === 0 ? (
                        // The card colour on a chosen tile: it follows
                        // primary-foreground, light on light themes and dark on dark.
                        <CalendarDays
                          size={24}
                          color={selected ? themeColors.card : themeColors.text}
                        />
                      ) : (
                        <Text variant="headingSm" className={tone}>
                          {day}
                        </Text>
                      )}
                      <Text
                        variant="caption"
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        className={selected ? tone : 'text-muted-foreground'}
                      >
                        {billDueTileUnit(day)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <SelectField
              label={I18n.t('notifications.review.time')}
              value={`${billDue.hour}:${billDue.minute}`}
              options={timeOptions}
              onChange={handleTimeChange}
            />

            {/* What the choice means for a real bill. */}
            {billDue.enabled ? (
              <View className="flex-row items-start gap-2 px-1">
                <Bell size={14} color={themeColors.muted} style={styles.statusIcon} />
                <Text variant="caption" tone="muted" className="flex-1">
                  {status}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </SettingsPageLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: SETTINGS_FORM_BOTTOM_PADDING,
  },
  contentBody: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  },
  fieldGroup: {
    gap: spacing.md,
  },
  statusIcon: {
    marginTop: 2,
  },
});
