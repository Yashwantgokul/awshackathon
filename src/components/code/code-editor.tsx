import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { EDITOR_HTML } from '@/editor/generated/editor-html';
import { colors } from '@/theme/tokens';
import type { EditorCommand, EditorEvent } from '@/types/editor';

import { useEditorFontSize, useEditorSync, type CodeEditorProps } from './editor-sync';

const SOURCE = { html: EDITOR_HTML };

/** Phone version: the bundled editor runs offline in a WebView. */
export function CodeEditor(props: CodeEditorProps) {
  // The library's default type argument makes every prop invalid under strict TypeScript.
  const web = useRef<WebView<object>>(null);
  const [ready, setReady] = useState(false);
  const fontSize = useEditorFontSize();
  const latest = useRef({ props, fontSize });

  useEffect(() => {
    latest.current = { props, fontSize };
  });

  const send = useCallback((command: EditorCommand) => {
    web.current?.injectJavaScript(`window.__educloudEditor&&window.__educloudEditor.apply(${JSON.stringify(command)});true;`);
  }, []);
  const { theme } = useEditorSync(props, send, ready);

  const onMessage = (message: WebViewMessageEvent) => {
    let event: EditorEvent;
    try {
      event = JSON.parse(message.nativeEvent.data);
    } catch {
      return;
    }
    const { props: current, fontSize: size } = latest.current;
    if (event.type === 'boot') {
      const config = { documentKey: current.documentKey, value: current.value, language: current.language, theme: current.theme ?? 'dark', fontSize: size, label: current.label };
      web.current?.injectJavaScript(`window.__educloudEditor.init(${JSON.stringify(config)});true;`);
    } else if (event.type === 'ready') setReady(true);
    else if (event.type === 'change') current.onChange(event.value, event.documentKey);
    else if (event.type === 'focus') current.onFocusChange?.(event.focused);
  };

  return (
    <WebView<object>
      ref={web}
      source={SOURCE}
      style={[styles.web, { backgroundColor: theme === 'dark' ? colors.ink : colors.white }]}
      onMessage={onMessage}
      originWhitelist={['about:*']}
      onShouldStartLoadWithRequest={(request) => request.url.startsWith('about:')}
      accessibilityLabel={props.label}
      allowFileAccess={false}
      automaticallyAdjustContentInsets={false}
      bounces={false}
      cacheEnabled={false}
      contentInsetAdjustmentBehavior="never"
      domStorageEnabled={false}
      hideKeyboardAccessoryView
      javaScriptCanOpenWindowsAutomatically={false}
      keyboardDisplayRequiresUserAction={false}
      overScrollMode="never"
      scrollEnabled={false}
      setSupportMultipleWindows={false}
      textZoom={100}
    />
  );
}

const styles = StyleSheet.create({
  web: { flex: 1 },
});
