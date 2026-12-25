import { Directory, File, type FileHandle, FileMode, Paths } from 'expo-file-system/next';
import * as Sharing from 'expo-sharing';

import { I18n } from '~/lib/i18n';
import { withReportedOverlay } from '~/services/overlayPresence';
import { receiptFileForUpload } from '~/services/userAssets';
import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal, timeFromDateLocal } from '~/utils/formatters';
import { allReceipts } from '~/utils/receiptList';
import { compareText } from '~/utils/transactionSorting';
import {
  crc32,
  type DosDateTime,
  dosDateTime,
  utf8Bytes,
  zipCentralHeader,
  zipEndRecord,
  type ZipEntryHeader,
  zipLimitsExceeded,
  zipLocalHeader,
} from '~/utils/zip';

/**
 * Every receipt on the Receipts page in one ZIP file, a folder per year and a
 * folder per month inside it:
 *
 *   2026/
 *     11 November/2026-11-28 Team lunch.jpg
 *     12 December/2026-12-03 Grab to client office.pdf
 *     12 December/2026-12-03 Grab to client office (2).pdf
 *
 * The month is the calendar month of the day the entry is dated where the user
 * is (not the financial month), which is what an accountant or a tax filing
 * asks for.
 */

export interface ReceiptArchiveEntry {
  /** Path inside the archive. */
  path: string;
  /** Stored receipt reference, e.g. `receipts/9f3c.jpg`. */
  ref: string;
  /** When the entry is dated, as the file's modified time. */
  modified: DosDateTime;
}

/** Characters no file system (or Windows' unzip) accepts in a name. */
const UNSAFE_NAME_CHARS = /[\\/:*?"<>|\u0000-\u001f\u007f]/g;
const MAX_TITLE_CHARS = 60;
// Most file systems (Android's storage, Linux, many NAS drives) take 255 UTF-8
// bytes per name. The date, a `(n)`, a ` (copy)` and the extension take up to
// about 30, so the title keeps to 200: 60 emoji alone would be 240.
const MAX_TITLE_BYTES = 200;

/** A note or category as a file-name part: no path or reserved characters, one line, short. */
export function safeFileNamePart(text: string, fallback: string): string {
  // A leading dot hides the file, and Windows drops trailing dots and spaces:
  // trim the front before the cut and the end after it. The cut counts code
  // points, so an emoji is never cut in half.
  // Composed (NFC), as macOS and iOS compare names: "Café" typed and "Café"
  // pasted decomposed are one name there, so they must be one name here.
  const cleaned = text
    .normalize('NFC')
    .replace(UNSAFE_NAME_CHARS, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+/, '');
  const kept: string[] = [];
  let bytes = 0;
  for (const char of Array.from(cleaned).slice(0, MAX_TITLE_CHARS)) {
    bytes += utf8Bytes(char).length;
    if (bytes > MAX_TITLE_BYTES) break;
    kept.push(char);
  }
  // A cut inside a joined emoji (a family) would leave its joiner hanging,
  // invisible, at the end of the name: drop it with the dots.
  const short = kept.join('').replace(/[.\s\u200d]+$/, '');
  return short || fallback;
}

function extensionOf(ref: string): string {
  const name = ref.slice(ref.lastIndexOf('/') + 1);
  const dot = name.lastIndexOf('.');
  return (dot > 0 ? name.slice(dot + 1).toLowerCase() : '') || 'jpg';
}

function modifiedTime(dateIso: string): DosDateTime {
  const local = new Date(timeFromDateLocal(dateIso));
  return dosDateTime(
    local.getFullYear(),
    local.getMonth() + 1,
    local.getDate(),
    local.getHours(),
    local.getMinutes(),
    local.getSeconds(),
  );
}

/**
 * Where each receipt goes in the archive. Pure: no file system.
 *
 * Oldest first. An entry with several receipts numbers them `(1)`, `(2)`…;
 * two entries with the same day and title get `(2)`, `(3)`… so no file
 * overwrites another, compared without case as macOS and Windows do.
 */
export function planReceiptArchive(
  transactions: readonly TransactionWithRelations[],
  labels: { monthNames: readonly string[]; fallbackTitle: string },
): ReceiptArchiveEntry[] {
  const sorted = [...transactions].sort((a, b) => {
    const byTime = timeFromDateLocal(a.date) - timeFromDateLocal(b.date);
    return byTime !== 0 ? byTime : compareText(a.createdAt, b.createdAt);
  });
  const taken = new Set<string>();
  const entries: ReceiptArchiveEntry[] = [];

  for (const transaction of sorted) {
    const receipts = allReceipts(transaction.receiptUri, transaction.extraReceiptUris);
    if (receipts.length === 0) continue;
    const dayKey = dayKeyFromIsoLocal(transaction.date);
    const year = dayKey.slice(0, 4);
    const month = dayKey.slice(5, 7);
    const monthName = labels.monthNames[Number(month) - 1] ?? '';
    const folder = `${year}/${safeFileNamePart(`${month} ${monthName}`, month)}`;
    // A note with nothing usable in a name (`???`) falls back to the category.
    const title = safeFileNamePart(
      transaction.note ?? '',
      safeFileNamePart(transaction.categoryName ?? '', labels.fallbackTitle),
    );
    const modified = modifiedTime(transaction.date);

    receipts.forEach((ref, index) => {
      const base = receipts.length > 1 ? `${dayKey} ${title} (${index + 1})` : `${dayKey} ${title}`;
      const extension = extensionOf(ref);
      let path = `${folder}/${base}.${extension}`;
      for (let copy = 2; taken.has(path.toLowerCase()); copy += 1) {
        path = `${folder}/${base} (${copy}).${extension}`;
      }
      taken.add(path.toLowerCase());
      entries.push({ path, ref, modified });
    });
  }
  return entries;
}

/** The twelve month names in the app's language, for the month folders. */
export function monthNamesFor(locale: string): string[] {
  let format: (date: Date) => string;
  try {
    const formatter = new Intl.DateTimeFormat(locale, { month: 'long' });
    format = (date) => formatter.format(date);
  } catch {
    format = (date) => date.toLocaleDateString('en', { month: 'long' });
  }
  return Array.from({ length: 12 }, (_, index) => format(new Date(2000, index, 1)));
}

const EXPORT_FOLDER = 'receipt-exports';

export function receiptExportFileName(now: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return `money2time-receipts-${stamp}.zip`;
}

export interface ReceiptZipResult {
  /** Receipts in the archive. */
  count: number;
  /** Receipts whose file is no longer on this device, left out. */
  missing: number;
}

/** Thrown when there is nothing to put in the archive, or too much for it. */
export class ReceiptExportError extends Error {
  constructor(
    readonly reason: 'empty' | 'too_large',
    message: string,
  ) {
    super(message);
    this.name = 'ReceiptExportError';
  }
}

/**
 * Writes the archive to `target`, one receipt at a time: each file is read,
 * written and let go before the next, so memory holds one receipt, not all of
 * them. Receipts whose file is gone are skipped and counted.
 */
export async function writeReceiptZip(
  entries: readonly ReceiptArchiveEntry[],
  target: File,
  onProgress?: (done: number, total: number) => void,
): Promise<ReceiptZipResult> {
  const central: Uint8Array[] = [];
  let centralSize = 0;
  let offset = 0;
  let missing = 0;
  let handle: FileHandle | null = null;
  try {
    if (target.exists) target.delete();
    target.create();
    handle = target.open(FileMode.WriteOnly);
    for (const [index, entry] of entries.entries()) {
      const source = receiptFileForUpload(entry.ref);
      const bytes = source ? await source.read().catch(() => null) : null;
      if (!bytes) {
        missing += 1;
      } else {
        const header: ZipEntryHeader = {
          nameBytes: utf8Bytes(entry.path),
          crc: crc32(bytes),
          size: bytes.length,
          offset,
          modified: entry.modified,
        };
        const local = zipLocalHeader(header);
        const centralHeader = zipCentralHeader(header);
        // The whole archive as it would end with this entry: what is written,
        // this entry, and the directory and end record still to come.
        const archiveSize =
          offset + local.length + bytes.length + centralSize + centralHeader.length + 22;
        if (zipLimitsExceeded(central.length + 1, archiveSize)) {
          throw new ReceiptExportError('too_large', I18n.t('receipts.export_too_large'));
        }
        await handle.writeBytes(local);
        await handle.writeBytes(bytes);
        central.push(centralHeader);
        centralSize += centralHeader.length;
        offset += local.length + bytes.length;
      }
      onProgress?.(index + 1, entries.length);
    }
    if (central.length === 0) {
      throw new ReceiptExportError('empty', I18n.t('receipts.export_empty'));
    }

    const tail = new Uint8Array(centralSize + 22);
    let cursor = 0;
    for (const part of central) {
      tail.set(part, cursor);
      cursor += part.length;
    }
    tail.set(zipEndRecord(central.length, centralSize, offset), cursor);
    await handle.writeBytes(tail);
    // Cleared first, so a close that throws is not tried again below.
    const done = handle;
    handle = null;
    done.close();
  } catch (error) {
    // Best effort, so the error the user sees is the one that stopped the export.
    try {
      handle?.close();
    } catch {}
    try {
      if (target.exists) target.delete();
    } catch {}
    throw error;
  }
  return { count: central.length, missing };
}

export interface ReceiptExportResult extends ReceiptZipResult {
  /** False where sharing is unavailable (the archive is then deleted). */
  shared: boolean;
  /**
   * True when this call found an export already running (a double tap, or the
   * page opened again while one was still building) and waited for that one
   * instead. Its starter reports the outcome; a joined call reports nothing.
   */
  joined: boolean;
}

// One export at a time: each starts by emptying the shared export folder, so a
// second one would delete the first one's file while it is written or shared.
let running: Promise<ReceiptExportResult> | null = null;

/**
 * Builds the archive of these entries' receipts and opens the share sheet
 * (Save to Files, AirDrop, mail…). While an export runs, a call waits for it
 * and resolves `joined`, never with its error.
 */
export function exportReceiptsZip(
  transactions: readonly TransactionWithRelations[],
  onProgress?: (done: number, total: number) => void,
): Promise<ReceiptExportResult> {
  if (running) {
    const joined = { count: 0, missing: 0, shared: false, joined: true };
    return running.then(
      (result) => ({ ...result, joined: true }),
      () => joined,
    );
  }
  const current = buildAndShare(transactions, onProgress).finally(() => {
    running = null;
  });
  running = current;
  return current;
}

async function buildAndShare(
  transactions: readonly TransactionWithRelations[],
  onProgress?: (done: number, total: number) => void,
): Promise<ReceiptExportResult> {
  const entries = planReceiptArchive(transactions, {
    monthNames: monthNamesFor(I18n.locale ?? 'en'),
    fallbackTitle: I18n.t('transactions.editor.receipt.label'),
  });
  // A folder of its own, emptied each time, so an earlier archive (which can
  // run to hundreds of MB) does not linger in the cache.
  const folder = new Directory(Paths.cache, EXPORT_FOLDER);
  if (folder.exists) folder.delete();
  folder.create({ intermediates: true });
  const file = new File(folder, receiptExportFileName(new Date()));
  const result = await writeReceiptZip(entries, file, onProgress);

  if (await Sharing.isAvailableAsync()) {
    await withReportedOverlay(() =>
      Sharing.shareAsync(file.uri, {
        mimeType: 'application/zip',
        dialogTitle: I18n.t('receipts.title'),
        UTI: 'public.zip-archive',
      }),
    );
    return { ...result, shared: true, joined: false };
  }
  file.delete();
  return { ...result, shared: false, joined: false };
}
