import { useEffect, useState } from 'react';
import { PixelRatio } from 'react-native';

import { getPdfThumbnailModule } from '~/modules/pdf-thumbnail';

// One drawing per file and size for the session; a failed one is not retried.
const previews = new Map<string, Promise<string | null>>();

function previewFor(fileUri: string, maxSize: number): Promise<string | null> {
  const key = `${maxSize}|${fileUri}`;
  let preview = previews.get(key);
  if (!preview) {
    const native = getPdfThumbnailModule();
    preview = native ? native.firstPage(fileUri, maxSize).catch(() => null) : Promise.resolve(null);
    previews.set(key, preview);
  }
  return preview;
}

/**
 * A PDF receipt's first page as an image file URI, drawn to fit `size` points
 * on its longer side; null while it is drawn, and for a file it cannot draw
 * (missing, locked, not a PDF) or a build without the drawing module, where
 * the caller keeps its document tile. Pass null for a receipt that is not a PDF.
 */
export function usePdfPreview(fileUri: string | null | undefined, size: number): string | null {
  // Whole pixels in a few steps, so nearby sizes share one drawing.
  const maxSize = Math.ceil((size * PixelRatio.get()) / 64) * 64;
  const [shown, setShown] = useState<{ key: string; uri: string | null } | null>(null);
  const key = fileUri ? `${maxSize}|${fileUri}` : null;

  useEffect(() => {
    if (!fileUri || !key) return;
    let live = true;
    void previewFor(fileUri, maxSize).then((uri) => {
      if (live) setShown({ key, uri });
    });
    return () => {
      live = false;
    };
  }, [fileUri, key, maxSize]);

  return shown && shown.key === key ? shown.uri : null;
}
