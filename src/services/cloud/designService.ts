import { designScenarios } from '@/data/design-scenarios';
import type { DesignLabService } from '@/services/contracts';
import type { LiveState, LiveTicket } from '@/types/design';

import { api } from './client';

class DesignError extends Error {}

async function call(method: 'GET' | 'POST' | 'DELETE', path: string, body?: unknown, timeoutMs?: number) {
  const res = await api(method, path, body, timeoutMs);
  if (res.status !== 200 && res.status !== 201) throw new DesignError((res.data.message as string) ?? 'The System Design Lab had a problem. Try again.');
  return res.data;
}

/**
 * Runs each student's live system on the AWS test bench (an EC2 machine that wakes on demand),
 * served through CloudFront at the same address as the web app.
 */
export const cloudDesignService: DesignLabService = {
  available: true,
  pollMs: 2000,
  listScenarios: async () => designScenarios,

  async start(scenarioId, _studentKey, decisions) {
    const data = await call('POST', '/design/live', { scenarioId, decisions });
    return { id: data.id as string, token: '' } satisfies LiveTicket;
  },

  state: async (ticket) => (await call('GET', `/design/live/${ticket.id}`, undefined, 25_000)) as LiveState,
  apply: async (ticket, decisions) => (await call('POST', `/design/live/${ticket.id}/design`, { decisions }, 25_000)) as LiveState,
  traffic: async (ticket, level) => (await call('POST', `/design/live/${ticket.id}/traffic`, { level }, 25_000)) as LiveState,
  check: async (ticket) => (await call('POST', `/design/live/${ticket.id}/check`, {}, 25_000)) as LiveState,

  async stop(ticket) {
    await api('DELETE', `/design/live/${ticket.id}`).catch(() => {});
  },

  // The cloud API returns the full CloudFront address.
  liveUrl: (state) => state.url,
};
