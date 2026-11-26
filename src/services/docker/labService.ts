import type { LabSessionService } from '@/services/contracts';
import { labStages, mockLabService } from '@/services/mock/labService';
import type { CommandResult, FileSystem, TerminalLineKind } from '@/types/lab';
import { looksBinary, NOT_TEXT_MESSAGE, PREVIEW_BYTES, shellQuote } from '@/utils/text-file';

import { errorMessage, LAB_API_URL, LabApiError, labRequest } from './client';

type CreatedLab = { id: string; token: string; cwd: string; fs: FileSystem };
type CommandResponse = {
  lines: { kind: TerminalLineKind; text: string }[];
  cwd: string;
  fs?: FileSystem;
  clear?: boolean;
};

const START_TIMEOUT = 90000;
const DESKTOP_TIMEOUT = 60000;

let active: { id: string; token: string } | null = null;

const failedCommand = (text: string, fs: FileSystem, cwd: string): CommandResult => ({
  lines: [{ kind: 'error', text }],
  fs,
  cwd,
});

function handleError(error: unknown) {
  if (error instanceof LabApiError && error.status === 404) active = null;
  return errorMessage(error);
}

/** The Virtual Lab backed by a real container from the local Lab API. */
export const dockerLabService: LabSessionService = {
  stages: labStages,
  sessionMinutes: 45,
  isSimulated: false,
  createWorkspace: mockLabService.createWorkspace,

  launch({ onStage, simulateFailure, studentKey }) {
    const controller = new AbortController();
    const done = (async () => {
      onStage('preparing');
      if (simulateFailure) {
        await new Promise((resolve) => setTimeout(resolve, 900));
        throw new Error('We could not reach your virtual computer. Check your connection and try again.');
      }
      const lab = await labRequest<CreatedLab>('/v1/labs', {
        method: 'POST',
        body: { kind: 'workspace', studentKey },
        signal: controller.signal,
        timeoutMs: START_TIMEOUT,
      });
      if (controller.signal.aborted) {
        void labRequest(`/v1/labs/${lab.id}`, { method: 'DELETE', token: lab.token }).catch(() => {});
        throw new LabApiError('Cancelled.', 0, 'cancelled');
      }
      active = { id: lab.id, token: lab.token };
      onStage('configuring');
      onStage('connecting');
      onStage('ready');
      return { fs: lab.fs, cwd: lab.cwd };
    })();
    return { done, cancel: () => controller.abort() };
  },

  async runCommand(input, fs, cwd) {
    if (!active) return failedCommand('Your session has ended. Tap End, then start a new lab.', fs, cwd);
    try {
      const result = await labRequest<CommandResponse>(`/v1/labs/${active.id}/commands`, {
        method: 'POST',
        body: { command: input },
        token: active.token,
      });
      return { lines: result.lines, fs: result.fs ?? fs, cwd: result.cwd, clear: result.clear };
    } catch (error) {
      return failedCommand(handleError(error), fs, cwd);
    }
  },

  async createEntry(fs, dir, name, type) {
    if (!active) return { fs, error: 'Your session has ended. Tap End, then start a new lab.' };
    try {
      return await labRequest<{ fs: FileSystem; error: string | null }>(`/v1/labs/${active.id}/files`, {
        method: 'POST',
        body: { dir, name, type },
        token: active.token,
      });
    } catch (error) {
      return { fs, error: handleError(error) };
    }
  },

  async readFile(path) {
    if (looksBinary(path)) return { error: NOT_TEXT_MESSAGE };
    if (!active) return { error: 'Your session has ended.' };
    try {
      // Reads one byte past the limit so a longer file can be flagged as cut off.
      const result = await labRequest<CommandResponse>(`/v1/labs/${active.id}/commands`, {
        method: 'POST',
        body: { command: `head -c ${PREVIEW_BYTES + 1} -- ${shellQuote(path)}` },
        token: active.token,
      });
      if (result.lines.some((l) => l.kind === 'error')) return { error: 'Could not open this file.' };
      const text = result.lines.map((l) => l.text).join('\n');
      if (text.includes('\u0000')) return { error: NOT_TEXT_MESSAGE };
      const truncated = text.length > PREVIEW_BYTES;
      return { text: truncated ? text.slice(0, PREVIEW_BYTES) : text, truncated };
    } catch (error) {
      return { error: handleError(error) };
    }
  },

  async verifyTask(task) {
    if (!active) {
      return { passed: false, title: 'Session ended', message: 'Your virtual computer has ended. Start a new lab and try again.' };
    }
    try {
      return await labRequest(`/v1/labs/${active.id}/verify`, {
        method: 'POST',
        body: { taskId: task.id },
        token: active.token,
      });
    } catch (error) {
      return { passed: false, title: 'Could not check your work', message: handleError(error) };
    }
  },

  async openTerminal() {
    return null;
  },

  async openDesktop() {
    if (!active || !LAB_API_URL) throw new Error('Your session has ended. Tap End, then start a new lab.');
    const { id, token } = active;
    try {
      const { key } = await labRequest<{ key: string }>(`/v1/labs/${id}/desktop`, {
        method: 'POST',
        token,
        timeoutMs: DESKTOP_TIMEOUT,
      });
      return { url: `${LAB_API_URL}/desktop/#lab=${id}&key=${key}`, origin: LAB_API_URL };
    } catch (error) {
      throw new Error(handleError(error));
    }
  },

  async refreshFiles() {
    if (!active) return null;
    const { id, token } = active;
    try {
      const { fs } = await labRequest<{ fs: FileSystem }>(`/v1/labs/${id}/files`, { token });
      return active?.id === id ? fs : null;
    } catch (error) {
      handleError(error);
      return null;
    }
  },

  async endSession() {
    if (!active) return;
    const { id, token } = active;
    active = null;
    await labRequest(`/v1/labs/${id}`, { method: 'DELETE', token }).catch(() => {});
  },
};
