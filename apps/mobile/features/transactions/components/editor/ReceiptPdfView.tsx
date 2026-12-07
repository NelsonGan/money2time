import type { ComponentType } from 'react';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import type { WebViewProps } from 'react-native-webview';

import { CategoryEmoji, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';

/**
 * `react-native-webview`, if this binary has it. Required, not imported: a
 * build made before the dependency landed throws at import time (see
 * features/cloudSync/components/Turnstile.tsx).
 */
function loadWebView(): ComponentType<WebViewProps> | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- see above
    return require('react-native-webview').default as ComponentType<WebViewProps>;
  } catch {
    return null;
  }
}

const styles = StyleSheet.create({
  web: { flex: 1, width: '100%', backgroundColor: '#000' },
});

/**
 * A receipt kept as a PDF, in the full-screen receipt viewer. iOS draws it in
 * a web view, which renders PDFs; Android's web view cannot, so there the
 * viewer shows a document card and its Share button opens the PDF in another
 * app.
 */
export function ReceiptPdfView({ fileUri }: { fileUri: string }) {
  const WebView = Platform.OS === 'ios' ? loadWebView() : null;
  if (WebView) {
    const folder = fileUri.slice(0, fileUri.lastIndexOf('/') + 1);
    return (
      <View {...REPLAY_PRIVATE} style={styles.web}>
        <WebView
          source={{ uri: fileUri }}
          originWhitelist={['file://*']}
          allowingReadAccessToURL={folder}
          allowFileAccess
          // Only the PDF itself: a link inside it does not navigate the viewer.
          onShouldStartLoadWithRequest={(request) => request.url === fileUri}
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
