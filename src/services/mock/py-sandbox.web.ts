import { partialBuffer, readSandboxMessage, readSandboxPartial, timedOut, type SandboxOutcome } from './js-sandbox-document';
import { PYTHON_IDLE_MS, PYTHON_LOAD_TIMEOUT_MS, pythonDocument, pythonUnavailable, readPythonSignal } from './py-sandbox-document';

let frame: HTMLIFrameElement | null = null;
let loading: Promise<boolean> | null = null;
let ready = false;
let idleTimer: ReturnType<typeof setTimeout> | undefined;
let queue: Promise<unknown> = Promise.resolve();
let counter = 0;

function release() {
  clearTimeout(idleTimer);
  frame?.remove();
  frame = null;
  loading = null;
  ready = false;
}

/** Loads Python once and keeps it warm between runs. */
export function preparePython(): Promise<boolean> {
  clearTimeout(idleTimer);
  if (loading) return loading;
  loading = new Promise<boolean>((resolve) => {
    const next = document.createElement('iframe');
    next.setAttribute('sandbox', 'allow-scripts');
    next.setAttribute('aria-hidden', 'true');
    next.tabIndex = -1;
    next.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    const done = (ok: boolean) => {
      clearTimeout(timer);
      window.removeEventListener('message', listen);
      if (ok) ready = true;
      else release();
      resolve(ok);
    };
    const listen = (event: MessageEvent) => {
      if (event.source !== next.contentWindow) return;
      const signal = readPythonSignal(event.data);
      if (signal) done(signal.kind === 'ready');
    };
    const timer = setTimeout(() => done(false), PYTHON_LOAD_TIMEOUT_MS);
    window.addEventListener('message', listen);
    next.srcdoc = pythonDocument();
    frame = next;
    document.body.appendChild(next);
  });
  return loading;
}

async function runJob(source: string, stdin: string, limitMs: number): Promise<SandboxOutcome> {
  if (!(await preparePython()) || !frame) return pythonUnavailable();
  counter += 1;
  const id = `py-${Date.now()}-${counter}`;
  const target = frame;
  const partial = partialBuffer();
  const outcome = await new Promise<SandboxOutcome>((resolve) => {
    const finish = (result: SandboxOutcome) => {
      clearTimeout(timer);
      window.removeEventListener('message', listen);
      resolve(partial.merge(result));
    };
    const listen = (event: MessageEvent) => {
      if (event.source !== target.contentWindow) return;
      const line = readSandboxPartial(event.data, id);
      if (line !== null) {
        partial.add(line);
        return;
      }
      const result = readSandboxMessage(event.data, id);
      if (result) finish(result);
      else if (readPythonSignal(event.data)?.kind === 'failed') {
        release();
        finish(pythonUnavailable());
      }
    };
    const timer = setTimeout(() => {
      // A running Python program can only be stopped by removing its worker.
      release();
      finish(timedOut(limitMs));
    }, limitMs);
    window.addEventListener('message', listen);
    target.contentWindow?.postMessage({ id, source, stdin }, '*');
  });
  clearTimeout(idleTimer);
  if (frame) idleTimer = setTimeout(release, PYTHON_IDLE_MS);
  return outcome;
}

/** Runs one program at a time. */
export function runPython(source: string, stdin: string, limitMs: number): Promise<SandboxOutcome> {
  const run = queue.then(() => runJob(source, stdin, limitMs));
  queue = run.catch(() => undefined);
  return run;
}

export const isPythonReady = () => ready;

/** The web build needs no mounted host. */
export function PySandboxHost() {
  return null;
}
