/**
 * The pieces of a ZIP archive with STORED (uncompressed) entries, as pure
 * functions: bytes in, bytes out. The `.xlsx` writer joins them in memory; the
 * receipts export writes them to a file one entry at a time, so an archive of
 * hundreds of photos never has to fit in memory at once.
 *
 * STORED only: the payloads are XML that is small anyway, or photos and PDFs
 * that are already compressed. No ZIP64, so an archive holds fewer than 65,535
 * entries and 4 GB; `zipLimitsExceeded` says when that would be crossed.
 */

let crcTable: Uint32Array | null = null;

function getCrcTable(): Uint32Array {
  if (crcTable) return crcTable;
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  crcTable = table;
  return table;
}

export function crc32(bytes: Uint8Array): number {
  const table = getCrcTable();
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** UTF-8 encode without depending on a global `TextEncoder`. */
export function utf8Bytes(text: string): Uint8Array {
  const out: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    let code = text.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
      const next = text.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = (code - 0xd800) * 0x400 + (next - 0xdc00) + 0x10000;
        i += 1;
      }
    }
    if (code < 0x80) {
      out.push(code);
    } else if (code < 0x800) {
      out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      out.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }
  return Uint8Array.from(out);
}

/** An MS-DOS date and time, the only timestamp a plain ZIP header holds. */
export interface DosDateTime {
  time: number;
  date: number;
}

/** 1980-01-01 00:00, the earliest DOS date: same data, same bytes. */
export const DOS_EPOCH: DosDateTime = { time: 0, date: 33 };

/**
 * Wall-clock parts as a DOS timestamp (2-second resolution). Years outside
 * 1980–2107 clamp to the format's range.
 */
export function dosDateTime(
  year: number,
  month: number,
  day: number,
  hours = 0,
  minutes = 0,
  seconds = 0,
): DosDateTime {
  if (year < 1980) return DOS_EPOCH;
  const y = Math.min(year, 2107) - 1980;
  return {
    date: ((y << 9) | (month << 5) | day) & 0xffff,
    time: ((hours << 11) | (minutes << 5) | Math.floor(seconds / 2)) & 0xffff,
  };
}

/** What one entry's headers describe; `offset` is where its local header starts. */
export interface ZipEntryHeader {
  nameBytes: Uint8Array;
  crc: number;
  size: number;
  offset: number;
  modified: DosDateTime;
}

/** The local file header that goes right before an entry's bytes. */
export function zipLocalHeader(entry: ZipEntryHeader): Uint8Array {
  const { nameBytes } = entry;
  const local = new Uint8Array(30 + nameBytes.length);
  const view = new DataView(local.buffer);
  view.setUint32(0, 0x04034b50, true);
  view.setUint16(4, 20, true); // version needed
  view.setUint16(6, 0x0800, true); // UTF-8 filenames
  view.setUint16(8, 0, true); // stored
  view.setUint16(10, entry.modified.time, true);
  view.setUint16(12, entry.modified.date, true);
  view.setUint32(14, entry.crc, true);
  view.setUint32(18, entry.size, true);
  view.setUint32(22, entry.size, true);
  view.setUint16(26, nameBytes.length, true);
  view.setUint16(28, 0, true); // extra length
  local.set(nameBytes, 30);
  return local;
}

/** The entry's record in the central directory at the end of the archive. */
export function zipCentralHeader(entry: ZipEntryHeader): Uint8Array {
  const { nameBytes } = entry;
  const header = new Uint8Array(46 + nameBytes.length);
  const view = new DataView(header.buffer);
  view.setUint32(0, 0x02014b50, true);
  view.setUint16(4, 20, true); // version made by
  view.setUint16(6, 20, true); // version needed
  view.setUint16(8, 0x0800, true);
  view.setUint16(10, 0, true);
  view.setUint16(12, entry.modified.time, true);
  view.setUint16(14, entry.modified.date, true);
  view.setUint32(16, entry.crc, true);
  view.setUint32(20, entry.size, true);
  view.setUint32(24, entry.size, true);
  view.setUint16(28, nameBytes.length, true);
  view.setUint16(30, 0, true); // extra
  view.setUint16(32, 0, true); // comment
  view.setUint16(34, 0, true); // disk number
  view.setUint16(36, 0, true); // internal attrs
  view.setUint32(38, 0, true); // external attrs
  view.setUint32(42, entry.offset, true);
  header.set(nameBytes, 46);
  return header;
}

/** The end-of-central-directory record that closes the archive. */
export function zipEndRecord(
  entryCount: number,
  centralSize: number,
  centralOffset: number,
): Uint8Array {
  const end = new Uint8Array(22);
  const view = new DataView(end.buffer);
  view.setUint32(0, 0x06054b50, true);
  view.setUint16(4, 0, true);
  view.setUint16(6, 0, true);
  view.setUint16(8, entryCount, true);
  view.setUint16(10, entryCount, true);
  view.setUint32(12, centralSize, true);
  view.setUint32(16, centralOffset, true);
  view.setUint16(20, 0, true);
  return end;
}

/**
 * Whether an archive this big needs ZIP64, which these writers do not do.
 * `0xffff` entries and `0xffffffff` bytes are themselves out: readers take
 * those values as "see the ZIP64 record".
 */
export function zipLimitsExceeded(entryCount: number, byteLength: number): boolean {
  return entryCount >= 0xffff || byteLength >= 0xffffffff;
}

export interface ZipEntry {
  path: string;
  bytes: Uint8Array;
  modified?: DosDateTime;
}

/** A whole archive in memory, for small payloads such as an `.xlsx`. */
export function buildZip(entries: readonly ZipEntry[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const header: ZipEntryHeader = {
      nameBytes: utf8Bytes(entry.path),
      crc: crc32(entry.bytes),
      size: entry.bytes.length,
      offset,
      modified: entry.modified ?? DOS_EPOCH,
    };
    const local = zipLocalHeader(header);
    chunks.push(local, entry.bytes);
    central.push(zipCentralHeader(header));
    offset += local.length + entry.bytes.length;
  }

  const centralSize = central.reduce((sum, part) => sum + part.length, 0);
  const all = [...chunks, ...central, zipEndRecord(entries.length, centralSize, offset)];
  const total = all.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(total);
  let cursor = 0;
  for (const part of all) {
    result.set(part, cursor);
    cursor += part.length;
  }
  return result;
}
