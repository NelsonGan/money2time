import type { ComponentType } from 'react';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { WebView as WebViewType, WebViewProps } from 'react-native-webview';

import { CategoryEmoji, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { usePdfPreview } from '~/hooks/usePdfPreview';

import { ZoomableReceiptImage } from './ZoomableReceiptImage';

/**
 * `react-native-webview`, if this binary has it. Required, not imported: a
 * build made before the dependency landed throws at import time (see
 * features/cloudSync/components/Turnstile.tsx).
 */
function loadWebView(): ComponentType<WebViewProps & React.RefAttributes<WebViewType>> | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- see above
    return require('react-native-webview').default as ComponentType<
      WebViewProps & React.RefAttributes<WebViewType>
    >;
  } catch {
    return null;
  }
}

const styles = StyleSheet.create({
  web: { flex: 1, width: '100%', backgroundColor: '#000' },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
});

/** The document card, when the PDF cannot be drawn. */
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
 * The PDF's first page drawn as an image, zoomable like a photo receipt:
 * Android's viewer (its web view cannot show a PDF; Share opens the whole
 * document in another app), and iOS's when the web view cannot. The document
 * card while it is drawn, and when it cannot be.
 */
function PdfFirstPage({ fileUri }: { fileUri: string }) {
  // The screen's longer side, so turning the phone keeps the same drawing
  // (and the zoom).
  const { width, height } = useWindowDimensions();
  const preview = usePdfPreview(fileUri, Math.max(width, height));
  if (!preview.uri) return <PdfCard />;
  return <ZoomableReceiptImage fileUri={preview.uri} onError={preview.onError} />;
}

/**
 * A receipt kept as a PDF, in the full-screen receipt viewer. iOS draws every
 * page in a web view, which renders PDFs; Android shows the first page (see
 * PdfFirstPage).
 */
export function ReceiptPdfView({ fileUri }: { fileUri: string }) {
  const WebView = Platform.OS === 'ios' ? loadWebView() : null;
  const webRef = useRef<WebViewType>(null);
  const [failed, setFailed] = useState(false);
  if (!WebView || failed) return <PdfFirstPage fileUri={fileUri} />;
  const folder = fileUri.slice(0, fileUri.lastIndexOf('/') + 1);
  return (
    <View {...REPLAY_PRIVATE} style={styles.web}>
      <WebView
        ref={webRef}
        source={{ uri: fileUri }}
        originWhitelist={['*']}
        allowingReadAccessToURL={folder}
        allowFileAccess
        // Only files on the phone: a web link inside the PDF does not
        // navigate the viewer.
        onShouldStartLoadWithRequest={(request) => request.url.startsWith('file://')}
        // The first web view of a session can take seconds to start.
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator color="#FFFFFF" />
          </View>
        )}
        onError={() => setFailed(true)}
        // iOS can stop a web view's process in the background; draw it again.
        onContentProcessDidTerminate={() => webRef.current?.reload()}
        style={styles.web}
      />
    </View>
  );
}
