import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { dayKeyFromDateLocal } from '~/utils/formatters';

/** The local day, YYYY-MM-DD, for what changes by itself at midnight in an app left open. */
export function useToday(): string {
  const [today, setToday] = useState(() => dayKeyFromDateLocal(new Date()));
  useEffect(() => {
    const read = () => setToday(dayKeyFromDateLocal(new Date()));
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timer = setTimeout(read, midnight.getTime() - now.getTime() + 1000);
    // Timers stand still while the app is in the background.
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') read();
    });
    return () => {
      clearTimeout(timer);
      listener.remove();
    };
  }, [today]);
  return today;
}
