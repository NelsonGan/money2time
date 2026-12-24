import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system/next';

/**
 * The in-app Assistant (removed) kept chats, with copies of the photos and
 * PDFs sent in them, under Documents/assistant-chats, and its settings and
 * suggested questions in AsyncStorage. It also left decrypted copies of
 * password-protected PDFs (`unlocked-<id>.pdf`) in the cache when the app
 * closed before one was sent. Nothing reads them any more, so they are
 * deleted at launch on a phone that still has them. Remove this once phones
 * have had a release or two to run it.
 */
const CHATS_DIR = 'assistant-chats';
const UNLOCKED_PDF = /^unlocked-.+\.pdf$/;
const STORAGE_KEYS = ['money2time.assistant.prefs', 'money2time.assistant.suggestions'];

export async function removeAssistantData(): Promise<void> {
  try {
    const chats = new Directory(Paths.document, CHATS_DIR);
    if (chats.exists) chats.delete();
  } catch {
    // Tried again at the next launch.
  }
  try {
    for (const entry of Paths.cache.list()) {
      if (entry instanceof File && UNLOCKED_PDF.test(entry.name)) entry.delete();
    }
  } catch {
    // Tried again at the next launch; the system clears the cache in time anyway.
  }
  await AsyncStorage.multiRemove(STORAGE_KEYS).catch(() => undefined);
}
