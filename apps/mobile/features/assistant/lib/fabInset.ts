import { createContext, useContext } from 'react';

import { isAssistantAvailable } from '../services/assistantApi';
import { useAssistantPrefs } from './prefs';

/** The floating Assistant button's diameter. */
export const ASSISTANT_FAB_SIZE = 50;
/** Room kept between the button and the last row of a page it floats over. */
const CONTENT_GAP = 8;

/**
 * Whether the tab shell shows the floating Assistant button over the page on
 * screen: not where a + owns the corner, nor on Settings or Albums.
 */
export const AssistantFabShownContext = createContext(true);

/** Whether the floating Assistant button is on at all (setting and service). */
export function useAssistantFabEnabled(): boolean {
  const prefs = useAssistantPrefs();
  return prefs.floatingButton && isAssistantAvailable();
}

/**
 * Extra room a main page's scroll content needs at its end so the floating
 * Assistant button never covers its last row (0 when the button is off). The
 * button sits right on the tab bar's own clearance, so this is its height and
 * a small gap. Pages add it only where the tab bar shows, as the button does.
 */
export function useAssistantFabInset(): number {
  const enabled = useAssistantFabEnabled();
  const shown = useContext(AssistantFabShownContext);
  return shown && enabled ? ASSISTANT_FAB_SIZE + CONTENT_GAP : 0;
}
