import { designScenarios } from '@/data/design-scenarios';
import type { DesignLabService } from '@/services/contracts';
import type { LiveState, LiveTicket } from '@/types/design';

import { LAB_API_URL, labRequest } from './client';

const NOT_CONNECTED = 'The System Design Lab needs the Lab API. Start it with: npm run lab';
const path = (ticket: LiveTicket, action = '') => `/v1/design/live/${ticket.id}${action}`;

/** Runs each student's live system on this machine's Docker, through the Lab API. */
export const dockerDesignService: DesignLabService = {
  available: !!LAB_API_URL,
  pollMs: 1000,
  listScenarios: async () => designScenarios,

  async start(scenarioId, studentKey, decisions) {
    if (!LAB_API_URL) throw new Error(NOT_CONNECTED);
    const ticket = await labRequest<LiveTicket>('/v1/design/live', { method: 'POST', body: { scenarioId, studentKey, decisions } });
    return { id: ticket.id, token: ticket.token };
  },

  state: (ticket) => labRequest<LiveState>(path(ticket), { token: ticket.token, timeoutMs: 8000 }),
  apply: (ticket, decisions) => labRequest<LiveState>(path(ticket, '/design'), { method: 'POST', token: ticket.token, body: { decisions } }),
  traffic: (ticket, level) => labRequest<LiveState>(path(ticket, '/traffic'), { method: 'POST', token: ticket.token, body: { level } }),
  check: (ticket) => labRequest<LiveState>(path(ticket, '/check'), { method: 'POST', token: ticket.token, body: {} }),

  async stop(ticket) {
    await labRequest(path(ticket), { method: 'DELETE', token: ticket.token }).catch(() => {});
  },

  liveUrl: (state) => `${LAB_API_URL ?? ''}${state.url}`,
};
