import { ChevronRight } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  AccountLogo,
  SegmentedToggle,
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
import { triggerHaptic } from '~/services/haptics';
import type { Account, BillDueCardPref, BillDueSchedule, NotificationPreferences } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { formatTimeOfDay } from '~/utils/formatters';

import { BillDueScheduleFields } from '../components/BillDueScheduleFields';

type CardMode = 'default' | 'custom' | 'off';

function cardMode(pref: BillDueCardPref | undefined): CardMode {
  if (!pref) return 'default';
  if (!pref.enabled) return 'off';
  return pref.custom ? 'custom' : 'default';
}

/** A card's due date can be counted to: a fixed day, or days after a statement day. */
function hasDueDate(account: Account): boolean {
  return (
    account.creditDueDay != null ||
    (account.creditDueDaysAfterStatement != null && account.creditStatementDay != null)
  );
}

/** The live credit cards, in the order the Accounts list shows them. */
function useCreditCards(): Account[] {
  const { accounts } = useApp();
  return accounts.filter((account) => account.type === 'credit' && !isAccountArchived(account));
}

/** Changes the card bill reminder setting from the latest one, a part at a time. */
function useUpdateBillDue() {
  const { notificationPrefs, updateNotificationPrefs } = useApp();
  const billDue = notificationPrefs.billDue;
  return useCallback(
    (changes: Partial<NotificationPreferences['billDue']>) =>
      updateNotificationPrefs({ billDue: { ...billDue, ...changes } }),
    [billDue, updateNotificationPrefs],
  );
}

/**
 * Card bill reminders: the days and time every card follows, and the cards,
 * each of which can be given its own or none.
 */
export function BillDueRemindersScreen({
  onBack,
  onOpenCard,
}: {
  onBack: () => void;
  onOpenCard: (accountId: string) => void;
}) {
  const { notificationPrefs } = useApp();
  const bottomNavInset = useSettingsBottomNavInset();
  const themeColors = useThemeColors();
  const billDue = notificationPrefs.billDue;
  const update = useUpdateBillDue();
  const cards = useCreditCards();

  const cardValue = (account: Account): string => {
    if (!hasDueDate(account)) return I18n.t('notifications.bill_due.card_no_due_date');
    const pref = billDue.cards[account.id];
    const mode = cardMode(pref);
    if (mode === 'custom' && pref?.custom) {
      return `${I18n.t('notifications.bill_due.card_custom')} · ${formatTimeOfDay(
        pref.custom.hour,
        pref.custom.minute,
      )}`;
    }
    return I18n.t(
      mode === 'off' ? 'notifications.bill_due.card_off' : 'notifications.bill_due.card_default',
    );
  };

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
            <BillDueScheduleFields
              schedule={billDue}
              onChange={({ daysBefore, hour, minute }) => update({ daysBefore, hour, minute })}
            />

            {cards.length > 0 ? (
              <View>
                <Text variant="caption" tone="muted" className="mb-2.5 px-1">
                  {I18n.t('notifications.bill_due.cards')}
                </Text>
                <View className="overflow-hidden rounded-2xl border border-border/30 bg-card">
                  {cards.map((account, index) => {
                    const value = cardValue(account);
                    // Without a due date there is nothing to remind about, so
                    // there is nothing to set either: the row only says so.
                    const settable = hasDueDate(account);
                    return (
                      <Pressable
                        key={account.id}
                        disabled={!settable}
                        accessibilityRole={settable ? 'button' : undefined}
                        accessibilityLabel={`${account.name}, ${value}`}
                        onPress={() => {
                          void triggerHaptic('selection');
                          onOpenCard(account.id);
                        }}
                        className={`min-h-14 flex-row items-center gap-3 px-4 py-3 active:opacity-70 ${
                          index > 0 ? 'border-t border-border/20' : ''
                        }`}
                      >
                        <AccountLogo logoId={account.logoId} type={account.type} size={28} />
                        <View className="flex-1">
                          <Text variant="body" numberOfLines={1}>
                            {account.name}
                          </Text>
                          <Text variant="caption" tone="muted" numberOfLines={1}>
                            {value}
                          </Text>
                        </View>
                        {settable ? <ChevronRight size={16} color={themeColors.muted} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </SettingsPageLayout>
  );
}

/**
 * One card's bill reminders: the default ones, its own days and time, or
 * none. Its own are kept while it is off, so turning them back on finds them.
 */
export function BillDueCardScreen({
  accountId,
  onBack,
}: {
  accountId: string;
  onBack: () => void;
}) {
  const { notificationPrefs, getAccountById } = useApp();
  const bottomNavInset = useSettingsBottomNavInset();
  const billDue = notificationPrefs.billDue;
  const update = useUpdateBillDue();
  const account = getAccountById(accountId);
  const pref = billDue.cards[accountId];
  const mode = cardMode(pref);

  const setPref = (next: BillDueCardPref | null) => {
    const { [accountId]: _previous, ...others } = billDue.cards;
    update({ cards: next ? { ...others, [accountId]: next } : others });
  };

  // The toggle gives its own haptic.
  const setMode = (next: CardMode) => {
    const kept: BillDueSchedule = pref?.custom ?? {
      daysBefore: billDue.daysBefore,
      hour: billDue.hour,
      minute: billDue.minute,
    };
    if (next === 'default') setPref(null);
    else if (next === 'custom') setPref({ enabled: true, custom: kept });
    else setPref({ enabled: false, custom: pref?.custom ?? null });
  };

  return (
    <SettingsPageLayout>
      <ScrollView className="flex-1" contentContainerStyle={[styles.scrollContent, bottomNavInset]}>
        <View style={styles.contentBody}>
          <SettingsHeader
            className="px-0 pt-5 pb-3"
            onBack={onBack}
            title={account?.name ?? I18n.t('notifications.bill_due.label')}
          />

          <View style={styles.fieldGroup}>
            <SegmentedToggle
              value={mode}
              onChange={setMode}
              options={[
                { value: 'default', label: I18n.t('notifications.bill_due.card_default') },
                { value: 'custom', label: I18n.t('notifications.bill_due.card_custom') },
                { value: 'off', label: I18n.t('notifications.bill_due.card_off') },
              ]}
            />

            {mode === 'custom' && pref?.custom ? (
              <BillDueScheduleFields
                schedule={pref.custom}
                onChange={(custom) => setPref({ enabled: true, custom })}
              />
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
    gap: spacing.lg,
  },
});
