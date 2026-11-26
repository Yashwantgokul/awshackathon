/**
 * Real virtual computer: one Fargate container per session, reached through the
 * EduCloud API (`/lab/sessions`). Same contract as the on-device mock.
 */
import type { LabSessionService, LaunchedWorkspace } from '@/services/contracts';
import { describeCheck, HOME, mockLabService } from '@/services/mock/labService';
import type { CommandResult, DesktopConnection, FileSystem } from '@/types/lab';
import { api } from './client';
import { looksBinary, NOT_TEXT_MESSAGE, PREVIEW_BYTES, shellQuote } from '@/utils/text-file';

export { setTokenProvider as setLabTokenProvider } from './client';

/** The session this device is using. A student only ever has one. */
let sessionId: string | null = null;

/** The running session, if any, for features that share the student's computer (Key Hunt). */
export const currentLabSession = () => sessionId;

const POLL_MS = 2000;
const START_TIMEOUT_MS = 120_000;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const UNREACHABLE = 'We could not reach your virtual computer. Check your connection and try again.';

const HELP = [
  'Commands you can try:',
  '  pwd            show the folder you are in',
  '  ls [folder]    list files and folders',
  '  cd <folder>    move into a folder (cd .. goes up)',
  '  mkdir <name>   create a folder',
  '  touch <name>   create an empty file',
  '  cat <file>     show what is inside a file',
  '  echo <text>    print some text (echo hi > a.txt saves it)',
  '  cp, mv, rm     copy, move or delete files',
  '  head, tail, wc, grep, sort, find   look through files',
  '  clear          clear the screen',
];

function endSession(): Promise<void> {
  const id = sessionId;
  sessionId = null;
  if (!id) return Promise.resolve();
  // Best effort: the container also shuts itself down when idle or out of time.
  return api('DELETE', `/lab/sessions/${id}`).then(
    () => undefined,
    () => undefined,
  );
}

/** Asks the API for the address of the live terminal or desktop page for this session. */
async function openViewer(kind: 'terminal' | 'desktop'): Promise<DesktopConnection> {
  if (!sessionId) throw new Error('No virtual computer is running. End this session and start a new one.');
  // Starting the desktop for the first time takes a few seconds.
  const res = await api('POST', `/lab/sessions/${sessionId}/${kind}`, {}, 45_000).catch(() => null);
  if (!res) throw new Error(UNREACHABLE);
  if (res.status !== 200) throw new Error((res.data.message as string) ?? 'Could not open this. Please try again.');
  return { url: res.data.url as string, origin: res.data.origin as string };
}

export const cloudLabService: LabSessionService = {
  stages: mockLabService.stages,
  sessionMinutes: 30,
  isSimulated: false,
  specs: { system: 'Ubuntu · XFCE', connection: 'Internet · no sudo', resources: '1 vCPU · 2 GB' },
  createWorkspace: mockLabService.createWorkspace,

  launch({ onStage }) {
    let cancelled = false;
    // The launch screen calls cancel() as it unmounts, which also happens after a successful
    // launch. Once the computer is ready it belongs to the workspace, so cancel must leave it alone.
    let finished = false;
    const done = (async () => {
      onStage('preparing');
      const start = await api('POST', '/lab/sessions').catch(() => {
        throw new Error(UNREACHABLE);
      });
      if (start.status !== 200) {
        throw new Error(
          start.status === 429
            ? (start.data.message ?? 'All practice computers are busy. Please try again in a few minutes.')
            : 'We could not start your virtual computer. Please try again.',
        );
      }
      sessionId = start.data.sessionId as string;
      // Cancelled while the request was in flight: give the computer straight back.
      if (cancelled) {
        void endSession();
        return new Promise<LaunchedWorkspace>(() => {});
      }

      onStage('configuring');
      const deadline = Date.now() + START_TIMEOUT_MS;
      for (;;) {
        await sleep(POLL_MS);
        if (cancelled) return new Promise<LaunchedWorkspace>(() => {});
        const status = await api('GET', `/lab/sessions/${sessionId}`).catch(() => null);
        if (status && status.status === 200 && status.data.state === 'ready') break;
        if (status && (status.status === 404 || status.status === 410)) {
          sessionId = null;
          throw new Error('Your virtual computer stopped before it was ready. Please try again.');
        }
        if (Date.now() > deadline) {
          void endSession();
          throw new Error('Your virtual computer is taking too long to start. Please try again.');
        }
      }
      onStage('connecting');
      await sleep(400);
      // A real computer reports its own files.
      const tree = await api('GET', `/lab/sessions/${sessionId}/tree`).catch(() => null);
      const fs = tree?.status === 200 ? (tree.data.fs as FileSystem) : mockLabService.createWorkspace();
      finished = true;
      onStage('ready');
      return { fs, cwd: HOME };
    })();
    return {
      done,
      cancel: () => {
        cancelled = true;
        if (!finished) void endSession();
      },
    };
  },

  async verifyTask(task) {
    if (!sessionId) return { passed: false, title: 'No computer running', message: 'Start your virtual computer, then check again.' };
    const res = await api('POST', `/lab/sessions/${sessionId}/verify`, { path: task.check.path }).catch(() => null);
    if (!res || res.status !== 200) {
      return { passed: false, title: 'Could not check yet', message: UNREACHABLE };
    }
    return describeCheck(task, res.data.exists as 'dir' | 'file' | null);
  },

  async runCommand(input, fs, cwd): Promise<CommandResult> {
    const command = input.trim();
    const result: CommandResult = { lines: [], fs, cwd };
    const error = (text: string): CommandResult => ({ ...result, lines: [{ kind: 'error', text }] });
    if (!command) return result;
    if (command === 'clear') return { ...result, clear: true };
    if (command === 'help') return { ...result, lines: HELP.map((text) => ({ kind: 'output' as const, text })) };
    if (!sessionId) return error('No virtual computer is running. End this session and start a new one.');

    const res = await api('POST', `/lab/sessions/${sessionId}/exec`, { command, cwd }).catch(() => null);
    if (!res) return error(UNREACHABLE);
    if (res.status === 404 || res.status === 410) {
      sessionId = null;
      return error('Your virtual computer has stopped. End this session and start a new one.');
    }
    if (res.status === 409) return error('Your virtual computer is still starting. Try again in a moment.');
    if (res.status !== 200) return error((res.data.message as string) ?? 'That command did not work. Please try again.');

    const output = String(res.data.output ?? '');
    const kind = res.data.exitCode === 0 ? 'output' : 'error';
    return {
      lines: output ? output.split('\n').map((text) => ({ kind: kind as 'output' | 'error', text })) : [],
      fs: (res.data.fs as FileSystem) ?? fs,
      cwd: (res.data.cwd as string) ?? cwd,
    };
  },

  async createEntry(fs, dir, name, type) {
    // Same name rules as the simulated computer; this also keeps the shell command safe.
    const local = await mockLabService.createEntry(fs, dir, name, type);
    if (local.error) return { fs, error: local.error };
    const out = await cloudLabService.runCommand(`${type === 'dir' ? 'mkdir' : 'touch'} ${name}`, fs, dir);
    const failed = out.lines.find((l) => l.kind === 'error');
    return { fs: out.fs, error: failed ? failed.text : null };
  },

  async openTerminal() {
    return openViewer('terminal');
  },

  async openDesktop() {
    return openViewer('desktop');
  },

  async refreshFiles() {
    if (!sessionId) return null;
    const res = await api('GET', `/lab/sessions/${sessionId}/tree`).catch(() => null);
    return res?.status === 200 ? (res.data.fs as FileSystem) : null;
  },

  async readFile(path) {
    if (looksBinary(path)) return { error: NOT_TEXT_MESSAGE };
    if (!sessionId) return { error: 'No virtual computer is running.' };
    // Reads one byte past the limit so a longer file can be flagged as cut off.
    const res = await api('POST', `/lab/sessions/${sessionId}/exec`, {
      command: `head -c ${PREVIEW_BYTES + 1} -- ${shellQuote(path)}`,
      cwd: '/home/student',
    }).catch(() => null);
    if (!res) return { error: UNREACHABLE };
    if (res.status !== 200) return { error: (res.data.message as string) ?? 'Could not open this file.' };
    const output = String(res.data.output ?? '');
    if (res.data.exitCode !== 0) return { error: output.replace(/^.*?: /, '') || 'Could not open this file.' };
    if (output.includes('\u0000')) return { error: NOT_TEXT_MESSAGE };
    const truncated = output.length > PREVIEW_BYTES;
    return { text: truncated ? output.slice(0, PREVIEW_BYTES) : output, truncated };
  },

  endSession,
};
