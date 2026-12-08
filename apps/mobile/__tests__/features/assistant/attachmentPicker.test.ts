/**
 * Picking files for the Assistant leaves no temporary copy behind: the
 * picker's full-size photo goes once the shrunk JPEG exists, and a refused
 * PDF's copy goes at once. The photo library's own files are never touched.
 */
import { pickAttachments } from '~/features/assistant/lib/attachmentPicker';

const CACHE = 'file:///app/Library/Caches/';
/** Files on disk by uri, as their bytes. */
const files = new Map<string, Uint8Array>();
let saved = 0;

jest.mock('expo-file-system/next', () => ({
  Paths: { cache: { uri: 'file:///app/Library/Caches/' } },
  File: class {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts.map((part) => (typeof part === 'string' ? part : part.uri)).join('');
    }
    get exists() {
      return files.has(this.uri);
    }
    get size() {
      return files.get(this.uri)?.length ?? 0;
    }
    delete() {
      files.delete(this.uri);
    }
    async bytes() {
      return files.get(this.uri) ?? new Uint8Array();
    }
  },
}));

jest.mock('expo-image-manipulator', () => {
  const image = (width: number, height: number) => ({
    width,
    height,
    saveAsync: async () => {
      const uri = `file:///app/Library/Caches/ImageManipulator/${++saved}.jpg`;
      files.set(uri, new Uint8Array(10));
      return { uri, width, height };
    },
  });
  return {
    SaveFormat: { JPEG: 'jpeg' },
    ImageManipulator: {
      manipulate: () => ({
        resize: () => undefined,
        renderAsync: async () => image(1000, 800),
      }),
    },
  };
});

const libraryAssets: { uri: string; width: number; height: number; fileName: string }[] = [];
jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: async () => ({ granted: true }),
  requestCameraPermissionsAsync: async () => ({ granted: true }),
  launchImageLibraryAsync: async () => ({ canceled: false, assets: libraryAssets }),
  launchCameraAsync: async () => ({ canceled: false, assets: libraryAssets }),
}));

const documents: { uri: string; name: string; mimeType: string; size?: number }[] = [];
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: async () => ({ canceled: false, assets: documents }),
}));

jest.mock('~/services/overlayPresence', () => ({
  withReportedOverlay: (run: () => unknown) => run(),
}));

jest.mock('~/features/assistant/lib/pdfUnlock', () => ({
  unlockPdf: async () => ({ status: 'wrong_password' }),
}));

const bytes = (text: string) => Uint8Array.from([...text].map((char) => char.charCodeAt(0)));

beforeEach(() => {
  files.clear();
  libraryAssets.length = 0;
  documents.length = 0;
});

describe('pickAttachments temporary copies', () => {
  it("deletes the picker's full-size copy once the photo is shrunk", async () => {
    const copy = `${CACHE}ImagePicker/a.jpg`;
    files.set(copy, new Uint8Array(5000));
    libraryAssets.push({ uri: copy, width: 4000, height: 3000, fileName: 'a.jpg' });

    const result = await pickAttachments('library', 3);

    expect(result.status).toBe('picked');
    expect(files.has(copy)).toBe(false);
    const [attachment] = result.status === 'picked' ? result.attachments : [];
    expect(files.has(attachment.uri)).toBe(true);
  });

  it('deletes the copies of photos picked past the free slots', async () => {
    const kept = `${CACHE}ImagePicker/one.jpg`;
    const extra = `${CACHE}ImagePicker/two.jpg`;
    files.set(kept, new Uint8Array(5000));
    files.set(extra, new Uint8Array(5000));
    libraryAssets.push(
      { uri: kept, width: 400, height: 300, fileName: 'one.jpg' },
      { uri: extra, width: 400, height: 300, fileName: 'two.jpg' },
    );

    const result = await pickAttachments('library', 1);

    expect(result.status === 'picked' ? result.attachments : []).toHaveLength(1);
    expect(files.has(extra)).toBe(false);
  });

  it('never deletes a file outside the cache', async () => {
    const original = 'file:///photos/library/b.jpg';
    files.set(original, new Uint8Array(5000));
    libraryAssets.push({ uri: original, width: 400, height: 300, fileName: 'b.jpg' });

    await pickAttachments('library', 3);

    expect(files.has(original)).toBe(true);
  });

  it("deletes a refused PDF's copy and keeps an accepted one", async () => {
    const refused = `${CACHE}DocumentPicker/plain.txt.pdf`;
    files.set(refused, bytes('not a pdf at all'));
    documents.push({ uri: refused, name: 'plain.pdf', mimeType: 'application/pdf' });
    expect(await pickAttachments('file', 3)).toMatchObject({ status: 'problem' });
    expect(files.has(refused)).toBe(false);

    const accepted = `${CACHE}DocumentPicker/ok.pdf`;
    files.set(accepted, bytes('%PDF-1.7\n<< /Type /Page >>\n%%EOF'));
    documents.splice(0, 1, { uri: accepted, name: 'ok.pdf', mimeType: 'application/pdf' });
    const picked = await pickAttachments('file', 3);
    expect(picked).toMatchObject({ status: 'picked' });
    expect(files.has(accepted)).toBe(true);
  });

  it('keeps a locked PDF copy for its password sheet', async () => {
    const locked = `${CACHE}DocumentPicker/locked.pdf`;
    files.set(locked, bytes('%PDF-1.7\n<< /Type /Page >>\ntrailer << /Encrypt 5 0 R >>\n%%EOF'));
    documents.push({ uri: locked, name: 'locked.pdf', mimeType: 'application/pdf' });

    expect(await pickAttachments('file', 3)).toMatchObject({ status: 'locked', uri: locked });
    expect(files.has(locked)).toBe(true);
  });
});
