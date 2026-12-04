import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import {
  getPermissionStatus,
  replaceTaxReminders,
  requestPermissions,
  TAX_RELIEF_URL,
} from '~/services/notifications';
import { dateFromDayKeyLocal, dayKeyFromDateLocal } from '~/utils/formatters';

import { formatTaxDate } from '../lib/format';
import { TAX_REMINDER_PREFIX, type TaxReminder, taxReminders } from '../lib/reminders';

/**
 * Tax Relief's reminders: before each return is due, before instalments, when
 * filing opens and in December. On by default, per phone (a notification is
 * this phone's), turned off with the switch on the filing checklist.
 */
const STORAGE_KEY = 'tax-relief-reminders-off';
let off: boolean | null = null;
const listeners = new Set<() => void>();

function setOff(next: boolean) {
  off = next;
  listeners.forEach((listener) => listener());
  void AsyncStorage.setItem(STORAGE_KEY, next ? '1' : '0').catch(() => undefined);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (off === null) {
    off = false;
    void AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (value === '1') setOff(true);
      })
      .catch(() => undefined);
  }
  return () => {
    listeners.delete(listener);
  };
}

function reminderCopy(reminder: TaxReminder): { title: string; body: string } {
  const params = { ...reminder.params };
  if (typeof params.date === 'string') params.date = formatTaxDate(params.date);
  const t = (key: string) => I18n.t(`tax_relief.reminders.${reminder.kind}_${key}`, params);
  if (reminder.kind === 'deadline' && typeof reminder.params.copyKey === 'string') {
    return {
      title: `${I18n.t(reminder.params.copyKey, params)} · ${params.date}`,
      body: t('body'),
    };
  }
  return { title: t('title'), body: t('body') };
}

/** Whether reminders are on, and a switch that asks for permission when turning them on. */
export function useTaxRemindersSetting(): [boolean, (on: boolean) => Promise<void>] {
  const isOff = useSyncExternalStore(subscribe, () => off === true);
  const set = useCallback(async (on: boolean) => {
    if (on && (await requestPermissions()) !== 'granted') return;
    setOff(!on);
  }, []);
  return [!isOff, set];
}

/**
 * Keeps the scheduled reminders in step with the open ledger's profiles:
 * rescheduled when what they ask for changes, cleared when reminders are off.
 * Asks for nothing: without permission it schedules nothing.
 */
export function useTaxReminderSync(): void {
  const { taxProfiles } = useApp();
  const [enabled] = useTaxRemindersSetting();
  const [today] = useState(() => dayKeyFromDateLocal(new Date()));
  const plan = enabled ? taxReminders(taxProfiles, today) : [];
  const signature = plan.map((reminder) => `${reminder.id}@${reminder.day}`).join('|');

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (plan.length > 0 && (await getPermissionStatus()) !== 'granted') return;
      if (cancelled) return;
      await replaceTaxReminders(
        TAX_REMINDER_PREFIX,
        plan.map((reminder) => {
          const date = dateFromDayKeyLocal(reminder.day);
          date.setHours(9, 0, 0, 0);
          return {
            id: reminder.id,
            date,
            url: TAX_RELIEF_URL,
            ...reminderCopy(reminder),
          };
        }),
      ).catch(() => undefined);
    })();
    return () => {
      cancelled = true;
    };
    // The plan is rebuilt each render; its signature is what changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);
}
