import { type RefObject, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

/**
 * Android's Back on a paywall page that no route holds. Ignored, like the
 * page's own buttons, while a purchase or restore is under way. Without
 * `onBack`, Back is left to the navigator.
 */
export function usePaywallBack(
  onBack: (() => void) | undefined,
  storeActionInFlightRef: RefObject<boolean>,
): void {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const handles = onBack !== undefined;
  useEffect(() => {
    if (!handles) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!storeActionInFlightRef.current) onBackRef.current?.();
      return true;
    });
    return () => subscription.remove();
  }, [handles, storeActionInFlightRef]);
}
