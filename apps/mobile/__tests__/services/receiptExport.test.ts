import type { TransactionWithRelations } from '~/types';

// An in-memory stand-in for the file system: files are chunk lists by uri.
const written = new Map<string, Uint8Array[]>();
const folders = new Set<string>();
// Every handle opened, to check each one is closed on every path.
const handles: { uri: string; closed: boolean }[] = [];
// Fault injection: fail opening, the nth write (1-based), or every close.
const faults = { failOpen: false, failWriteAt: 0, failClose: false, writes: 0 };

jest.mock('expo-file-system/next', () => {
  class Directory {
    readonly uri: string;
    constructor(...parts: unknown[]) {
      this.uri = parts.map(String).join('/');
    }
    get exists() {
      return folders.has(this.uri);
    }
    create() {
      folders.add(this.uri);
    }
    delete() {
      folders.delete(this.uri);
      for (const uri of [...written.keys()]) {
        if (uri.startsWith(`${this.uri}/`)) written.delete(uri);
      }
    }
    toString() {
      return this.uri;
    }
  }
  class File {
    readonly uri: string;
    constructor(...parts: unknown[]) {
      this.uri = parts.map(String).join('/');
    }
    get exists() {
      return written.has(this.uri);
    }
    create() {
      written.set(this.uri, []);
    }
    delete() {
      written.delete(this.uri);
    }
    open() {
      if (faults.failOpen) throw new Error('open failed');
      const chunks = written.get(this.uri)!;
      const record = { uri: this.uri, closed: false };
      handles.push(record);
      return {
        writeBytes: async (bytes: Uint8Array) => {
          if (record.closed) throw new Error('write after close');
          faults.writes += 1;
          if (faults.writes === faults.failWriteAt) throw new Error('disk full');
          chunks.push(Uint8Array.from(bytes));
        },
        close: () => {
          record.closed = true;
          if (faults.failClose) throw new Error('close failed');
        },
      };
    }
  }
  return { File, Directory, Paths: { cache: 'cache' }, FileMode: { WriteOnly: 'w' } };
});

const sharing = {
  available: true,
  shareAsync: jest.fn(async (_uri: string, _options: unknown) => {}),
};
jest.mock('expo-sharing', () => ({
  isAvailableAsync: async () => sharing.available,
  shareAsync: (uri: string, options: unknown) => sharing.shareAsync(uri, options),
}));

// Receipts on "disk": ref → bytes. A ref missing here is a deleted file; one
// in `unreadable` exists but fails to read.
const stored = new Map<string, Uint8Array>();
const unreadable = new Set<string>();
jest.mock('~/services/userAssets', () => ({
  receiptFileForUpload: (ref: string) => {
    if (unreadable.has(ref)) {
      return { mime: 'image/jpeg', size: 1, read: () => Promise.reject(new Error('io')) };
    }
    const bytes = stored.get(ref);
    return bytes ? { mime: 'image/jpeg', size: bytes.length, read: async () => bytes } : null;
  },
}));

import { File } from 'expo-file-system/next';

import {
  exportReceiptsZip,
  monthNamesFor,
  planReceiptArchive,
  ReceiptExportError,
  receiptExportFileName,
  safeFileNamePart,
  writeReceiptZip,
} from '~/services/receiptExportService';
import * as zip from '~/utils/zip';
import { crc32, dosDateTime, zipLimitsExceeded } from '~/utils/zip';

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

interface ZipFile {
  data: Uint8Array;
  /** DOS date from the central directory. */
  date: number;
}

/**
 * Reads a STORED ZIP back through its end record and central directory,
 * checking every header agrees: signatures, UTF-8 flag, CRC, offsets and the
 * directory's size.
 */
function readZip(bytes: Uint8Array): Map<string, ZipFile> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const endAt = bytes.length - 22;
  expect(view.getUint32(endAt, true)).toBe(0x06054b50);
  const count = view.getUint16(endAt + 10, true);
  const centralSize = view.getUint32(endAt + 12, true);
  const centralAt = view.getUint32(endAt + 16, true);
  expect(centralAt + centralSize).toBe(endAt);
  let at = centralAt;
  const files = new Map<string, ZipFile>();
  for (let i = 0; i < count; i += 1) {
    expect(view.getUint32(at, true)).toBe(0x02014b50);
    expect(view.getUint16(at + 8, true)).toBe(0x0800);
    const date = view.getUint16(at + 14, true);
    const crc = view.getUint32(at + 16, true);
    const size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const localAt = view.getUint32(at + 42, true);
    const name = Buffer.from(bytes.slice(at + 46, at + 46 + nameLength)).toString('utf8');
    expect(view.getUint32(localAt, true)).toBe(0x04034b50);
    expect(view.getUint16(localAt + 6, true)).toBe(0x0800);
    expect(view.getUint16(localAt + 12, true)).toBe(date);
    const dataAt = localAt + 30 + view.getUint16(localAt + 26, true);
    const data = bytes.slice(dataAt, dataAt + size);
    expect(crc32(data)).toBe(crc);
    files.set(name, { data, date });
    at += 46 + nameLength;
  }
  expect(at).toBe(endAt);
  return files;
}

function archiveAt(uri: string): Map<string, ZipFile> {
  return readZip(Uint8Array.from(Buffer.concat(written.get(uri)!)));
}

beforeEach(() => {
  written.clear();
  folders.clear();
  handles.length = 0;
  stored.clear();
  unreadable.clear();
  Object.assign(faults, { failOpen: false, failWriteAt: 0, failClose: false, writes: 0 });
  jest.restoreAllMocks();
  sharing.available = true;
  sharing.shareAsync.mockClear();
});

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

  it('keeps a composed and a decomposed note apart, as one name on a Mac', () => {
    // "Café" typed (é) and pasted decomposed (e + U+0301): macOS and iOS
    // take them for one file name, so unzipping there would overwrite one.
    const paths = planReceiptArchive(
      [
        entry({ id: 'a', note: 'Café', receiptUri: 'receipts/1.jpg' }),
        entry({
          id: 'b',
          note: 'Café',
          receiptUri: 'receipts/2.jpg',
          createdAt: '2026-12-03T05:00:00.000Z',
        }),
      ],
      LABELS,
    ).map((item) => item.path);

    expect(paths).toEqual([
      '2026/12 December/2026-12-03 Café.jpg',
      '2026/12 December/2026-12-03 Café (2).jpg',
    ]);
  });

  it('names a receipt by its category, or a fallback, when the note has nothing usable', () => {
    const paths = planReceiptArchive(
      [
        entry({ id: 'a', note: '  ', categoryName: 'Groceries', receiptUri: 'receipts/1.jpg' }),
        entry({ id: 'b', note: '???', categoryName: 'Transport', receiptUri: 'receipts/2.jpg' }),
        entry({ id: 'c', note: null, categoryName: null, receiptUri: 'receipts/3.heic' }),
      ],
      LABELS,
    ).map((item) => item.path);

    expect(paths).toEqual([
      '2026/12 December/2026-12-03 Groceries.jpg',
      '2026/12 December/2026-12-03 Transport.jpg',
      '2026/12 December/2026-12-03 Receipt.heic',
    ]);
  });

  it('gives a receipt with no usable extension `.jpg`', () => {
    const paths = planReceiptArchive(
      [
        entry({ id: 'a', receiptUri: 'receipts/abc.' }),
        entry({ id: 'b', note: 'Taxi', receiptUri: 'receipts/abc' }),
      ],
      LABELS,
    ).map((item) => item.path);

    expect(paths).toEqual([
      '2026/12 December/2026-12-03 Lunch.jpg',
      '2026/12 December/2026-12-03 Taxi.jpg',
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
    expect(Array.from(safeFileNamePart('🍜'.repeat(80), 'x'))).toHaveLength(50);
  });

  it('keeps a whole file name within 255 UTF-8 bytes, emoji included', () => {
    // 60 emoji are 240 bytes: with the date, a receipt number and `.jpg` the
    // name would pass the 255 bytes Android, Linux and most NAS drives allow.
    const paths = planReceiptArchive(
      [
        entry({
          note: '😀'.repeat(80),
          receiptUri: 'receipts/1.jpg',
          extraReceiptUris: ['receipts/2.jpg'],
        }),
      ],
      LABELS,
    ).map((item) => item.path);
    for (const path of paths) {
      expect(Buffer.byteLength(path.split('/').pop()!, 'utf8')).toBeLessThanOrEqual(255);
    }
    expect(safeFileNamePart('ก'.repeat(80), 'x')).toBe('ก'.repeat(60));
  });

  it('never leaves a joiner hanging at the end of a cut name', () => {
    // The 200-byte cut lands inside the 11th family, after its second joiner.
    const family = '\u{1f468}\u200d\u{1f469}\u200d\u{1f467}';
    const name = safeFileNamePart(`Trip ${family.repeat(12)}`, 'x');
    expect(name).toBe(`Trip ${family.repeat(10)}\u{1f468}\u200d\u{1f469}`);
    // A whole emoji with its skin tone or style at the end is kept as it is.
    expect(safeFileNamePart('Great \u{1f44d}\u{1f3fd}', 'x')).toBe('Great \u{1f44d}\u{1f3fd}');
    expect(safeFileNamePart('Love \u2764\ufe0f', 'x')).toBe('Love \u2764\ufe0f');
  });

  it('never ends in a dot or space where the 60-character cut lands', () => {
    // The 60th character is the dot after "Dr".
    const note = `${'a'.repeat(57)}Dr. Tan's clinic`;
    expect(safeFileNamePart(note, 'x')).toBe(`${'a'.repeat(57)}Dr`);
    expect(safeFileNamePart(`${'b'.repeat(59)} rest`, 'x')).toBe('b'.repeat(59));
  });

  it('does not spend the length on leading dots and spaces', () => {
    expect(safeFileNamePart(` ..${'c'.repeat(60)}`, 'x')).toBe('c'.repeat(60));
  });
});

describe('zipLimitsExceeded', () => {
  it('stops short of the values that mean "see the ZIP64 record"', () => {
    expect(zipLimitsExceeded(0xfffe, 0xfffffffe)).toBe(false);
    expect(zipLimitsExceeded(0xffff, 100)).toBe(true);
    expect(zipLimitsExceeded(1, 0xffffffff)).toBe(true);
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
  it('streams every receipt into a valid ZIP at its planned path, then closes the file', async () => {
    const photo = Uint8Array.from([0xff, 0xd8, 1, 2, 3, 0xff, 0xd9]);
    const pdf = Uint8Array.from(Buffer.from('%PDF-1.7 receipt'));
    stored.set('receipts/a.jpg', photo);
    stored.set('receipts/b.pdf', pdf);
    const plan = planReceiptArchive(
      [
        entry({ id: 'a', note: 'Café 🍜', receiptUri: 'receipts/a.jpg' }),
        entry({ id: 'b', date: '2027-01-02', note: 'Hotel', receiptUri: 'receipts/b.pdf' }),
      ],
      LABELS,
    );
    const target = new File('cache', 'out.zip');
    const progress: number[] = [];

    const result = await writeReceiptZip(plan, target, (done) => progress.push(done));

    expect(result).toEqual({ count: 2, missing: 0 });
    expect(progress).toEqual([1, 2]);
    const files = archiveAt(target.uri);
    expect([...files.keys()]).toEqual([
      '2026/12 December/2026-12-03 Café 🍜.jpg',
      '2027/01 January/2027-01-02 Hotel.pdf',
    ]);
    expect(files.get('2026/12 December/2026-12-03 Café 🍜.jpg')).toEqual({
      data: photo,
      date: dosDateTime(2026, 12, 3).date,
    });
    expect(files.get('2027/01 January/2027-01-02 Hotel.pdf')?.data).toEqual(pdf);
    expect(handles).toEqual([{ uri: target.uri, closed: true }]);
  });

  it('skips and counts receipts whose file is gone or cannot be read', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1]));
    unreadable.add('receipts/broken.jpg');
    const plan = planReceiptArchive(
      [
        entry({ id: 'a', receiptUri: 'receipts/a.jpg' }),
        entry({ id: 'b', note: 'Gone', receiptUri: 'receipts/gone.jpg' }),
        entry({ id: 'c', note: 'Broken', receiptUri: 'receipts/broken.jpg' }),
      ],
      LABELS,
    );
    const target = new File('cache', 'out.zip');

    await expect(writeReceiptZip(plan, target)).resolves.toEqual({ count: 1, missing: 2 });
    expect([...archiveAt(target.uri).keys()]).toEqual(['2026/12 December/2026-12-03 Lunch.jpg']);
  });

  it('fails without leaving a file when no receipt is on the device', async () => {
    const plan = planReceiptArchive([entry({ receiptUri: 'receipts/gone.jpg' })], LABELS);
    const target = new File('cache', 'out.zip');

    await expect(writeReceiptZip(plan, target)).rejects.toBeInstanceOf(ReceiptExportError);
    expect(target.exists).toBe(false);
    expect(handles.every((handle) => handle.closed)).toBe(true);
  });

  it('closes and removes the file when a write fails, and reports that failure', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1, 2, 3]));
    const plan = planReceiptArchive([entry()], LABELS);
    const target = new File('cache', 'out.zip');
    // The receipt's bytes, after its header.
    faults.failWriteAt = 2;

    await expect(writeReceiptZip(plan, target)).rejects.toThrow('disk full');
    expect(target.exists).toBe(false);
    expect(handles).toEqual([{ uri: target.uri, closed: true }]);
  });

  it('removes the file it created when opening it fails', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1, 2, 3]));
    const target = new File('cache', 'out.zip');
    faults.failOpen = true;

    await expect(writeReceiptZip(planReceiptArchive([entry()], LABELS), target)).rejects.toThrow(
      'open failed',
    );
    expect(target.exists).toBe(false);
  });

  it('checks the limits against the whole archive, directory and end record included', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1, 2, 3]));
    stored.set('receipts/b.jpg', Uint8Array.from([4, 5]));
    const limits = jest.spyOn(zip, 'zipLimitsExceeded');
    const target = new File('cache', 'out.zip');
    const plan = planReceiptArchive(
      [entry({ id: 'a' }), entry({ id: 'b', note: 'Taxi', receiptUri: 'receipts/b.jpg' })],
      LABELS,
    );

    await writeReceiptZip(plan, target);

    const fileSize = Buffer.concat(written.get(target.uri)!).length;
    // The last check saw the finished archive's exact size.
    expect(limits.mock.calls.at(-1)).toEqual([2, fileSize]);
  });

  it('stops with too_large and removes the file when the archive would need ZIP64', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1, 2, 3]));
    jest.spyOn(zip, 'zipLimitsExceeded').mockReturnValue(true);
    const target = new File('cache', 'out.zip');

    await expect(
      writeReceiptZip(planReceiptArchive([entry()], LABELS), target),
    ).rejects.toMatchObject({ reason: 'too_large' });
    expect(target.exists).toBe(false);
    expect(handles).toEqual([{ uri: target.uri, closed: true }]);
  });

  it('still reports the write failure when closing the file fails too', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1, 2, 3]));
    const plan = planReceiptArchive([entry()], LABELS);
    const target = new File('cache', 'out.zip');
    faults.failWriteAt = 1;
    faults.failClose = true;

    await expect(writeReceiptZip(plan, target)).rejects.toThrow('disk full');
    expect(target.exists).toBe(false);
  });
});

describe('exportReceiptsZip', () => {
  it('shares the ZIP from an emptied export folder', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1, 2, 3]));
    // Left over from an earlier export.
    folders.add('cache/receipt-exports');
    written.set('cache/receipt-exports/money2time-receipts-2026-01-01.zip', [Uint8Array.of(9)]);

    const result = await exportReceiptsZip([entry()]);

    expect(result).toEqual({ count: 1, missing: 0, shared: true, joined: false });
    expect([...written.keys()]).toHaveLength(1);
    const [uri] = [...written.keys()];
    expect(uri).toMatch(/^cache\/receipt-exports\/money2time-receipts-\d{4}-\d{2}-\d{2}\.zip$/);
    expect(sharing.shareAsync).toHaveBeenCalledWith(
      uri,
      expect.objectContaining({ mimeType: 'application/zip', UTI: 'public.zip-archive' }),
    );
    expect([...archiveAt(uri).keys()]).toEqual(['2026/12 December/2026-12-03 Lunch.jpg']);
  });

  it('deletes the ZIP when sharing is unavailable', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1, 2, 3]));
    sharing.available = false;

    await expect(exportReceiptsZip([entry()])).resolves.toEqual({
      count: 1,
      missing: 0,
      shared: false,
      joined: false,
    });
    expect(written.size).toBe(0);
    expect(sharing.shareAsync).not.toHaveBeenCalled();
  });

  it('lets a second call join a running export instead of starting another', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1, 2, 3]));
    let closeSheet = () => {};
    sharing.shareAsync.mockImplementationOnce(
      () => new Promise<void>((resolve) => (closeSheet = resolve)),
    );

    const first = exportReceiptsZip([entry()]);
    // A double tap, or the page reopened while the first one is shared.
    const second = exportReceiptsZip([entry()]);
    await new Promise((resolve) => setImmediate(resolve));
    closeSheet();

    await expect(first).resolves.toMatchObject({ count: 1, shared: true, joined: false });
    await expect(second).resolves.toMatchObject({ count: 1, shared: true, joined: true });
    expect(sharing.shareAsync).toHaveBeenCalledTimes(1);
    const [uri] = [...written.keys()];
    expect([...archiveAt(uri).keys()]).toEqual(['2026/12 December/2026-12-03 Lunch.jpg']);
  });

  it('resolves a joined call quietly when the export it joined fails', async () => {
    const first = exportReceiptsZip([entry({ receiptUri: 'receipts/gone.jpg' })]);
    const second = exportReceiptsZip([entry()]);

    await expect(first).rejects.toBeInstanceOf(ReceiptExportError);
    await expect(second).resolves.toEqual({ count: 0, missing: 0, shared: false, joined: true });
  });

  it('starts a new export once the last one is done', async () => {
    stored.set('receipts/a.jpg', Uint8Array.from([1, 2, 3]));
    await exportReceiptsZip([entry()]);

    await expect(exportReceiptsZip([entry()])).resolves.toMatchObject({ joined: false });
    expect(sharing.shareAsync).toHaveBeenCalledTimes(2);
  });
});
