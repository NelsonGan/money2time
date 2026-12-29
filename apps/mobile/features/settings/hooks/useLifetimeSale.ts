import { useSyncExternalStore } from 'react';

import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';

import {
  getOpenLifetimeSale,
  isEligibleForLifetimeSale,
  type LifetimeSale,
} from '../lib/lifetimeSale';
import {
  getLifetimeSaleAvailability,
  type LifetimeSaleAvailability,
  subscribeLifetimeSaleAvailability,
} from '../lifetimeSale';

/**
 * Whether this member gets the Lifetime sale now, and whether the store sells
 * it to them (`availability`, which `LifetimeSaleHost` finds out).
 */
export function useLifetimeSale(): {
  eligible: boolean;
  availability: LifetimeSaleAvailability;
  /** The sale when both hold: every place that sells Lifetime points at it. */
  activeSale: LifetimeSale | null;
} {
  const { settings } = useApp();
  const { isPro, isStatusKnown, customerState } = usePro();
  const appUserId = settings.appUserId ?? null;
  const availability = useSyncExternalStore(subscribeLifetimeSaleAvailability, () =>
    getLifetimeSaleAvailability(appUserId),
  );
  const now = new Date();
  const eligible = isEligibleForLifetimeSale({
    isPro,
    isStatusKnown,
    onboardingCompleted: !!settings.onboardingCompleted,
    customerState,
    firstAppOpen: settings.firstAppOpen,
    now,
  });
  const activeSale = eligible && availability === 'available' ? getOpenLifetimeSale(now) : null;
  return { eligible, availability, activeSale };
}
