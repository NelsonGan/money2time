import { createContext, useContext } from 'react';

import { FLOATING_ROW_HEIGHT } from '~/components/navigation/AddFab';

import { useAssistantPrefs, useAssistantPrefsLoaded } from './prefs';
import { useAssistantAllowed } from './rollout';

/** The floating Assistant button's diameter. */
export const ASSISTANT_FAB_SIZE = FLOATING_ROW_HEIGHT;
/** The gap between the button and what floats in its row (Home's Today pill, Albums' Auto-add). */
export const ASSISTANT_FAB_ROW_GAP = 12;
/** Room kept between the button and the last row of a page it floats over. */
const CONTENT_GAP = 8;

/**
 * Whether the page on screen keeps room at its end for the floating Assistant
 * button. Not where a + sits in the other corner (the page already keeps room
 * for that row, which the button's row fits in), nor with the side rail (the
 * Assistant is in the rail) or on Albums (it keeps its own).
 */
export const AssistantFabRoomContext = createContext(true);

/**
 * Whether the Assistant button (floating, or the side rail's item) is on: the
 * Assistant is allowed (set up, and the `assistant` flag on) and the person
 * has not turned the button off. Waits for the stored settings, so it does not
 * flash on for someone who turned it off.
 */
export function useAssistantFabEnabled(): boolean {
  const prefs = useAssistantPrefs();
  const loaded = useAssistantPrefsLoaded();
  const allowed = useAssistantAllowed();
  return loaded && prefs.floatingButton && allowed;
}

/**
 * Extra room a main page's scroll content needs at its end so the floating
 * Assistant button never covers its last row (0 when the button is off). The
 * button sits right on the tab bar's own clearance, so this is its height and
 * a small gap. Pages add it only where the tab bar shows, as the button does.
 */
export function useAssistantFabInset(): number {
  const enabled = useAssistantFabEnabled();
  const needsRoom = useContext(AssistantFabRoomContext);
  return needsRoom && enabled ? ASSISTANT_FAB_SIZE + CONTENT_GAP : 0;
}
