import type { ComponentType } from 'react';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import type { WebView as WebViewType, WebViewProps } from 'react-native-webview';

import { CategoryEmoji, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';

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

/** The document card: Android's viewer, and iOS's when the PDF fails to load. */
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
 * A receipt kept as a PDF, in the full-screen receipt viewer. iOS draws it in
 * a web view, which renders PDFs; Android's web view cannot, so there the
 * viewer shows a document card and its Share button opens the PDF in another
 * app.
 */
export function ReceiptPdfView({ fileUri }: { fileUri: string }) {
  const WebView = Platform.OS === 'ios' ? loadWebView() : null;
  const webRef = useRef<WebViewType>(null);
  const [failed, setFailed] = useState(false);
  if (!WebView || failed) return <PdfCard />;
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
