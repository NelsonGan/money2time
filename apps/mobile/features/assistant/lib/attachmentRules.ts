/**
 * Photos and PDFs attached to a question, as ChatGPT and Claude take them: a
 * receipt, a bank statement, a screenshot of a bill. A picked photo is shrunk
 * to the size the model reads at; a PDF goes as it is, within limits, and one
 * that needs a password is refused before it is sent (the model cannot open
 * it). Once asked, a chat's files live in its own folder next to the kept
 * chats, so deleting the chat deletes them; they are never synced or backed up.
 */

type AttachmentKind = 'image' | 'pdf';

export interface ChatAttachment {
  id: string;
  kind: AttachmentKind;
  /** The file's name as picked ("statement-nov.pdf"), or the last part of its path. */
  name: string;
  mime: 'image/jpeg' | 'application/pdf';
  /** The temporary copy, until asked. */
  uri: string;
  /**
   * Once asked: where it is kept, under the app's documents (its absolute
   * path changes when iOS moves the app's container in an update).
   */
  path?: string;
  /** Bytes on disk. */
  size: number;
  width?: number;
  height?: number;
}

/** Files one question can carry. */
export const MAX_ATTACHMENTS = 3;
/** The biggest PDF taken (photos are shrunk, so they never come near it). */
export const MAX_PDF_MB = 5;
export const MAX_PDF_BYTES = MAX_PDF_MB * 1024 * 1024;
/** The most one question's files may add up to (and so any request's: see loop.ts). */
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
/** The most pages a PDF may have: each page costs the model as much as a photo and its text. */
export const MAX_PDF_PAGES = 20;
/**
 * Photos are scaled to this long edge, the most Claude reads an image at
 * without scaling it down itself (and billing for pixels it threw away).
 */
export const IMAGE_MAX_EDGE = 1568;
export const IMAGE_COMPRESS = 0.8;

export type AttachmentProblem =
  /** A PDF that needs a password to open. */
  | 'locked'
  | 'too_large'
  | 'too_many_pages'
  /** Not a PDF or an image it could read. */
  | 'unreadable';

// ── PDFs, read as bytes (pure, tested) ───────────────────────────────────────

function indexOf(bytes: Uint8Array, pattern: number[], from = 0): number {
  const first = pattern[0];
  outer: for (let i = bytes.indexOf(first, from); i !== -1; i = bytes.indexOf(first, i + 1)) {
    if (i + pattern.length > bytes.length) return -1;
    for (let j = 1; j < pattern.length; j++) {
      if (bytes[i + j] !== pattern[j]) continue outer;
    }
    return i;
  }
  return -1;
}

const ascii = (text: string) => [...text].map((char) => char.charCodeAt(0));
const PDF_HEADER = ascii('%PDF-');
const ENCRYPT = ascii('/Encrypt');
const TYPE = ascii('/Type');
const PAGE = ascii('/Page');
const SPACE = new Set([0x20, 0x0a, 0x0d, 0x09, 0x0c, 0x00]);
const LETTER = /[A-Za-z0-9]/;

/** Whether the bytes are a PDF: its header sits in the first 1 KB. */
function isPdf(bytes: Uint8Array): boolean {
  const at = indexOf(bytes.subarray(0, 1024), PDF_HEADER);
  return at !== -1;
}

/**
 * Whether the PDF is encrypted: its trailer (or cross-reference stream) names
 * an `/Encrypt` dictionary. That covers a PDF that needs a password to open
 * and one locked only against changes; the model refuses both.
 */
export function isEncryptedPdf(bytes: Uint8Array): boolean {
  return indexOf(bytes, ENCRYPT) !== -1;
}

/**
 * Pages the PDF lists as `/Type /Page` objects. A PDF that keeps its objects
 * compressed shows none: 0, and the size limit alone applies.
 */
export function countPdfPages(bytes: Uint8Array): number {
  let pages = 0;
  for (let at = indexOf(bytes, TYPE); at !== -1; at = indexOf(bytes, TYPE, at + TYPE.length)) {
    let i = at + TYPE.length;
    while (i < bytes.length && SPACE.has(bytes[i])) i++;
    if (indexOf(bytes.subarray(i, i + PAGE.length), PAGE) !== 0) continue;
    const next = bytes[i + PAGE.length];
    // `/Pages` (the page tree) is not a page.
    if (next !== undefined && LETTER.test(String.fromCharCode(next))) continue;
    pages++;
  }
  return pages;
}

/** What is wrong with a PDF for the model, or null when it can go. */
export function pdfProblem(bytes: Uint8Array): AttachmentProblem | null {
  if (!isPdf(bytes)) return 'unreadable';
  if (bytes.length > MAX_PDF_BYTES) return 'too_large';
  if (isEncryptedPdf(bytes)) return 'locked';
  if (countPdfPages(bytes) > MAX_PDF_PAGES) return 'too_many_pages';
  return null;
}

/** "1.2 MB", "340 KB". */
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
