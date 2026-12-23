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
 * Whether this member gets the Lifetime sale now (`active`: eligible, and in
 * the flag's `sale` group), and whether the store sells it to them
 * (`LifetimeSaleHost` finds out). The flag is read, and flags fetched, only for
 * eligible members, so the two groups hold nobody else. `reportExposure` counts
 * the member in the test; one caller does it.
 */
export function useLifetimeSale({ reportExposure = false } = {}): {
  active: boolean;
  availability: LifetimeSaleAvailability;
} {
  const { settings } = useApp();
  const { isPro, isStatusKnown, customerState } = usePro();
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
    sendEvent: reportExposure,
  });
  const appUserId = settings.appUserId ?? null;
  const availability = useSyncExternalStore(subscribeLifetimeSaleAvailability, () =>
    getLifetimeSaleAvailability(appUserId),
  );
  return { active: eligible && variant === LIFETIME_SALE_VARIANT, availability };
}
