import { useRef } from 'react';

import { sameData } from '~/utils/sameData';

/**
 * The previous value when `value` holds the same data (by {@link sameData}),
 * so a reload that read back exactly what the app already had keeps the old
 * identity and re-renders nothing that depends on it. AppContext's full
 * reload (`refreshAll`, which also runs after many writes and every Cloud Sync
 * pull) re-reads every table; each read used to be a new identity, and every
 * consumer in every mounted tab re-rendered for it.
 */
export function useStableData<T>(value: T): T {
  const stable = useRef(value);
  // The raw value last compared, so each new identity is compared once, not
  // on every render while the kept object stands in for it.
  const lastRaw = useRef(value);
  if (lastRaw.current !== value) {
    lastRaw.current = value;
    if (!sameData(stable.current, value)) stable.current = value;
  }
  return stable.current;
}
