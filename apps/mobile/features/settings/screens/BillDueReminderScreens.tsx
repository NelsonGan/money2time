import React, { useCallback } from 'react';

import {
  AccountLogo,
  SegmentedToggle,
  SettingsRow,
  SettingsRowGroup,
  SettingsRowsPage,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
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
    <SettingsRowsPage title={I18n.t('notifications.bill_due.label')} onBack={onBack}>
      <BillDueScheduleFields
        schedule={billDue}
        onChange={({ daysBefore, hour, minute }) => update({ daysBefore, hour, minute })}
      />
      {cards.length > 0 ? (
        <SettingsRowGroup title={I18n.t('notifications.bill_due.cards')}>
          {cards.map((account) => (
            <SettingsRow
              key={account.id}
              leading={<AccountLogo logoId={account.logoId} type={account.type} size={26} />}
              label={account.name}
              detail={cardValue(account)}
              // Without a due date there is nothing to remind about, so there
              // is nothing to set either: the row only says so.
              onPress={hasDueDate(account) ? () => onOpenCard(account.id) : undefined}
            />
          ))}
        </SettingsRowGroup>
      ) : null}
    </SettingsRowsPage>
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
    <SettingsRowsPage
      title={account?.name ?? I18n.t('notifications.bill_due.label')}
      onBack={onBack}
    >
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
    </SettingsRowsPage>
  );
}
