import { API_URL } from '@/auth/config';

/** Thin client for `GET/PUT /me/state` on the EduCloud API. */

const TIMEOUT_MS = 8000;

async function request(token: string, method: 'GET' | 'PUT', body?: unknown): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(`${API_URL}/me/state`, {
      method,
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

/** Returns the saved state, or null if this user has none yet. Throws on network or server errors. */
export async function fetchCloudState(token: string): Promise<Record<string, unknown> | null> {
  const res = await request(token, 'GET');
  if (!res.ok) throw new Error(`Could not load your progress (${res.status})`);
  const data = (await res.json()) as { state: Record<string, unknown> | null };
  return data.state;
}

export async function saveCloudState(token: string, state: Record<string, unknown>): Promise<void> {
  const res = await request(token, 'PUT', state);
  if (!res.ok) throw new Error(`Could not save your progress (${res.status})`);
}
