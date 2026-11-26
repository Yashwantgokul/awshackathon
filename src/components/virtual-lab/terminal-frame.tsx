import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

import { colors } from '@/theme/tokens';
import { terminalFrameUrl, type TerminalFrameProps } from '@/utils/terminal';

/** Phone version. It only loads the terminal page served for this lab. */
export function TerminalFrame({ connection }: TerminalFrameProps) {
  const [source] = useState(() => ({ uri: terminalFrameUrl(connection) }));
  const { origin } = connection;
  return (
    <WebView<object>
      source={source}
      style={styles.web}
      originWhitelist={[origin]}
      onShouldStartLoadWithRequest={(request) => request.url.startsWith(`${origin}/`)}
      allowFileAccess={false}
      bounces={false}
      cacheEnabled={false}
      domStorageEnabled={false}
      hideKeyboardAccessoryView
      keyboardDisplayRequiresUserAction={false}
      javaScriptCanOpenWindowsAutomatically={false}
      mixedContentMode="never"
      overScrollMode="never"
      setSupportMultipleWindows={false}
    />
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: colors.night },
});
