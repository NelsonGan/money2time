import { useSyncExternalStore } from 'react';

import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';

import {
  canReceiveLifetimeSale,
  type LifetimeSale,
  type LifetimeSaleOffer,
} from '../lib/lifetimeSale';
import {
  getLifetimeSaleSnapshot,
  type LifetimeSaleAvailability,
  subscribeLifetimeSaleAvailability,
} from '../lifetimeSale';

/**
 * Whether this member can receive a Lifetime sale, and the active remote sale
 * currently offered by the store (if any).
 */
export function useLifetimeSale(): {
  eligible: boolean;
  availability: LifetimeSaleAvailability;
  /** The sale when both hold: every place that sells Lifetime points at it. */
  activeSale: LifetimeSale | null;
  activeOffer: LifetimeSaleOffer | null;
} {
  const { settings } = useApp();
  const { isPro, isStatusKnown, customerState } = usePro();
  const appUserId = settings.appUserId ?? null;
  const firstAppOpen = settings.firstAppOpen ?? null;
  const snapshot = useSyncExternalStore(subscribeLifetimeSaleAvailability, () =>
    getLifetimeSaleSnapshot(appUserId, firstAppOpen),
  );
  const eligible = canReceiveLifetimeSale({
    isPro,
    isStatusKnown,
    onboardingCompleted: !!settings.onboardingCompleted,
    customerState,
  });
  const activeOffer = eligible && snapshot.availability === 'available' ? snapshot.offer : null;
  return {
    eligible,
    availability: snapshot.availability,
    activeSale: activeOffer?.sale ?? null,
    activeOffer,
  };
}
