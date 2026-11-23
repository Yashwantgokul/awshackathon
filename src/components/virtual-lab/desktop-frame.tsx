import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { colors } from '@/theme/tokens';
import { desktopFrameUrl, readDesktopState, type DesktopFrameProps } from '@/utils/desktop';

/** Phone version. It only loads pages served by the Lab API. */
export function DesktopFrame({ connection, layout, active, onState }: DesktopFrameProps) {
  // The library's default type argument makes every prop invalid under strict TypeScript.
  const web = useRef<WebView<object>>(null);
  const [source] = useState(() => ({ uri: desktopFrameUrl(connection, layout) }));
  const unit = 1 / layout.scale;
  const { origin } = connection;

  useEffect(() => {
    web.current?.injectJavaScript(`window.educloudDesktopScale?.(${unit}, ${layout.width}); true;`);
  }, [unit, layout.width]);

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const state = readDesktopState(JSON.parse(event.nativeEvent.data));
      if (state) onState(state);
    } catch {
      // Ignore anything that is not a desktop status message.
    }
  };

  return (
    <WebView<object>
      ref={web}
      source={source}
      style={styles.web}
      onMessage={onMessage}
      originWhitelist={[origin]}
      onShouldStartLoadWithRequest={(request) => request.url.startsWith(`${origin}/`)}
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      allowFileAccess={false}
      allowsBackForwardNavigationGestures={false}
      automaticallyAdjustContentInsets={false}
      bounces={false}
      cacheEnabled={false}
      contentInsetAdjustmentBehavior="never"
      domStorageEnabled={false}
      hideKeyboardAccessoryView
      javaScriptCanOpenWindowsAutomatically={false}
      keyboardDisplayRequiresUserAction={false}
      mixedContentMode="never"
      overScrollMode="never"
      scalesPageToFit
      scrollEnabled={false}
      setBuiltInZoomControls={false}
      setSupportMultipleWindows={false}
      textZoom={100}
    />
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: colors.night },
});
