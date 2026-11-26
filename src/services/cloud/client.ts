import { API_URL } from '@/auth/config';

/** Shared by the cloud services: calls the Uptime API with the signed-in student's token. */
type TokenProvider = () => Promise<string | null>;
let getToken: TokenProvider = async () => null;

export function setTokenProvider(provider: TokenProvider) {
  getToken = provider;
}

export async function api(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  body?: unknown,
  timeoutMs = 20_000,
): Promise<{ status: number; data: Record<string, any> }> {
  const token = await getToken();
  if (!token) throw new Error('Your sign-in has expired. Please sign in again.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, any>;
    return { status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}
