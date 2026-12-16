// What the removed in-app Assistant left on a phone: its chats folder, the
// decrypted PDFs it kept in the cache, and its two AsyncStorage keys.
const deleted: string[] = [];
let chatsExist = true;

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { multiRemove: jest.fn(async () => undefined) },
}));

jest.mock('expo-file-system/next', () => {
  class File {
    constructor(public name: string) {}
    delete() {
      deleted.push(`cache/${this.name}`);
    }
  }
  class Directory {
    name: string;
    constructor(_parent: unknown, name: string) {
      this.name = name;
    }
    get exists() {
      return chatsExist;
    }
    delete() {
      deleted.push(`documents/${this.name}`);
    }
  }
  const cache = {
    list: () => [
      new File('unlocked-abc123.pdf'),
      new File('receipt-1.jpg'),
      new File('statement.pdf'),
      new Directory(null, 'unlocked-folder.pdf'),
    ],
  };
  return { File, Directory, Paths: { document: {}, cache } };
});

import AsyncStorage from '@react-native-async-storage/async-storage';

import { removeAssistantData } from '~/services/removedAssistantData';

beforeEach(() => {
  deleted.length = 0;
  chatsExist = true;
  jest.mocked(AsyncStorage.multiRemove).mockClear();
});

it('deletes the chats folder, the unlocked PDFs and the saved settings, nothing else', async () => {
  await removeAssistantData();
  expect(deleted).toEqual(['documents/assistant-chats', 'cache/unlocked-abc123.pdf']);
  expect(AsyncStorage.multiRemove).toHaveBeenCalledWith([
    'money2time.assistant.prefs',
    'money2time.assistant.suggestions',
  ]);
});

it('leaves a phone that never had chats alone', async () => {
  chatsExist = false;
  await removeAssistantData();
  expect(deleted).toEqual(['cache/unlocked-abc123.pdf']);
});
