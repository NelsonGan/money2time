import { type ParamListBase, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';

type StackPage = NativeStackNavigationProp<ParamListBase>;

/** For a change with nothing over this page, whose end no transition tells. */
const LATEST_MS = 900;

/**
 * `value` as it was when the page was last on screen, and as it is now once
 * the page over it has slid away, so a change made there is seen happening
 * here. `value` has to keep its identity while nothing in it changes.
 */
export function useWhenShown<T extends object | null>(value: T, isShown: boolean): T {
  const navigation = useNavigation<StackPage>();
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!isShown || shown === value) return undefined;
    const show = () => setShown(value);
    const latest = setTimeout(show, LATEST_MS);
    // In the Settings tab, the page that was over this one is in the stack round the tabs.
    const stops = [navigation, navigation.getParent<StackPage>()].map((stack) =>
      stack?.addListener('transitionEnd', ({ data }) => {
        if (!data.closing) show();
      }),
    );
    return () => {
      clearTimeout(latest);
      stops.forEach((stop) => stop?.());
    };
  }, [isShown, navigation, shown, value]);
  return shown;
}
