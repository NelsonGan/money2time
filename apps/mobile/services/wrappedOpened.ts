import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Remembers the last year whose Wrapped was opened, for each person on this
 * phone: until then Home's gift stands out. Kept in memory too, so the gift
 * settles at once and does not ask the phone again.
 */
const KEY_PREFIX = 'money2time.wrapped.openedYear';
const opened = new Map<string, number>();
const reads = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();

const storageKey = (appUserId: string) => `${KEY_PREFIX}:${appUserId}`;

function remember(appUserId: string, year: number): void {
  // A slow read must not undo an opening that happened meanwhile.
  if ((opened.get(appUserId) ?? -1) >= year) return;
  opened.set(appUserId, year);
  listeners.forEach((listener) => listener());
}

/** The last year opened, 0 for none, or undefined until the phone has said. */
export function openedWrappedYear(appUserId: string): number | undefined {
  if (!opened.has(appUserId) && !reads.has(appUserId)) {
    reads.set(
      appUserId,
      AsyncStorage.getItem(storageKey(appUserId)).then(
        (stored) => remember(appUserId, Number(stored) || 0),
        () => remember(appUserId, 0),
      ),
    );
  }
  return opened.get(appUserId);
}

export function markWrappedOpened(appUserId: string, year: number): void {
  remember(appUserId, year);
  void AsyncStorage.setItem(storageKey(appUserId), String(year)).catch(() => undefined);
}

export function subscribeWrappedOpened(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Test-only. */
export function resetWrappedOpened(): void {
  opened.clear();
  reads.clear();
}
