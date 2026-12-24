import { createContext } from 'react';

/** Whether the bottom tab a screen sits in is the one showing. Visited tabs stay mounted. */
export const TabActiveContext = createContext(true);
