import { readSandboxMessage, RUN_TIMEOUT_MS, sandboxDocument, timedOut, type SandboxOutcome } from './js-sandbox-document';

let counter = 0;

/** Runs code in a hidden, sandboxed frame. Removing the frame stops it. */
export function runInSandbox(source: string, stdin: string): Promise<SandboxOutcome> {
  counter += 1;
  const id = `run-${Date.now()}-${counter}`;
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
      resolve(outcome);
    };
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow) return;
      const outcome = readSandboxMessage(event.data, id);
      if (outcome) finish(outcome);
    };
    const timer = setTimeout(() => finish(timedOut()), RUN_TIMEOUT_MS);
    window.addEventListener('message', listen);
    frame.srcdoc = sandboxDocument(id, source, stdin);
    document.body.appendChild(frame);
  });
}

/** The web build needs no mounted host. */
export function JsSandboxHost() {
  return null;
}
