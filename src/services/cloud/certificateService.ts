/** Registers a certificate with Uptime so its QR code can be checked by anyone (`/me/certificate`). */
import { API_URL } from '@/auth/config';

import { api } from './client';

export interface IssuedCertificate {
  id: string;
  /** The public page the QR code opens. */
  url: string;
  issuedAt: number;
}

export const verifyUrl = (id: string) => `${API_URL}/verify/${id}`;

/** The server checks the student really finished it, then returns the same ID every time. */
export async function issueCertificate(kind: 'lesson' | 'course', id: string): Promise<IssuedCertificate> {
  const res = await api('POST', '/me/certificate', { kind, id }).catch((e: Error) => {
    if (e.message.startsWith('Your sign-in')) throw e;
    throw new Error('Could not reach Uptime to verify this certificate. Check your connection and try again.');
  });
  if (res.status === 404) throw new Error('Certificate verification is not available yet.');
  if (res.status !== 200) throw new Error((res.data.message as string) ?? 'Could not verify this certificate.');
  const c = res.data.certificate as { id: string; issuedAt: number };
  return { id: c.id, url: verifyUrl(c.id), issuedAt: c.issuedAt };
}
