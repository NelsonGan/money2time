import { requireOptionalNativeModule } from 'expo';

/** Native side of the PDF preview; null on web, in tests and in older builds. */
export type PdfThumbnailNativeModule = {
  /**
   * Draws a PDF's first page (as a viewer shows it: its crop box, turned by
   * its rotation) to a PNG in the cache and resolves its file URI. `maxSize`
   * is the page's longer side in pixels, or with `cover` its shorter side
   * (for a square or portrait tile that the page fills). Drawn once per file,
   * size and fit. Rejects when the file is missing, locked or not a PDF.
   */
  firstPage(fileUri: string, maxSize: number, cover: boolean): Promise<string>;
  /** Deletes every drawing of this PDF (when its receipt is deleted). */
  forget(fileUri: string): Promise<void>;
};

export function getPdfThumbnailModule(): PdfThumbnailNativeModule | null {
  return requireOptionalNativeModule<PdfThumbnailNativeModule>('PdfThumbnail');
}
