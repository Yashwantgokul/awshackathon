import type { HuntService } from '@/services/contracts';
import { mockHuntService } from '@/services/mock/huntService';
import type { HuntCommandResult } from '@/types/hunt';

import { api } from './client';
import { cloudLabService, currentLabSession } from './labService';

/** Where each open room is, so the next command starts in the same folder. */
const rooms = new Map<string, { levelId: string; cwd: string }>();

/**
 * Kurinji Key Hunt on the student's own Linux computer. The room is built on the server and the
 * key is checked there, so it is never in the app.
 */
export const cloudHuntService: HuntService = {
  listLevels: mockHuntService.listLevels,

  async openLevel(levelId) {
    // The room lives on the student's computer, so start it (or pick up the one already running).
    if (!currentLabSession()) await cloudLabService.launch({ onStage: () => {} }).done;
    const id = currentLabSession();
    if (!id) throw new Error('Your virtual computer is not running. Please try again.');
    const res = await api('POST', `/lab/sessions/${id}/hunt/open`, { levelId }, 28_000);
    if (res.status === 404 || res.status === 410) {
      throw new Error('Your virtual computer has stopped. Open the room again to start a new one.');
    }
    if (res.status !== 200) throw new Error((res.data.message as string) ?? 'Could not open this room. Please try again.');
    rooms.set(id, { levelId, cwd: '~' });
    return { id, levelId, user: 'student', cwd: '~', sandbox: 'container' as const };
  },

  async runCommand(sessionId, input, hintsUsed) {
    const room = rooms.get(sessionId);
    if (!room) throw new Error('This session has ended. Reopen the room to continue.');
    const res = await api('POST', `/lab/sessions/${sessionId}/hunt/command`, { levelId: room.levelId, command: input, cwd: room.cwd, hintsUsed }, 28_000);
    if (res.status === 404 || res.status === 410) {
      rooms.delete(sessionId);
      throw new Error('This session has ended. Reopen the room to continue.');
    }
    if (res.status !== 200) throw new Error((res.data.message as string) ?? 'That command did not work. Please try again.');
    const result = res.data as HuntCommandResult;
    room.cwd = result.cwd;
    return result;
  },

  async closeLevel(sessionId) {
    rooms.delete(sessionId);
  },
};
