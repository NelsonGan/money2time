import React from 'react';
import { useWindowDimensions, View } from 'react-native';

import { CategoryEmoji, Text } from '~/components/ui';
import { usePdfPreview } from '~/hooks/usePdfPreview';

import { ZoomableReceiptImage } from './ZoomableReceiptImage';

/** The document card, while the PDF is drawn and when it cannot be. */
function PdfCard() {
  return (
    <View className="items-center gap-3 rounded-3xl bg-white/10 px-10 py-8">
      <CategoryEmoji icon="document" size={72} />
      <Text variant="bodyStrong" style={{ color: '#FFFFFF' }}>
        PDF
      </Text>
    </View>
  );
}

/**
 * A receipt kept as a PDF, in the full-screen receipt viewer: its first page
 * drawn as an image, zoomable like a photo receipt. Share opens the whole
 * document in another app. Not a web view, even on iOS, where one shows every
 * page: on a user's iPhone (iOS 27.3.1) it stayed black and reported no error,
 * though the same file's thumbnail drew.
 */
export function ReceiptPdfView({ fileUri }: { fileUri: string }) {
  // The screen's longer side, so turning the phone keeps the same drawing
  // (and the zoom); it fills the page's shorter side, so a long receipt stays
  // sharp when zoomed.
  const { width, height } = useWindowDimensions();
  const preview = usePdfPreview(fileUri, Math.max(width, height), { cover: true });
  if (!preview.uri) return <PdfCard />;
  return <ZoomableReceiptImage fileUri={preview.uri} onError={preview.onError} fullResolution />;
}
