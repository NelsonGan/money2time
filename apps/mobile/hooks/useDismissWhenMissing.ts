import { useEffect, useRef } from 'react';

/**
 * Leaves a screen whose subject is gone: deleted in an editor pushed on top of
 * it, by another phone, or with a restore. Once only: `onClose` is often a
 * fresh closure on every render, and a second call would pop another screen.
 */
export function useDismissWhenMissing(missing: boolean, onClose: () => void): void {
  const dismissed = useRef(false);
  useEffect(() => {
    if (!missing || dismissed.current) return;
    dismissed.current = true;
    onClose();
  }, [missing, onClose]);
}
