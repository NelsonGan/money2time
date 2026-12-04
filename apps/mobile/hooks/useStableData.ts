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
  const ref = useRef(value);
  if (ref.current !== value && !sameData(ref.current, value)) ref.current = value;
  return ref.current;
}
