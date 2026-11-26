import { designScenarios } from '@/data/design-scenarios';
import type { DesignLabService } from '@/services/contracts';
import type { DesignRunState, DesignRunTicket } from '@/types/design';

import { LAB_API_URL, labRequest } from './client';

const NOT_CONNECTED = 'The System Design Lab needs the Lab API. Start it with: npm run lab';

/** Deploys designs through the Lab API. Without it, no results are invented. */
export const dockerDesignService: DesignLabService = {
  available: !!LAB_API_URL,
  listScenarios: async () => designScenarios,

  async startRun(scenarioId, decisions, studentKey) {
    if (!LAB_API_URL) throw new Error(NOT_CONNECTED);
    return labRequest<DesignRunTicket>('/v1/design/runs', {
      method: 'POST',
      body: { scenarioId, decisions, studentKey },
    });
  },

  getRun(ticket) {
    return labRequest<DesignRunState>(`/v1/design/runs/${ticket.id}`, { token: ticket.token, timeoutMs: 8000 });
  },

  async cancelRun(ticket) {
    await labRequest(`/v1/design/runs/${ticket.id}`, { method: 'DELETE', token: ticket.token }).catch(() => {});
  },
};
