import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { getPermissionStatus, requestPermissions } from '~/services/notifications';

import {
  setTaxRemindersOff,
  subscribeTaxRemindersOff,
  taxRemindersOff,
} from '../services/taxReminders';

/**
 * Whether reminders are on, and a switch that asks for permission when
 * turning them on. On only when they are not turned off and notifications
 * are allowed, so a switch never shows on for reminders that cannot arrive.
 */
export function useTaxRemindersSetting(): [boolean, (on: boolean) => Promise<void>] {
  const isOff = useSyncExternalStore(subscribeTaxRemindersOff, () => taxRemindersOff() === true);
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    let alive = true;
    const check = () =>
      void getPermissionStatus().then((status) => {
        if (alive) setGranted(status === 'granted');
      });
    check();
    // Back from the system settings with notifications allowed.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      alive = false;
      subscription.remove();
    };
  }, []);

  const set = useCallback(async (on: boolean) => {
    if (on) {
      const allowed = (await requestPermissions()) === 'granted';
      setGranted(allowed);
      if (!allowed) return;
    }
    setTaxRemindersOff(!on);
  }, []);

  return [!isOff && granted, set];
}
