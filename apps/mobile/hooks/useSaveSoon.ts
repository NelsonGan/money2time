import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

/** Long enough for a postcard to change places. */
const SAVE_DELAY_MS = 1300;

/**
 * Saves a choice a moment after it is made. Saving a setting renders the whole
 * app again, and an animation the same tap starts would wait for it. The screen
 * shows the choice from its own state meanwhile.
 *
 * `saveNow` is for leaving the screen; unmounting and leaving the app do it too,
 * so a choice is never lost.
 */
export function useSaveSoon<T extends object>(save: (changes: T) => void) {
  const saveRef = useRef(save);
  saveRef.current = save;
  const waiting = useRef<T | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const saveNow = useCallback(() => {
    clearTimeout(timer.current);
    const changes = waiting.current;
    waiting.current = null;
    if (changes) saveRef.current(changes);
  }, []);

  const saveSoon = useCallback(
    (changes: T) => {
      waiting.current = { ...waiting.current, ...changes };
      clearTimeout(timer.current);
      timer.current = setTimeout(saveNow, SAVE_DELAY_MS);
    },
    [saveNow],
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') saveNow();
    });
    return () => {
      subscription.remove();
      saveNow();
    };
  }, [saveNow]);

  return { saveSoon, saveNow };
}
