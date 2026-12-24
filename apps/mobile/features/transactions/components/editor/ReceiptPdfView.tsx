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

/**
 * A PDF its first page cannot be drawn from. iOS's web view asks for the
 * password of a locked one; otherwise a document card, whose Share still works.
 */
function UndrawnPdf({ fileUri }: { fileUri: string }) {
  const WebView = Platform.OS === 'ios' ? loadWebView() : null;
  const webRef = useRef<WebViewType>(null);
  const [failed, setFailed] = useState(false);
  if (WebView && !failed) {
    return (
      <View {...REPLAY_PRIVATE} style={styles.web}>
        <WebView
          ref={webRef}
          source={{ uri: fileUri }}
          originWhitelist={['*']}
          allowingReadAccessToURL={fileUri}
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
 * document in another app. Not a web view first, even on iOS, where one shows
 * every page: on a user's iPhone (iOS 27.3.1) it stayed black and reported no
 * error, though the same file's thumbnail drew.
 */
export function ReceiptPdfView({ fileUri }: { fileUri: string }) {
  // The screen's longer side, so turning the phone keeps the same drawing
  // (and the zoom); it fills the page's shorter side, so a long receipt stays
  // readable when zoomed.
  const { width, height } = useWindowDimensions();
  const preview = usePdfPreview(fileUri, Math.max(width, height), { cover: true });
  if (preview.failed) return <UndrawnPdf fileUri={fileUri} />;
  if (!preview.uri) return <ActivityIndicator color="#FFFFFF" />;
  return <ZoomableReceiptImage fileUri={preview.uri} onError={preview.onError} fullResolution />;
}
