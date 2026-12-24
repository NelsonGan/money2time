/**
 * Deleting a receipt: a PDF's preview drawings (hooks/usePdfPreview) go with
 * it; a photo has none.
 */
const disk = new Set<string>();

jest.mock('expo-file-system/next', () => {
  class File {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = parts
        .map((part) => (typeof part === 'string' ? part : (part as { uri: string }).uri))
        .join('/');
    }
    get exists() {
      return disk.has(this.uri);
    }
    delete() {
      disk.delete(this.uri);
    }
  }
  return { File, Directory: class {}, Paths: { document: 'doc' } };
});

import { getPdfThumbnailModule } from '~/modules/pdf-thumbnail';
import { deleteReceiptImage } from '~/services/userAssets';

const forget = jest.fn(() => Promise.resolve());

beforeEach(() => {
  disk.clear();
  forget.mockClear();
  (getPdfThumbnailModule as jest.Mock).mockReturnValue({ forget });
});

afterAll(() => {
  (getPdfThumbnailModule as jest.Mock).mockReturnValue(null);
});

it('deletes a PDF receipt and its preview drawings', () => {
  disk.add('doc/user-assets/receipts/a1.pdf');
  deleteReceiptImage('receipts/a1.pdf');
  expect(disk.size).toBe(0);
  expect(forget).toHaveBeenCalledWith('doc/user-assets/receipts/a1.pdf');
});

it('leaves the preview module alone for a photo receipt', () => {
  disk.add('doc/user-assets/receipts/b2.jpg');
  deleteReceiptImage('receipts/b2.jpg');
  expect(disk.size).toBe(0);
  expect(forget).not.toHaveBeenCalled();
});

it('skips the drawings when the build has no preview module', () => {
  (getPdfThumbnailModule as jest.Mock).mockReturnValue(null);
  disk.add('doc/user-assets/receipts/c3.pdf');
  expect(() => deleteReceiptImage('receipts/c3.pdf')).not.toThrow();
  expect(disk.size).toBe(0);
});
