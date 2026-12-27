import AsyncStorage from '@react-native-async-storage/async-storage';

import { I18n } from '~/lib/i18n';
import { taxReliefRepository } from '~/lib/repositories/taxReliefRepository';
import { getPermissionStatus, replaceTaxReminders, TAX_RELIEF_URL } from '~/services/notifications';
import { dateFromDayKeyLocal, dayKeyFromDateLocal } from '~/utils/formatters';

import { copyText, formName } from '../lib/copy';
import { formatTaxDate } from '../lib/format';
import { TAX_REMINDER_PREFIX, type TaxReminder, taxReminders } from '../lib/reminders';

/**
 * Tax Relief's reminders: before each return is due, before instalments, when
 * filing opens and in December. On by default, per phone (a notification is
 * this phone's), turned off with the switch on the filing checklist. They
 * cover every ledger's returns, so switching ledgers keeps them.
 */
const STORAGE_KEY = 'tax-relief-reminders-off';

let off: boolean | null = null;
let loading: Promise<boolean> | null = null;
const listeners = new Set<() => void>();

/** Whether reminders are off, read once from storage. */
function loadTaxRemindersOff(): Promise<boolean> {
  if (off !== null) return Promise.resolve(off);
  loading ??= AsyncStorage.getItem(STORAGE_KEY)
    .then((value) => value === '1')
    .catch(() => false)
    .then((value) => {
      off ??= value;
      listeners.forEach((listener) => listener());
      return off;
    });
  return loading;
}

/** Whether reminders are off as far as is known yet (null before storage is read). */
export function taxRemindersOff(): boolean | null {
  return off;
}

export function subscribeTaxRemindersOff(listener: () => void): () => void {
  listeners.add(listener);
  void loadTaxRemindersOff();
  return () => {
    listeners.delete(listener);
  };
}

export function setTaxRemindersOff(next: boolean): void {
  off = next;
  listeners.forEach((listener) => listener());
  void AsyncStorage.setItem(STORAGE_KEY, next ? '1' : '0').catch(() => undefined);
  void syncTaxReminders();
}

function reminderCopy(reminder: TaxReminder): { title: string; body: string } {
  const params = { ...reminder.params };
  if (typeof params.date === 'string') params.date = formatTaxDate(params.date);
  if (typeof params.form === 'string') {
    params.form = formName({ form: params.form, formIsName: params.named === 1 });
  }
  const t = (key: string) => I18n.t(`tax_relief.reminders.${reminder.kind}_${key}`, params);
  if (reminder.kind === 'deadline' && typeof reminder.params.copyKey === 'string') {
    return {
      title: `${copyText({ key: reminder.params.copyKey, params })} · ${params.date}`,
      body: params.pays === 0 ? I18n.t('tax_relief.profile_label', params) : t('body'),
    };
  }
  return { title: t('title'), body: t('body') };
}

async function run(): Promise<void> {
  const isOff = await loadTaxRemindersOff();
  const today = dayKeyFromDateLocal(new Date());
  const plan = isOff ? [] : taxReminders(taxReliefRepository.listAllProfiles(), today);
  // Without permission nothing would show: leave the schedule as it is.
  if (plan.length > 0 && (await getPermissionStatus()) !== 'granted') return;
  const now = Date.now();
  const requests = plan.flatMap((reminder) => {
    const date = dateFromDayKeyLocal(reminder.day);
    date.setHours(9, 0, 0, 0);
    if (date.getTime() <= now) return [];
    return [
      {
        id: reminder.id,
        date,
        url: `${TAX_RELIEF_URL}?profile=${encodeURIComponent(reminder.profileId)}`,
        ...reminderCopy(reminder),
      },
    ];
  });
  await replaceTaxReminders(TAX_REMINDER_PREFIX, requests);
}

let queue: Promise<void> = Promise.resolve();

/**
 * Reschedules the reminders from every ledger's returns, today's date and the
 * switch. Runs one at a time, so a burst of edits ends on the latest state.
 * Asks for nothing: without permission it schedules nothing.
 */
export function syncTaxReminders(): Promise<void> {
  queue = queue.then(run).catch(() => undefined);
  return queue;
}
