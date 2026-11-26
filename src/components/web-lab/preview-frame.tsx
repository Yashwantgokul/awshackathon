import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { colors } from '@/theme/tokens';
import type { PreviewFrameProps } from '@/types/web-lab';
import { readPreviewMessage } from '@/utils/web-preview';

/** A trusted shell. Student code runs one level down, in a sandboxed iframe. */
const SHELL = {
  html: `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#fff}iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;background:#fff}</style></head><body><iframe id="f" title="Website preview" sandbox="allow-scripts"></iframe><script>var f=document.getElementById('f'),d='phone';function L(){var w=innerWidth,h=innerHeight;if(d==='desktop'&&w<1280){var s=w/1280;f.style.width='1280px';f.style.height=(h/s)+'px';f.style.transform='scale('+s+')'}else{f.style.width=w+'px';f.style.height=h+'px';f.style.transform='none'}}addEventListener('resize',L);L();window.__preview=function(doc,device){d=device;L();f.srcdoc=doc};window.__device=function(device){d=device;L()};addEventListener('message',function(e){if(e.source===f.contentWindow)window.ReactNativeWebView.postMessage(JSON.stringify(e.data))});window.ReactNativeWebView.postMessage(JSON.stringify({source:'educloud-shell'}));</script></body></html>`,
};

export function PreviewFrame({ doc, nonce, device, onMessage }: PreviewFrameProps) {
  const web = useRef<WebView<object>>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) web.current?.injectJavaScript(`window.__preview(${JSON.stringify(doc)},${JSON.stringify(device)});true;`);
    // Changing only the width must not reload the student's page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, doc]);

  useEffect(() => {
    if (ready) web.current?.injectJavaScript(`window.__device(${JSON.stringify(device)});true;`);
  }, [ready, device]);

  const handle = (event: WebViewMessageEvent) => {
    let data: unknown;
    try {
      data = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }
    if ((data as { source?: string } | null)?.source === 'educloud-shell') {
      setReady(true);
      return;
    }
    const message = readPreviewMessage(data, nonce);
    if (message) onMessage(message);
  };

  return (
    <WebView<object>
      ref={web}
      source={SHELL}
      style={styles.web}
      onMessage={handle}
      originWhitelist={['about:*']}
      onShouldStartLoadWithRequest={(request) => request.url.startsWith('about:')}
      allowFileAccess={false}
      cacheEnabled={false}
      domStorageEnabled={false}
      javaScriptCanOpenWindowsAutomatically={false}
      setSupportMultipleWindows={false}
      textZoom={100}
    />
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: colors.white },
});
