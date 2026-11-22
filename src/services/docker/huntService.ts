import type { HuntService } from '@/services/contracts';
import { mockHuntService } from '@/services/mock/huntService';
import { displayCwd } from '@/services/mock/huntShell';
import type { HuntCommandResult } from '@/types/hunt';

import { labRequest } from './client';

type CreatedLab = { id: string; token: string; cwd: string };

const START_TIMEOUT = 90000;
const tokens = new Map<string, string>();

/** Kurinji Key Hunt rooms running in real containers. The key stays on the server. */
export const dockerHuntService: HuntService = {
  listLevels: mockHuntService.listLevels,

  async openLevel(levelId, studentKey) {
    const lab = await labRequest<CreatedLab>('/v1/labs', {
      method: 'POST',
      body: { kind: 'hunt', levelId, studentKey },
      timeoutMs: START_TIMEOUT,
    });
    tokens.set(lab.id, lab.token);
    return { id: lab.id, levelId, user: 'student', cwd: displayCwd(lab.cwd), sandbox: 'container' };
  },

  async runCommand(sessionId, input, hintsUsed) {
    const token = tokens.get(sessionId);
    if (!token) throw new Error('This session has ended. Reopen the room to continue.');
    const result = await labRequest<HuntCommandResult>(`/v1/labs/${sessionId}/commands`, {
      method: 'POST',
      body: { command: input, hintsUsed },
      token,
    });
    return { ...result, cwd: displayCwd(result.cwd) };
  },

  async closeLevel(sessionId) {
    const token = tokens.get(sessionId);
    if (!token) return;
    tokens.delete(sessionId);
    await labRequest(`/v1/labs/${sessionId}`, { method: 'DELETE', token }).catch(() => {});
  },
};
