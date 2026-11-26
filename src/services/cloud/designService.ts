import { designScenarios } from '@/data/design-scenarios';
import type { DesignLabService } from '@/services/contracts';
import type { DesignRunState, DesignRunTicket } from '@/types/design';

import { api } from './client';

class DesignError extends Error {}

/**
 * Runs designs on the AWS test bench: real Postgres, Redis, Nginx and app containers, load-tested
 * with k6. The bench wakes on demand, so a run may spend a minute or two "provisioning".
 */
export const cloudDesignService: DesignLabService = {
  available: true,
  listScenarios: async () => designScenarios,

  async startRun(scenarioId, decisions) {
    const res = await api('POST', '/design/runs', { scenarioId, decisions });
    if (res.status !== 200) throw new DesignError((res.data.message as string) ?? 'Could not start this run. Please try again.');
    return { id: res.data.id as string, token: '' } satisfies DesignRunTicket;
  },

  async getRun(ticket) {
    const res = await api('GET', `/design/runs/${ticket.id}`, undefined, 25_000);
    if (res.status !== 200) throw new DesignError((res.data.message as string) ?? 'This run is no longer available.');
    return res.data as DesignRunState;
  },

  async cancelRun(ticket) {
    await api('DELETE', `/design/runs/${ticket.id}`).catch(() => {});
  },
};
