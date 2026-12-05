import { useCallback, useSyncExternalStore } from 'react';

import { dayKeyFromDateLocal } from '~/utils/formatters';

import { taxCountryRules } from '../countries/core';
import type { TaxProfile } from '../types';

/**
 * The profile the Tax Relief page shows, shared by the Settings page and the
 * bottom-bar page so both open on the same one. Kept for the session only:
 * on launch the page opens on this year's profile.
 */
let selectedId: string | null = null;
const listeners = new Set<() => void>();

export function selectTaxProfile(id: string | null): void {
  if (selectedId === id) return;
  selectedId = id;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * The profile to show: the chosen one while it exists, else the oldest year
 * still in its filing season (in May the return being filed is last year's),
 * else the latest year's. Pure.
 */
export function pickTaxProfile(
  profiles: readonly TaxProfile[],
  chosenId: string | null,
  today: string,
): TaxProfile | null {
  const chosen = chosenId ? profiles.find((profile) => profile.id === chosenId) : undefined;
  if (chosen) return chosen;
  const byYear = [...profiles].sort((a, b) => a.year - b.year || a.sortOrder - b.sortOrder);
  const open = byYear.find((profile) => {
    const ends = taxCountryRules(profile.country)?.filingSeasonEnds(profile.year);
    return ends != null && ends >= today;
  });
  return open ?? byYear[byYear.length - 1] ?? null;
}

export function useSelectedTaxProfile(
  profiles: readonly TaxProfile[],
): [TaxProfile | null, (id: string) => void] {
  const chosenId = useSyncExternalStore(subscribe, () => selectedId);
  const select = useCallback((id: string) => selectTaxProfile(id), []);
  return [pickTaxProfile(profiles, chosenId, dayKeyFromDateLocal(new Date())), select];
}
