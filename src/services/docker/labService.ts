import type { LabSessionService } from '@/services/contracts';
import { labStages, mockLabService } from '@/services/mock/labService';
import type { CommandResult, FileSystem, TerminalLineKind } from '@/types/lab';

import { errorMessage, LabApiError, labRequest } from './client';

type CreatedLab = { id: string; token: string; cwd: string; fs: FileSystem };
type CommandResponse = {
  lines: { kind: TerminalLineKind; text: string }[];
  cwd: string;
  fs?: FileSystem;
  clear?: boolean;
};

const START_TIMEOUT = 90000;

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

  async endSession() {
    if (!active) return;
    const { id, token } = active;
    active = null;
    await labRequest(`/v1/labs/${id}`, { method: 'DELETE', token }).catch(() => {});
  },
};
