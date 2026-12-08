import { File, Paths } from 'expo-file-system/next';

import { newId } from '~/utils/id';

import { MAX_PDF_BYTES, MAX_PDF_PAGES } from './attachmentRules';

/**
 * Opening a password-protected PDF on the phone, so the Assistant can read it:
 * the PDF is decrypted here and an open copy is attached. The password never
 * leaves the phone and is not kept.
 */

export type UnlockResult =
  | { status: 'unlocked'; uri: string; size: number }
  /** The password is missing or wrong. */
  | { status: 'wrong_password' }
  | { status: 'problem'; problem: 'too_large' | 'too_many_pages' | 'unreadable' };

type PdfLib = typeof import('@cantoo/pdf-lib');
let pdfLib: PdfLib | null = null;

/** Loaded the first time a locked PDF is picked, not at app start. */
function loadPdfLib(): PdfLib {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  pdfLib ??= require('@cantoo/pdf-lib') as PdfLib;
  return pdfLib;
}

/** pdf-lib says "Password incorrect", or "NEEDS PASSWORD" for an empty one. */
export function isPasswordError(error: unknown): boolean {
  return error instanceof Error && /password/i.test(error.message);
}

/**
 * Decrypts the PDF at `uri` with `password` (an empty one first: a PDF locked
 * only against changes opens with it) and saves an open copy in the cache.
 */
export async function unlockPdf(uri: string, password: string): Promise<UnlockResult> {
  const { PDFDocument } = loadPdfLib();
  let doc: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    const bytes = await new File(uri).bytes();
    doc = await PDFDocument.load(bytes, { password, updateMetadata: false });
  } catch (error) {
    return isPasswordError(error)
      ? { status: 'wrong_password' }
      : { status: 'problem', problem: 'unreadable' };
  }
  if (doc.getPageCount() > MAX_PDF_PAGES) return { status: 'problem', problem: 'too_many_pages' };
  try {
    // Plain objects, so the page check on the copy reads its pages.
    const open = await doc.save({ useObjectStreams: false });
    if (open.length > MAX_PDF_BYTES) return { status: 'problem', problem: 'too_large' };
    const file = new File(Paths.cache, `unlocked-${newId()}.pdf`);
    await file.write(open);
    return { status: 'unlocked', uri: file.uri, size: open.length };
  } catch {
    return { status: 'problem', problem: 'unreadable' };
  }
}
