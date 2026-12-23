import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { FEATURE_FLAGS, useFeatureFlag } from '~/services/featureFlags';

import { isEligibleForLifetimeSale, LIFETIME_SALE_VARIANT } from '../lib/lifetimeSale';

/**
 * Whether this member gets the Lifetime sale now: eligible, and in the flag's
 * `sale` group. The flag is read (and flags fetched) only for eligible members,
 * so the two groups hold nobody else. `reportExposure` counts the member in
 * the test; one caller does it.
 */
export function useLifetimeSaleActive({ reportExposure = false } = {}): boolean {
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
  return eligible && variant === LIFETIME_SALE_VARIANT;
}
