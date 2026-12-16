import { requireOptionalNativeModule } from 'expo';

/** Native side of the PDF preview; null on web, in tests and in older builds. */
export type PdfThumbnailNativeModule = {
  /**
   * Draws a PDF's first page, at most `maxSize` pixels on its longer side, to
   * a PNG in the cache, and resolves its file URI (drawn once per file and
   * size). Rejects when the file is missing, locked or not a PDF.
   */
  firstPage(fileUri: string, maxSize: number): Promise<string>;
};

export function getPdfThumbnailModule(): PdfThumbnailNativeModule | null {
  return requireOptionalNativeModule<PdfThumbnailNativeModule>('PdfThumbnail');
}
