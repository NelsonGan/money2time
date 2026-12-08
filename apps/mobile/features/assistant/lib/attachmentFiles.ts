import { Directory, File, Paths } from 'expo-file-system/next';

import type { ChatAttachment } from './attachmentRules';

/**
 * A question's files, kept with its chat: one folder per chat next to the
 * kept chats (threads.ts), deleted with it, never synced or backed up.
 */

// ── Kept with the chat ───────────────────────────────────────────────────────

const FILES_DIR = ['assistant-chats', 'files'] as const;

function filesDir(): Directory {
  return new Directory(Paths.document, ...FILES_DIR);
}

function safeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '');
}

function chatDir(chatId: string): Directory {
  return new Directory(filesDir(), safeId(chatId));
}

/**
 * Copies the question's attachments into its chat's folder, so they outlive
 * the temporary copies and go when the chat is deleted. An attachment already
 * there (a retry) stays as it is.
 */
export async function keepAttachments(
  chatId: string,
  attachments: readonly ChatAttachment[],
): Promise<ChatAttachment[]> {
  if (!attachments.length) return [];
  const folder = chatDir(chatId);
  if (!folder.exists) folder.create({ intermediates: true, idempotent: true });
  const kept: ChatAttachment[] = [];
  for (const attachment of attachments) {
    if (attachment.path) {
      kept.push(attachment);
      continue;
    }
    const fileName = `${safeId(attachment.id)}.${attachment.kind === 'pdf' ? 'pdf' : 'jpg'}`;
    const target = new File(folder, fileName);
    if (!target.exists) await new File(attachment.uri).copy(target);
    // The chat's copy is the one that counts now: deleting the chat deletes it.
    discardAttachment(attachment);
    kept.push({ ...attachment, path: [...FILES_DIR, safeId(chatId), fileName].join('/') });
  }
  return kept;
}

/**
 * Deletes an attachment's temporary copy in the cache (the picker's, a shrunk
 * photo or an unlocked PDF), once it is kept with its chat or taken out of the
 * question box, so no copy of the file outlives the chat.
 */
export function discardAttachment(attachment: ChatAttachment) {
  if (!attachment.path) discardCacheFile(attachment.uri);
}

/**
 * Deletes a file the app copied into its cache: a picker's copy of a photo or
 * PDF, once it has been shrunk, unlocked or refused. Files outside the cache
 * (the photo library's own) are never touched.
 */
export function discardCacheFile(uri: string) {
  try {
    if (!uri.startsWith(Paths.cache.uri)) return;
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // The system clears its cache in time.
  }
}

/** Deletes a chat's files. */
export function deleteChatAttachments(chatId: string) {
  try {
    const folder = chatDir(chatId);
    if (folder.exists) folder.delete();
  } catch {
    // An orphan folder goes in the next prune.
  }
}

/** Deletes every chat's files. */
export function deleteAllChatAttachments() {
  try {
    const folder = filesDir();
    if (folder.exists) folder.delete();
  } catch {
    // Nothing more to do.
  }
}

/**
 * Deletes the files of chats that are gone: neither kept in Chats nor the one
 * open (chats are not kept when the person turned that off).
 */
export function pruneChatAttachments(keep: ReadonlySet<string>) {
  try {
    const folder = filesDir();
    if (!folder.exists) return;
    for (const entry of folder.list()) {
      if (entry instanceof Directory && !keep.has(entry.name)) entry.delete();
    }
  } catch {
    // Tried again next time.
  }
}

/** Where the attachment's file is now, to show it. */
export function attachmentUri(attachment: ChatAttachment): string {
  return attachment.path ? new File(Paths.document, attachment.path).uri : attachment.uri;
}

/** The file's bytes as base64, for the request; null when it is no longer on the phone. */
export async function attachmentBase64(attachment: ChatAttachment): Promise<string | null> {
  try {
    const file = new File(attachmentUri(attachment));
    if (!file.exists) return null;
    return await file.base64();
  } catch {
    return null;
  }
}
