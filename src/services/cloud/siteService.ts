import { API_URL } from '@/auth/config';
import type { SiteDeployService } from '@/services/contracts';
import { toBytes, upload } from '@/services/docker/siteService';
import type { DeployedSite, DeployResult } from '@/types/web-lab';

import { api } from './client';

class SiteError extends Error {}

/** Throws the server's plain-language message, so the deploy sheet can show it. */
function check<T>(res: { status: number; data: Record<string, any> }): T {
  if (res.status !== 200) throw new SiteError((res.data.message as string) ?? 'Something went wrong. Please try again.');
  return res.data as T;
}

/**
 * Publishes student websites to S3 + CloudFront through the Uptime API:
 * start (signed upload URLs), upload straight to S3, then commit.
 */
export const cloudSiteService: SiteDeployService = {
  available: !!API_URL,

  async deploy(siteName, files, onStage) {
    onStage('upload');
    const prepared = files.map((file) => ({ file, bytes: toBytes(file) }));
    const started = check<{ deployId: string; uploads: { path: string; url: string; contentType: string }[] }>(
      await api('POST', '/sites/deploy/start', {
        siteName,
        files: prepared.map(({ file, bytes }) => ({ path: file.path, contentType: file.contentType, size: bytes.length })),
      }),
    );
    for (const { file, bytes } of prepared) {
      const target = started.uploads.find((u) => u.path === file.path);
      if (!target) throw new SiteError('The upload could not start.');
      await upload(target.url, target.contentType, bytes);
    }
    onStage('check');
    return check<DeployResult>(await api('POST', '/sites/deploy/commit', { deployId: started.deployId }, 60_000));
  },

  async listSites() {
    return check<{ sites: DeployedSite[] }>(await api('GET', '/sites')).sites;
  },

  async rollback(siteId, version) {
    return check<DeployedSite>(await api('POST', `/sites/${siteId}/rollback`, { version }, 60_000));
  },

  async unpublish(siteId) {
    check(await api('DELETE', `/sites/${siteId}`, undefined, 60_000));
  },
};
