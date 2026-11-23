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

let counter = 0;

/** Runs code in a hidden, sandboxed frame. Removing the frame stops it. */
export function runInSandbox(source: string, stdin: string, limitMs: number = RUN_TIMEOUT_MS): Promise<SandboxOutcome> {
  counter += 1;
  const id = `run-${Date.now()}-${counter}`;
  const partial = partialBuffer();
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    const finish = (outcome: SandboxOutcome) => {
      clearTimeout(timer);
      window.removeEventListener('message', listen);
      frame.remove();
      resolve(partial.merge(outcome));
    };
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow) return;
      if (readSandboxStarted(event.data, id)) {
        clearTimeout(timer);
        timer = setTimeout(() => finish(timedOut(limitMs)), limitMs);
        return;
      }
      const line = readSandboxPartial(event.data, id);
      if (line !== null) {
        partial.add(line);
        return;
      }
      const outcome = readSandboxMessage(event.data, id);
      if (outcome) finish(outcome);
    };
    let timer = setTimeout(() => finish(didNotStart()), START_TIMEOUT_MS);
    window.addEventListener('message', listen);
    frame.srcdoc = sandboxDocument(id, source, stdin);
    document.body.appendChild(frame);
  });
}

/** The web build needs no mounted host. */
export function JsSandboxHost() {
  return null;
}
