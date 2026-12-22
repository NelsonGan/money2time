import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Remembers that the yearly recap was offered, so each year's invitation shows
 * once. Kept in memory too, so a phone that cannot write is not asked twice in
 * one session.
 */
const KEY_PREFIX = 'money2time.recap.invitedYear';
const invitedInMemory = new Map<string, number>();

function storageKey(appUserId: string) {
  return `${KEY_PREFIX}:${appUserId}`;
}

export async function wasInvitedToRecap(appUserId: string, year: number): Promise<boolean> {
  const inMemory = invitedInMemory.get(appUserId);
  if (inMemory !== undefined && inMemory >= year) return true;
  const stored = Number(await AsyncStorage.getItem(storageKey(appUserId)).catch(() => null));
  return Number.isFinite(stored) && stored >= year;
}

export async function markInvitedToRecap(appUserId: string, year: number): Promise<void> {
  invitedInMemory.set(appUserId, year);
  await AsyncStorage.setItem(storageKey(appUserId), String(year)).catch(() => undefined);
}

/** Test-only. */
export function resetRecapInvite(): void {
  invitedInMemory.clear();
}
