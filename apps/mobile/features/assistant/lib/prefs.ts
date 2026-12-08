import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

/**
 * The Assistant's settings (Assistant › Settings). They are this phone's
 * preferences, like how the app looks, so they live in AsyncStorage and not in
 * the ledger's settings (which a backup carries to another phone).
 */
export interface AssistantPrefs {
  /** The floating Assistant button on the main pages. */
  floatingButton: boolean;
  /** A question tapped on a page starts a new chat (the old one stays in Chats). */
  pageQuestionsNewChat: boolean;
  /** "Ask next" under an answer is open; folding it there changes this too. */
  followupsOpen: boolean;
  /** Chats are kept on this phone, to open again from Chats. */
  keepHistory: boolean;
  /** The floating button was swiped half off screen, toward the edge. */
  fabTucked: boolean;
  /** How far the floating button was dragged up from its place above the tab bar, in points. */
  fabLift: number;
}

/** The settings that are switches in Assistant settings. */
export type AssistantSwitch = {
  [K in keyof AssistantPrefs]: AssistantPrefs[K] extends boolean ? K : never;
}[keyof AssistantPrefs];

export const DEFAULT_ASSISTANT_PREFS: AssistantPrefs = {
  floatingButton: true,
  pageQuestionsNewChat: true,
  followupsOpen: true,
  keepHistory: true,
  fabTucked: false,
  fabLift: 0,
};

const STORAGE_KEY = 'money2time.assistant.prefs';

let prefs: AssistantPrefs = DEFAULT_ASSISTANT_PREFS;
const listeners = new Set<() => void>();

export function parseAssistantPrefs(raw: string | null): AssistantPrefs {
  if (!raw) return DEFAULT_ASSISTANT_PREFS;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return DEFAULT_ASSISTANT_PREFS;
    const stored = value as Record<string, unknown>;
    const out = { ...DEFAULT_ASSISTANT_PREFS };
    for (const key of Object.keys(out) as (keyof AssistantPrefs)[]) {
      const saved = stored[key];
      if (typeof out[key] === 'boolean' && typeof saved === 'boolean') {
        Object.assign(out, { [key]: saved });
      } else if (typeof out[key] === 'number' && typeof saved === 'number' && isFinite(saved)) {
        Object.assign(out, { [key]: Math.max(0, saved) });
      }
    }
    return out;
  } catch {
    return DEFAULT_ASSISTANT_PREFS;
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function persist() {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)).catch(() => {
    // Best effort: the choice holds until the app restarts.
  });
}

// Read once at start-up; until then (a few ms) the defaults show. A switch
// changed before that keeps its new value; the others take the stored ones.
let loaded = false;
const changedBeforeLoad = new Set<keyof AssistantPrefs>();
void AsyncStorage.getItem(STORAGE_KEY)
  .then((raw) => {
    const stored = parseAssistantPrefs(raw);
    const next = { ...stored };
    for (const key of changedBeforeLoad) Object.assign(next, { [key]: prefs[key] });
    prefs = next;
    if (changedBeforeLoad.size) persist();
  })
  .catch(() => {
    // The defaults stay.
  })
  .finally(() => {
    loaded = true;
    emit();
  });

export function getAssistantPrefs(): AssistantPrefs {
  return prefs;
}

/** Whether the stored settings have been read (the defaults show until then). */
function getAssistantPrefsLoaded(): boolean {
  return loaded;
}

export function setAssistantPref<K extends keyof AssistantPrefs>(key: K, value: AssistantPrefs[K]) {
  if (prefs[key] === value) return;
  if (!loaded) changedBeforeLoad.add(key);
  prefs = { ...prefs, [key]: value };
  emit();
  persist();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAssistantPrefs(): AssistantPrefs {
  return useSyncExternalStore(subscribe, getAssistantPrefs, getAssistantPrefs);
}

/**
 * Whether the stored settings are in: the floating button waits for them, so
 * it does not flash on for someone who turned it off.
 */
export function useAssistantPrefsLoaded(): boolean {
  return useSyncExternalStore(subscribe, getAssistantPrefsLoaded, getAssistantPrefsLoaded);
}
