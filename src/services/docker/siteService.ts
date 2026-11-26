import type { SiteDeployService } from '@/services/contracts';
import { loadSiteToken, saveSiteToken } from '@/services/local/code-storage';
import type { DeployedSite, DeployFile, DeployResult } from '@/types/web-lab';

import { LAB_API_URL, LabApiError, labRequest } from './client';

type DeployStart = { deployId: string; ownerToken?: string; uploads: { path: string; url: string }[] };

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function base64ToBytes(text: string) {
  const clean = text.replace(/[^A-Za-z0-9+/]/g, '');
  const bytes = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let buffer = 0;
  let bits = 0;
  let index = 0;
  for (let i = 0; i < clean.length; i += 1) {
    buffer = (buffer << 6) | BASE64.indexOf(clean[i]);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[index] = (buffer >> bits) & 0xff;
      index += 1;
      buffer &= (1 << bits) - 1;
    }
  }
  return bytes;
}

export const toBytes = (file: DeployFile) => (file.encoding === 'base64' ? base64ToBytes(file.body) : new TextEncoder().encode(file.body));

export async function upload(url: string, contentType: string, bytes: Uint8Array) {
  const body = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  let response: Response;
  try {
    response = await fetch(url, { method: 'PUT', headers: { 'content-type': contentType }, body });
  } catch {
    throw new LabApiError('Your files could not be uploaded. Check your connection and try again.', 0, 'upload_failed');
  }
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new LabApiError(data?.message ?? 'Your files could not be uploaded.', response.status, data?.error ?? 'upload_failed');
  }
}

/** Publishes through the local Lab API, using the same three steps as AWS. */
export const dockerSiteService: SiteDeployService = {
  available: !!LAB_API_URL,

  async deploy(siteName, files, onStage) {
    onStage('upload');
    const prepared = files.map((file) => ({ file, bytes: toBytes(file) }));
    let token = (await loadSiteToken()) ?? undefined;
    const started = await labRequest<DeployStart>('/sites/deploy/start', {
      method: 'POST',
      token,
      body: { siteName, files: prepared.map(({ file, bytes }) => ({ path: file.path, contentType: file.contentType, size: bytes.length })) },
    });
    if (started.ownerToken) {
      token = started.ownerToken;
      await saveSiteToken(token);
    }
    for (const { file, bytes } of prepared) {
      const target = started.uploads.find((u) => u.path === file.path);
      if (!target) throw new LabApiError('The upload could not start.', 0, 'upload_failed');
      await upload(target.url, file.contentType, bytes);
    }
    onStage('check');
    return labRequest<DeployResult>('/sites/deploy/commit', { method: 'POST', token, body: { deployId: started.deployId } });
  },

  async listSites() {
    const token = await loadSiteToken();
    if (!token) return [];
    const { sites } = await labRequest<{ sites: DeployedSite[] }>('/sites', { token });
    return sites;
  },

  async rollback(siteId, version) {
    const token = (await loadSiteToken()) ?? undefined;
    return labRequest<DeployedSite>(`/sites/${siteId}/rollback`, { method: 'POST', token, body: { version } });
  },

  async unpublish(siteId) {
    const token = (await loadSiteToken()) ?? undefined;
    await labRequest(`/sites/${siteId}`, { method: 'DELETE', token });
  },
};
