/**
 * The last assistant conversation, kept in memory for a while after the screen
 * closes, so following a chart's "Open in …" and coming back finds it again.
 * Only for the same user and ledger; erasing or restoring the data forgets it.
 * Chats are never written to the database or the backup.
 *
 * Its own module (no imports from the app's context) so AppContext can forget
 * it without an import cycle.
 */
const KEEP_MS = 30 * 60_000;

interface Saved<T> {
  key: string;
  chat: T;
  at: number;
}

let saved: Saved<unknown> | null = null;

export function saveAssistantChat<T>(key: string, chat: T | null) {
  saved = chat ? { key, chat, at: Date.now() } : null;
}

/** The kept chat for `key`, once: taking it clears it. */
export function takeAssistantChat<T>(key: string): T | null {
  const chat = saved;
  saved = null;
  return chat && chat.key === key && Date.now() - chat.at < KEEP_MS ? (chat.chat as T) : null;
}

/** Forgets the kept conversation (data erased or restored, New chat). */
export function forgetAssistantChat() {
  saved = null;
}

// The id of the chat open in the Assistant, or kept from it a moment ago:
// Chats marks it, and deleting it there forgets the kept copy too.
let currentThreadId: string | null = null;

export function setCurrentAssistantThreadId(id: string | null) {
  currentThreadId = id;
}

export function currentAssistantThreadId(): string | null {
  return currentThreadId;
}
