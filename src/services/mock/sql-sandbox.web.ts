import type { QueryOutcome } from '@/types/sql';

import { readSqlResults, readSqlSignal, SQL_IDLE_MS, SQL_LOAD_TIMEOUT_MS, SQL_RUN_TIMEOUT_MS, sqlDocument, sqlTimedOut, sqlUnavailable, type SqlRun } from './sql-sandbox-document';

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

/** Loads SQLite once and keeps it warm between runs. */
export function prepareSql(): Promise<boolean> {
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
      const signal = readSqlSignal(event.data);
      if (signal) done(signal.kind === 'ready');
    };
    const timer = setTimeout(() => done(false), SQL_LOAD_TIMEOUT_MS);
    window.addEventListener('message', listen);
    next.srcdoc = sqlDocument();
    frame = next;
    document.body.appendChild(next);
  });
  return loading;
}

async function runJob(runs: SqlRun[]): Promise<QueryOutcome[]> {
  if (!(await prepareSql()) || !frame) return runs.map(sqlUnavailable);
  counter += 1;
  const id = `sql-${Date.now()}-${counter}`;
  const target = frame;
  const outcome = await new Promise<QueryOutcome[]>((resolve) => {
    const finish = (result: QueryOutcome[]) => {
      clearTimeout(timer);
      window.removeEventListener('message', listen);
      resolve(result);
    };
    const listen = (event: MessageEvent) => {
      if (event.source !== target.contentWindow) return;
      const results = readSqlResults(event.data, id);
      if (results) finish(results);
      else if (readSqlSignal(event.data)?.kind === 'failed') {
        release();
        finish(runs.map(sqlUnavailable));
      }
    };
    const timer = setTimeout(() => {
      // A runaway query can only be stopped by removing its worker.
      release();
      finish(runs.map(sqlTimedOut));
    }, SQL_RUN_TIMEOUT_MS * runs.length);
    window.addEventListener('message', listen);
    target.contentWindow?.postMessage({ id, runs }, '*');
  });
  clearTimeout(idleTimer);
  if (frame) idleTimer = setTimeout(release, SQL_IDLE_MS);
  return outcome;
}

/** Runs one batch at a time. Each run starts from a fresh database. */
export function runSql(runs: SqlRun[]): Promise<QueryOutcome[]> {
  const run = queue.then(() => runJob(runs));
  queue = run.catch(() => undefined);
  return run;
}

export const isSqlReady = () => ready;

/** The web build needs no mounted host. */
export function SqlSandboxHost() {
  return null;
}
