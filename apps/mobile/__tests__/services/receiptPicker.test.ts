import * as DocumentPicker from 'expo-document-picker';
import { Alert } from 'react-native';

import { pickAndSaveReceipts } from '~/services/receiptPicker';
import { saveReceiptImage } from '~/services/userAssets';

jest.mock('react-native', () => ({
  Alert: { alert: jest.fn() },
  Platform: { OS: 'ios' },
}));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-image-picker', () => ({}));
const mockContents: Record<string, string> = {};
jest.mock('expo-file-system', () => ({
  FileMode: { ReadOnly: 'r' },
  File: class {
    constructor(private uri: string) {}
    open() {
      const text = mockContents[this.uri] ?? '';
      return {
        readBytesSync: () => Uint8Array.from(text, (char) => char.charCodeAt(0)),
        close: () => {},
      };
    }
  },
}));
jest.mock('~/lib/i18n', () => ({ I18n: { t: (key: string) => key } }));
jest.mock('~/services/overlayPresence', () => ({
  withReportedOverlay: (open: () => unknown) => open(),
}));
jest.mock('~/services/userAssets', () => ({
  saveReceiptImage: jest.fn((uri: string, pdf?: boolean) => `${uri}${pdf ? ':pdf' : ':image'}`),
}));

const getDocument = DocumentPicker.getDocumentAsync as jest.Mock;
const alert = Alert.alert as jest.Mock;

function picks(...assets: { name: string; mimeType?: string; size?: number }[]) {
  getDocument.mockResolvedValue({
    canceled: false,
    assets: assets.map((asset) => ({ uri: asset.name, size: 10, ...asset })),
  });
}

describe('receipts picked from Files', () => {
  beforeEach(() => jest.clearAllMocks());

  it('offers every file on iOS, where a phone may not recognise PDFs', async () => {
    picks({ name: 'a.pdf', mimeType: 'application/pdf' });
    await pickAndSaveReceipts('file', 5);
    expect(getDocument.mock.calls[0][0].type).toEqual(['*/*']);
  });

  it('knows a PDF or an image by its name when the phone does not know its type', async () => {
    picks(
      { name: 'bill.PDF', mimeType: 'application/octet-stream' },
      { name: 'photo.heic', mimeType: 'application/octet-stream' },
    );
    await expect(pickAndSaveReceipts('file', 5)).resolves.toEqual({
      status: 'saved',
      paths: ['bill.PDF:pdf', 'photo.heic:image'],
    });
    expect(alert).not.toHaveBeenCalled();
  });

  it('skips another kind of file with an alert and keeps the rest', async () => {
    picks({ name: 'notes.docx', mimeType: 'application/msword' }, { name: 'bill.pdf' });
    await expect(pickAndSaveReceipts('file', 5)).resolves.toEqual({
      status: 'saved',
      paths: ['bill.pdf:pdf'],
    });
    expect(saveReceiptImage).toHaveBeenCalledTimes(1);
    expect(alert).toHaveBeenCalledWith('transactions.editor.receipt.file_wrong_type');
  });

  it('gives no place in the limit to a file it skips', async () => {
    picks({ name: 'notes.docx' }, { name: 'a.pdf' }, { name: 'b.pdf' });
    await expect(pickAndSaveReceipts('file', 2)).resolves.toEqual({
      status: 'saved',
      paths: ['a.pdf:pdf', 'b.pdf:pdf'],
    });
    expect(alert).toHaveBeenCalledTimes(1);
  });

  it('reads the contents of a file whose name does not say what it is', async () => {
    mockContents.bill = '%PDF-1.7';
    mockContents.photo = '\xff\xd8\xff\xe0';
    mockContents.iphone = '\0\0\0\x18ftypheic';
    mockContents.sticker = 'RIFF\x10\0\0\0WEBP';
    mockContents.movie = '\0\0\0\x18ftypqt  ';
    picks(
      { name: 'bill' },
      { name: 'photo' },
      { name: 'iphone' },
      { name: 'sticker' },
      { name: 'movie' },
    );
    await expect(pickAndSaveReceipts('file', 5)).resolves.toEqual({
      status: 'saved',
      paths: ['bill:pdf', 'photo:image', 'iphone:image', 'sticker:image'],
    });
  });

  it('saves nothing when the only file is another kind', async () => {
    picks({ name: 'movie.mp4', mimeType: 'video/mp4' });
    await expect(pickAndSaveReceipts('file', 1)).resolves.toEqual({ status: 'failed' });
    expect(saveReceiptImage).not.toHaveBeenCalled();
  });
});
