import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import type { QueryOutcome } from '@/types/sql';

import { readSqlResults, readSqlSignal, SQL_IDLE_MS, SQL_LOAD_TIMEOUT_MS, SQL_RUN_TIMEOUT_MS, sqlDocument, sqlTimedOut, sqlUnavailable, type SqlRun } from './sql-sandbox-document';

type Active = {
  id: string;
  runs: number;
  timer: ReturnType<typeof setTimeout>;
  resolve: (outcome: QueryOutcome[]) => void;
};

type Host = {
  mount: () => void;
  unmount: () => void;
  send: (script: string) => void;
};

const SHELL = `<!doctype html><meta charset="utf-8"><iframe id="f" sandbox="allow-scripts" style="display:none"></iframe><script>var f=document.getElementById('f');addEventListener('message',function(e){if(e.source===f.contentWindow)window.ReactNativeWebView.postMessage(JSON.stringify(e.data))});window.__send=function(m){f.contentWindow.postMessage(m,'*')};f.srcdoc=${JSON.stringify(sqlDocument()).replace(/</g, '\\u003c')};</script>`;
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

/** Loads SQLite once and keeps it warm between runs. */
export function prepareSql(): Promise<boolean> {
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
    loadTimer = setTimeout(release, SQL_LOAD_TIMEOUT_MS);
    target.mount();
  });
  return loading;
}

async function runJob(runs: SqlRun[]): Promise<QueryOutcome[]> {
  if (!(await prepareSql()) || !host) return runs.map(sqlUnavailable);
  counter += 1;
  const id = `sql-${Date.now()}-${counter}`;
  const target = host;
  const outcome = await new Promise<QueryOutcome[]>((resolve) => {
    const timer = setTimeout(() => {
      // A runaway query can only be stopped by removing its WebView.
      active = null;
      release();
      resolve(runs.map(sqlTimedOut));
    }, SQL_RUN_TIMEOUT_MS * runs.length);
    active = { id, runs: runs.length, timer, resolve };
    target.send(`window.__send(${JSON.stringify({ id, runs })});true;`);
  });
  clearTimeout(idleTimer);
  if (loading) idleTimer = setTimeout(release, SQL_IDLE_MS);
  return outcome;
}

/** Runs one batch at a time. Each run starts from a fresh database. */
export function runSql(runs: SqlRun[]): Promise<QueryOutcome[]> {
  const run = queue.then(() => runJob(runs));
  queue = run.catch(() => undefined);
  return run;
}

export const isSqlReady = () => loading !== null && settleLoad === null;

/** A hidden WebView that holds SQLite while it is in use. */
export function SqlSandboxHost() {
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
    const signal = readSqlSignal(data);
    if (signal) {
      if (signal.kind === 'ready') settleLoad?.(true);
      else {
        const running = active;
        active = null;
        if (running) {
          clearTimeout(running.timer);
          running.resolve(Array.from({ length: running.runs }, sqlUnavailable));
        }
        release();
      }
      return;
    }
    if (!active) return;
    const results = readSqlResults(data, active.id);
    if (!results) return;
    const done = active;
    active = null;
    clearTimeout(done.timer);
    done.resolve(results);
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
