import { useSyncExternalStore } from 'react';

import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';

import { isEligibleForLifetimeSale } from '../lib/lifetimeSale';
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
  /** Both: every place that sells Lifetime points at the sale. */
  active: boolean;
} {
  const { settings } = useApp();
  const { isPro, isStatusKnown, customerState } = usePro();
  const appUserId = settings.appUserId ?? null;
  const availability = useSyncExternalStore(subscribeLifetimeSaleAvailability, () =>
    getLifetimeSaleAvailability(appUserId),
  );
  const eligible = isEligibleForLifetimeSale({
    isPro,
    isStatusKnown,
    onboardingCompleted: !!settings.onboardingCompleted,
    customerState,
    firstAppOpen: settings.firstAppOpen,
    now: new Date(),
  });
  return { eligible, availability, active: eligible && availability === 'available' };
}
