import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

export type LiveFrameProps = { url: string; reloadKey: number };

/** Phone version. It only shows the student's own live site. */
export function LiveFrame({ url, reloadKey }: LiveFrameProps) {
  let origin = url;
  try {
    origin = new URL(url).origin;
  } catch {
    // Keep the full URL; the allow-list below then matches only that page.
  }
  return (
    <WebView<object>
      key={reloadKey}
      source={{ uri: url }}
      style={styles.web}
      originWhitelist={[origin]}
      onShouldStartLoadWithRequest={(request) => request.url.startsWith(origin)}
      allowFileAccess={false}
      cacheEnabled={false}
      domStorageEnabled
      javaScriptCanOpenWindowsAutomatically={false}
      nestedScrollEnabled
      setSupportMultipleWindows={false}
    />
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: '#ffffff' },
});
