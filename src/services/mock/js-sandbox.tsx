import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import {
  didNotStart,
  partialBuffer,
  readSandboxMessage,
  readSandboxPartial,
  readSandboxStarted,
  RUN_TIMEOUT_MS,
  sandboxDocument,
  START_TIMEOUT_MS,
  timedOut,
  type SandboxOutcome,
} from './js-sandbox-document';

type Job = {
  id: string;
  shell: string;
  limitMs: number;
  partial: ReturnType<typeof partialBuffer>;
  resolve: (outcome: SandboxOutcome) => void;
};

const shell = (doc: string) =>
  `<!doctype html><meta charset="utf-8"><iframe id="f" sandbox="allow-scripts" style="display:none"></iframe><script>var f=document.getElementById('f');addEventListener('message',function(e){if(e.source===f.contentWindow)window.ReactNativeWebView.postMessage(JSON.stringify(e.data))});f.srcdoc=${JSON.stringify(doc).replace(/</g, '\\u003c')};</script>`;

let counter = 0;
let startJob: ((job: Job) => void) | null = null;

/** Runs code through the mounted host. Removing its WebView stops the program. */
export function runInSandbox(source: string, stdin: string, limitMs: number = RUN_TIMEOUT_MS): Promise<SandboxOutcome> {
  counter += 1;
  const id = `run-${Date.now()}-${counter}`;
  return new Promise((resolve) => {
    if (!startJob) {
      resolve({ status: 'internal_error', stdout: '', stderr: 'The runner is not ready. Try again.\n' });
      return;
    }
    startJob({ id, shell: shell(sandboxDocument(id, source, stdin)), limitMs, partial: partialBuffer(), resolve });
  });
}

/** A hidden WebView, isolated from the app's storage and tokens. */
export function JsSandboxHost() {
  const [job, setJob] = useState<Job | null>(null);
  const current = useRef<Job | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const stop = useCallback((target: Job, outcome: SandboxOutcome) => {
    if (current.current !== target) return;
    clearTimeout(timer.current);
    current.current = null;
    setJob(null);
    target.resolve(target.partial.merge(outcome));
  }, []);

  useEffect(() => {
    startJob = (next) => {
      current.current?.resolve({ status: 'internal_error', stdout: '', stderr: 'Replaced by a newer run.\n' });
      current.current = next;
      setJob(next);
    };
    return () => {
      startJob = null;
    };
  }, []);

  useEffect(() => {
    if (!job) return;
    timer.current = setTimeout(() => stop(job, didNotStart()), START_TIMEOUT_MS);
    return () => clearTimeout(timer.current);
  }, [job, stop]);

  const onMessage = (event: WebViewMessageEvent) => {
    const active = current.current;
    if (!active) return;
    let data: unknown;
    try {
      data = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }
    if (readSandboxStarted(data, active.id)) {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => stop(active, timedOut(active.limitMs)), active.limitMs);
      return;
    }
    const line = readSandboxPartial(data, active.id);
    if (line !== null) {
      active.partial.add(line);
      return;
    }
    const outcome = readSandboxMessage(data, active.id);
    if (outcome) stop(active, outcome);
  };

  if (!job) return null;
  return (
    <View style={styles.hidden} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <WebView<object>
        key={job.id}
        source={{ html: job.shell }}
        onMessage={onMessage}
        originWhitelist={['about:*']}
        onShouldStartLoadWithRequest={(request) => request.url.startsWith('about:')}
        allowFileAccess={false}
        cacheEnabled={false}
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
