import { isAssistantAvailable } from '../services/assistantApi';
import { useAssistantPrefs } from './prefs';

/** The floating Assistant button's diameter. */
export const ASSISTANT_FAB_SIZE = 50;
/** Room kept between the button and the last row of a page it floats over. */
const CONTENT_GAP = 8;

/**
 * Extra room a main page's scroll content needs at its end so the floating
 * Assistant button never covers its last row (0 when the button is off). The
 * button sits right on the tab bar's own clearance, so this is its height and
 * a small gap. Pages add it only where the tab bar shows, as the button does.
 */
export function useAssistantFabInset(): number {
  const prefs = useAssistantPrefs();
  return prefs.floatingButton && isAssistantAvailable() ? ASSISTANT_FAB_SIZE + CONTENT_GAP : 0;
}
