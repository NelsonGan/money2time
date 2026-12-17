import type { TransactionWithRelations } from '~/types';

// An in-memory stand-in for the file the archive is streamed into.
const written = new Map<string, Uint8Array[]>();

jest.mock('expo-file-system/next', () => {
  class File {
    readonly uri: string;
    exists = false;
    constructor(...parts: unknown[]) {
      this.uri = parts.map(String).join('/');
    }
    create() {
      this.exists = true;
      written.set(this.uri, []);
    }
    delete() {
      this.exists = false;
      written.delete(this.uri);
    }
    open() {
      const chunks = written.get(this.uri)!;
      return {
        writeBytes: async (bytes: Uint8Array) => {
          chunks.push(Uint8Array.from(bytes));
        },
        close: () => {},
      };
    }
  }
  return { File, Directory: class {}, Paths: { cache: 'cache' }, FileMode: { WriteOnly: 'w' } };
});
jest.mock('expo-sharing', () => ({}));

// Receipts on "disk": ref → bytes. A ref missing here is a deleted file.
const stored = new Map<string, Uint8Array>();
jest.mock('~/services/userAssets', () => ({
  receiptFileForUpload: (ref: string) => {
    const bytes = stored.get(ref);
    return bytes ? { mime: 'image/jpeg', size: bytes.length, read: async () => bytes } : null;
  },
}));

import { File } from 'expo-file-system/next';

import {
  monthNamesFor,
  planReceiptArchive,
  ReceiptExportError,
  receiptExportFileName,
  safeFileNamePart,
  writeReceiptZip,
} from '~/services/receiptExportService';
import { crc32 } from '~/utils/zip';

const LABELS = { monthNames: monthNamesFor('en'), fallbackTitle: 'Receipt' };

function entry(overrides: Partial<TransactionWithRelations> = {}): TransactionWithRelations {
  return {
    id: 't1',
    type: 'expense',
    amount: 12.5,
    currency: 'MYR',
    date: '2026-12-03',
    categoryName: 'Food',
    note: 'Lunch',
    receiptUri: 'receipts/a.jpg',
    extraReceiptUris: null,
    createdAt: '2026-12-03T04:00:00.000Z',
    ...overrides,
  } as TransactionWithRelations;
}

/** Reads a STORED ZIP back through its central directory: { path: bytes }. */
function readZip(bytes: Uint8Array): Map<string, Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const endAt = bytes.length - 22;
  expect(view.getUint32(endAt, true)).toBe(0x06054b50);
  const count = view.getUint16(endAt + 10, true);
  let at = view.getUint32(endAt + 16, true);
  const files = new Map<string, Uint8Array>();
  for (let i = 0; i < count; i += 1) {
    expect(view.getUint32(at, true)).toBe(0x02014b50);
    const crc = view.getUint32(at + 16, true);
    const size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const localAt = view.getUint32(at + 42, true);
    const name = Buffer.from(bytes.slice(at + 46, at + 46 + nameLength)).toString('utf8');
    expect(view.getUint32(localAt, true)).toBe(0x04034b50);
    const dataAt = localAt + 30 + view.getUint16(localAt + 26, true);
    const data = bytes.slice(dataAt, dataAt + size);
    expect(crc32(data)).toBe(crc);
    files.set(name, data);
    at += 46 + nameLength;
  }
  return files;
}

function concat(chunks: Uint8Array[]): Uint8Array {
  return Uint8Array.from(Buffer.concat(chunks));
}

describe('planReceiptArchive', () => {
  it('puts each receipt in a year folder, then a month folder, oldest first', () => {
    const paths = planReceiptArchive(
      [
        entry({ id: 'dec', date: '2026-12-03', receiptUri: 'receipts/dec.jpg' }),
        entry({ id: 'jan', date: '2027-01-15', note: 'Taxi', receiptUri: 'receipts/jan.pdf' }),
        entry({ id: 'nov', date: '2026-11-28', note: 'Team lunch', receiptUri: 'receipts/n.png' }),
      ],
      LABELS,
    ).map((item) => item.path);

    expect(paths).toEqual([
      '2026/11 November/2026-11-28 Team lunch.png',
      '2026/12 December/2026-12-03 Lunch.jpg',
      '2027/01 January/2027-01-15 Taxi.pdf',
    ]);
  });

  it('numbers an entry’s receipts and keeps same-day, same-title files apart', () => {
    const paths = planReceiptArchive(
      [
        entry({
          id: 'a',
          receiptUri: 'receipts/1.jpg',
          extraReceiptUris: ['receipts/2.jpg'],
          createdAt: '2026-12-03T01:00:00.000Z',
        }),
        entry({ id: 'b', receiptUri: 'receipts/3.jpg', createdAt: '2026-12-03T02:00:00.000Z' }),
        entry({
          id: 'c',
          note: 'LUNCH',
          receiptUri: 'receipts/4.jpg',
          createdAt: '2026-12-03T03:00:00.000Z',
        }),
      ],
      LABELS,
    ).map((item) => item.path);

    expect(paths).toEqual([
      '2026/12 December/2026-12-03 Lunch (1).jpg',
      '2026/12 December/2026-12-03 Lunch (2).jpg',
      '2026/12 December/2026-12-03 Lunch.jpg',
      // Same name but for case, so a Mac or Windows folder would overwrite it;
      // `(2)` is taken by the first entry's second receipt.
      '2026/12 December/2026-12-03 LUNCH (3).jpg',
    ]);
  });

  it('names a receipt by its category, or a fallback, when the note is empty', () => {
    const paths = planReceiptArchive(
      [
        entry({ id: 'a', note: '  ', categoryName: 'Groceries', receiptUri: 'receipts/1.jpg' }),
        entry({ id: 'b', note: null, categoryName: null, receiptUri: 'receipts/2.heic' }),
      ],
      LABELS,
    ).map((item) => item.path);

    expect(paths).toEqual([
      '2026/12 December/2026-12-03 Groceries.jpg',
      '2026/12 December/2026-12-03 Receipt.heic',
    ]);
  });

  it('leaves out entries with no receipt', () => {
    expect(planReceiptArchive([entry({ receiptUri: null })], LABELS)).toEqual([]);
  });

  it('stamps each file with the day it is dated', () => {
    const [item] = planReceiptArchive([entry({ date: '2026-12-03' })], LABELS);
    // DOS date: (2026 - 1980) << 9 | 12 << 5 | 3
    expect(item.modified.date).toBe((46 << 9) | (12 << 5) | 3);
  });
});

describe('safeFileNamePart', () => {
  it('drops path and reserved characters and keeps one short line', () => {
    expect(safeFileNamePart('a/b\\c: "d" <e>|f?*\ng', 'x')).toBe('a b c d e f g');
    expect(safeFileNamePart('...hidden.', 'x')).toBe('hidden');
    expect(safeFileNamePart(' / ', 'Receipt')).toBe('Receipt');
    expect(Array.from(safeFileNamePart('🍜'.repeat(80), 'x'))).toHaveLength(60);
  });
});

describe('receiptExportFileName', () => {
  it('stamps the local day', () => {
    expect(receiptExportFileName(new Date(2026, 11, 3, 23, 59))).toBe(
      'money2time-receipts-2026-12-03.zip',
    );
  });
});

describe('writeReceiptZip', () => {
  beforeEach(() => {
    written.clear();
    stored.clear();
  });

  it('streams every receipt into a valid ZIP at its planned path', async () => {
    const photo = Uint8Array.from([0xff, 0xd8, 1, 2, 3, 0xff, 0xd9]);
    const pdf = Uint8Array.from(Buffer.from('%PDF-1.7 receipt'));
    stored.set('receipts/a.jpg', photo);
    stored.set('receipts/b.pdf', pdf);
    const plan = planReceiptArchive(
      [
        entry({ id: 'a', receiptUri: 'receipts/a.jpg' }),
        entry({ id: 'b', date: '2027-01-02', note: 'Hotel', receiptUri: 'receipts/b.pdf' }),
      ],
      LABELS,
    );
    const target = new File('cache', 'out.zip');
    const progress: number[] = [];

    const result = await writeReceiptZip(plan, target, (done) => progress.push(done));

    expect(result).toEqual({ count: 2, missing: 0 });
    expect(progress).toEqual([1, 2]);
    const files = readZip(concat(written.get(target.uri)!));
    expect([...files.keys()]).toEqual([
      '2026/12 December/2026-12-03 Lunch.jpg',
      '2027/01 January/2027-01-02 Hotel.pdf',
    ]);
    expect(files.get('2026/12 December/2026-12-03 Lunch.jpg')).toEqual(photo);
    expect(files.get('2027/01 January/2027-01-02 Hotel.pdf')).toEqual(pdf);
  });

  it('skips and counts receipts whose file is gone', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1]));
    const plan = planReceiptArchive(
      [
        entry({ id: 'a', receiptUri: 'receipts/a.jpg' }),
        entry({ id: 'b', note: 'Gone', receiptUri: 'receipts/gone.jpg' }),
      ],
      LABELS,
    );
    const target = new File('cache', 'out.zip');

    await expect(writeReceiptZip(plan, target)).resolves.toEqual({ count: 1, missing: 1 });
    expect([...readZip(concat(written.get(target.uri)!)).keys()]).toEqual([
      '2026/12 December/2026-12-03 Lunch.jpg',
    ]);
  });

  it('fails without leaving a file when no receipt is on the device', async () => {
    const plan = planReceiptArchive([entry({ receiptUri: 'receipts/gone.jpg' })], LABELS);
    const target = new File('cache', 'out.zip');

    await expect(writeReceiptZip(plan, target)).rejects.toBeInstanceOf(ReceiptExportError);
    expect(target.exists).toBe(false);
    expect(written.has(target.uri)).toBe(false);
  });
});
