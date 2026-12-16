// The PDF preview's native module: absent in tests, as in a build without it.
import type { PdfThumbnailNativeModule } from '~/modules/pdf-thumbnail';

export type { PdfThumbnailNativeModule };

export const getPdfThumbnailModule = jest.fn((): PdfThumbnailNativeModule | null => null);
