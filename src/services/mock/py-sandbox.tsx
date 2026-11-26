import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { partialBuffer, readSandboxMessage, readSandboxPartial, timedOut, type SandboxOutcome } from './js-sandbox-document';
import { PYTHON_IDLE_MS, PYTHON_LOAD_TIMEOUT_MS, pythonDocument, pythonUnavailable, readPythonSignal } from './py-sandbox-document';

type Active = {
  id: string;
  partial: ReturnType<typeof partialBuffer>;
  timer: ReturnType<typeof setTimeout>;
  resolve: (outcome: SandboxOutcome) => void;
};

type Host = {
  mount: () => void;
  unmount: () => void;
  send: (script: string) => void;
};

const SHELL = `<!doctype html><meta charset="utf-8"><iframe id="f" sandbox="allow-scripts" style="display:none"></iframe><script>var f=document.getElementById('f');addEventListener('message',function(e){if(e.source===f.contentWindow)window.ReactNativeWebView.postMessage(JSON.stringify(e.data))});window.__send=function(m){f.contentWindow.postMessage(m,'*')};f.srcdoc=${JSON.stringify(pythonDocument()).replace(/</g, '\\u003c')};</script>`;
const SOURCE = { html: SHELL };

let host: Host | null = null;
let loading: Promise<boolean> | null = null;
let settleLoad: ((ok: boolean) => void) | null = null;
let loadTimer: ReturnType<typeof setTimeout> | undefined;
let idleTimer: ReturnType<typeof setTimeout> | undefined;
let active: Active | null = null;
let queue: Promise<unknown> = Promise.resolve();
let counter = 0;

function release() {
  clearTimeout(idleTimer);
  clearTimeout(loadTimer);
  settleLoad?.(false);
  settleLoad = null;
  loading = null;
  host?.unmount();
}

export function preparePython(): Promise<boolean> {
  clearTimeout(idleTimer);
  if (loading) return loading;
  if (!host) return Promise.resolve(false);
  const target = host;
  loading = new Promise<boolean>((resolve) => {
    settleLoad = (ok) => {
      clearTimeout(loadTimer);
      settleLoad = null;
      resolve(ok);
    };
    loadTimer = setTimeout(release, PYTHON_LOAD_TIMEOUT_MS);
    target.mount();
  });
  return loading;
}

async function runJob(source: string, stdin: string, limitMs: number): Promise<SandboxOutcome> {
  if (!(await preparePython()) || !host) return pythonUnavailable();
  counter += 1;
  const id = `py-${Date.now()}-${counter}`;
  const target = host;
  const outcome = await new Promise<SandboxOutcome>((resolve) => {
    const partial = partialBuffer();
    const timer = setTimeout(() => {
      // A running Python program can only be stopped by removing its WebView.
      active = null;
      release();
      resolve(partial.merge(timedOut(limitMs)));
    }, limitMs);
    active = { id, partial, timer, resolve };
    target.send(`window.__send(${JSON.stringify({ id, source, stdin })});true;`);
  });
  clearTimeout(idleTimer);
  if (loading) idleTimer = setTimeout(release, PYTHON_IDLE_MS);
  return outcome;
}

export function runPython(source: string, stdin: string, limitMs: number): Promise<SandboxOutcome> {
  const run = queue.then(() => runJob(source, stdin, limitMs));
  queue = run.catch(() => undefined);
  return run;
}

export const isPythonReady = () => loading !== null && settleLoad === null;

/** A hidden WebView that holds Python while it is in use. */
export function PySandboxHost() {
  const web = useRef<WebView<object>>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    host = {
      mount: () => setMounted(true),
      unmount: () => setMounted(false),
      send: (script) => web.current?.injectJavaScript(script),
    };
    return () => {
      release();
      host = null;
    };
  }, []);

  const onMessage = (event: WebViewMessageEvent) => {
    let data: unknown;
    try {
      data = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }
    const signal = readPythonSignal(data);
    if (signal) {
      if (signal.kind === 'ready') settleLoad?.(true);
      else {
        const running = active;
        active = null;
        if (running) {
          clearTimeout(running.timer);
          running.resolve(running.partial.merge(pythonUnavailable()));
        }
        release();
      }
      return;
    }
    if (!active) return;
    const line = readSandboxPartial(data, active.id);
    if (line !== null) {
      active.partial.add(line);
      return;
    }
    const outcome = readSandboxMessage(data, active.id);
    if (!outcome) return;
    const done = active;
    active = null;
    clearTimeout(done.timer);
    done.resolve(done.partial.merge(outcome));
  };

  if (!mounted) return null;
  return (
    <View style={styles.hidden} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <WebView<object>
        ref={web}
        source={SOURCE}
        onMessage={onMessage}
        originWhitelist={['about:*']}
        onShouldStartLoadWithRequest={(request) => request.url.startsWith('about:')}
        allowFileAccess={false}
        domStorageEnabled={false}
        javaScriptCanOpenWindowsAutomatically={false}
        setSupportMultipleWindows={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
