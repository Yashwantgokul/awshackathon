/** The student's shareable profile card links (`/me/card`). Signed-in students only. */
import { api } from './client';

export interface CardLinks {
  /** A saved picture in S3. Changes only when the student updates it. */
  staticUrl: string;
  /** Drawn from the latest saved progress each time it loads. */
  liveUrl: string;
  updatedAt: number;
}

async function call(method: 'GET' | 'POST' | 'DELETE'): Promise<CardLinks | null> {
  // A browser hides the API's "Not Found" for an address it does not have, so a card service that
  // is not deployed looks the same as a dropped connection.
  const res = await api(method, '/me/card').catch((e: Error) => {
    if (e.message.startsWith('Your sign-in')) throw e;
    throw new Error('Card links are not available yet. If they worked before, check your connection.');
  });
  if (res.status === 404) throw new Error('Card links are not available yet.');
  if (res.status !== 200) throw new Error((res.data.message as string) ?? 'Something went wrong. Please try again.');
  return (res.data.card as CardLinks | null) ?? null;
}

export const cardService = {
  get: () => call('GET'),
  /** Creates the links the first time, and saves a fresh static card every time. */
  publish: () => call('POST'),
  remove: () => call('DELETE'),
};
