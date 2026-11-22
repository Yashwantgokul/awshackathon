/** Talks to the local Docker Lab API in lab-server/. */
export const LAB_API_URL = process.env.EXPO_PUBLIC_LAB_API_URL?.replace(/\/+$/, '') || null;
const ACCESS_TOKEN = process.env.EXPO_PUBLIC_LAB_ACCESS_TOKEN || '';

export class LabApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'DELETE';
  body?: unknown;
  token?: string;
  signal?: AbortSignal;
  timeoutMs?: number;
};

export async function labRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal, timeoutMs = 20000 } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener('abort', forwardAbort);

  const headers: Record<string, string> = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  if (ACCESS_TOKEN) headers['x-lab-access'] = ACCESS_TOKEN;

  try {
    const response = await fetch(`${LAB_API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new LabApiError(data?.message ?? 'The lab server had a problem. Try again.', response.status, data?.error ?? 'error');
    }
    return data as T;
  } catch (error) {
    if (error instanceof LabApiError) throw error;
    if (signal?.aborted) throw new LabApiError('Cancelled.', 0, 'cancelled');
    const message = __DEV__
      ? 'Could not reach the lab server. Start it with: npm run lab'
      : 'We could not reach your virtual computer. Check your connection and try again.';
    throw new LabApiError(message, 0, 'unreachable');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', forwardAbort);
  }
}

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Try again.';
