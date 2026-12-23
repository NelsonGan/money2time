import { useSyncExternalStore } from 'react';

import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { FEATURE_FLAGS, useFeatureFlag } from '~/services/featureFlags';

import { isEligibleForLifetimeSale, LIFETIME_SALE_VARIANT } from '../lib/lifetimeSale';
import {
  getLifetimeSaleAvailability,
  type LifetimeSaleAvailability,
  subscribeLifetimeSaleAvailability,
} from '../lifetimeSale';

/**
 * Whether this member gets the Lifetime sale now. `eligible` holds for both
 * groups of the test; `active` adds the flag's `sale` group. `availability` is
 * whether the store sells it to them, which `LifetimeSaleHost` finds out. The
 * flag is read, and flags fetched, only for eligible members.
 */
export function useLifetimeSale({
  reportExposure = false,
}: {
  /** Count the member in the test, once the sale can be sold to them. One caller does it. */
  reportExposure?: boolean;
} = {}): {
  eligible: boolean;
  active: boolean;
  /** Eligible, but the flag has not loaded yet. */
  undecided: boolean;
  availability: LifetimeSaleAvailability;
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
  const variant = useFeatureFlag(FEATURE_FLAGS.lifetimeSale, {
    enabled: eligible,
    sendEvent: reportExposure && availability === 'available',
  });
  return {
    eligible,
    active: eligible && variant === LIFETIME_SALE_VARIANT,
    undecided: eligible && variant === undefined,
    availability,
  };
}
