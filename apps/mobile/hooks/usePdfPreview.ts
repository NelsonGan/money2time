import { useCallback, useEffect, useState } from 'react';
import { PixelRatio } from 'react-native';

import { getPdfThumbnailModule } from '~/modules/pdf-thumbnail';

// The native side's limit: larger requests share its largest drawing.
const MAX_SIDE = 2048;

// One drawing per file, size and fit for the session; a failed one is not
// retried (a drawing that later fails to load is, once: see `onError`).
const previews = new Map<string, Promise<string | null>>();
const redrawn = new Set<string>();

function previewFor(key: string, fileUri: string, maxSize: number, cover: boolean) {
  let preview = previews.get(key);
  if (!preview) {
    const native = getPdfThumbnailModule();
    preview = native
      ? native.firstPage(fileUri, maxSize, cover).catch(() => null)
      : Promise.resolve(null);
    previews.set(key, preview);
  }
  return preview;
}

export interface PdfPreview {
  /** The drawing's file URI; null while it is drawn, or when it cannot be. */
  uri: string | null;
  /** It cannot be drawn, rather than not yet. */
  failed: boolean;
  /**
   * For the Image's onError: the drawing went missing (the system cleared
   * the cache), so it is drawn again, once.
   */
  onError: () => void;
}

/**
 * A PDF receipt's first page as an image file, drawn for `size` points: the
 * page's longer side, or with `cover` its shorter side, for a tile the page
 * fills (a long receipt filled by its width stays sharp). The URI is null
 * while it is drawn, and for a file it cannot draw (missing, locked, not a
 * PDF) or a build without the drawing module, where the caller keeps its
 * document tile. A new size keeps the last drawing of the same file up until
 * it is ready. Pass null for a receipt that is not a PDF.
 */
export function usePdfPreview(
  fileUri: string | null | undefined,
  size: number,
  { cover = false }: { cover?: boolean } = {},
): PdfPreview {
  // Whole pixels in a few steps, so nearby sizes share one drawing.
  const maxSize = Math.min(MAX_SIDE, Math.ceil((size * PixelRatio.get()) / 64) * 64);
  const key = fileUri ? `${maxSize}${cover ? 'c' : 'f'}|${fileUri}` : null;
  const [shown, setShown] = useState<{ fileUri: string; uri: string | null } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!fileUri || !key) return;
    let live = true;
    void previewFor(key, fileUri, maxSize, cover).then((uri) => {
      if (live) setShown({ fileUri, uri });
    });
    return () => {
      live = false;
    };
  }, [fileUri, key, maxSize, cover, attempt]);

  const onError = useCallback(() => {
    if (!key) return;
    if (redrawn.has(key)) {
      setShown(fileUri ? { fileUri, uri: null } : null);
      return;
    }
    setShown(null);
    redrawn.add(key);
    previews.delete(key);
    setAttempt((current) => current + 1);
  }, [fileUri, key]);

  const current = shown && shown.fileUri === fileUri ? shown : null;
  return { uri: current?.uri ?? null, failed: !!current && !current.uri, onError };
}
