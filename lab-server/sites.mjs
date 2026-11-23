/**
 * Local stand-in for the AWS deploy path: start, upload with a signed URL,
 * commit. Published sites are served from a separate origin on their own port.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync, appendFileSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

import { CONTENT_TYPES, contentProblem, extensionOf, manifestProblem, phishingReasons, SITE_LIMITS, siteNameProblem } from './sites-rules.mjs';

const DATA_DIR = process.env.LAB_SITES_DIR ?? path.join(import.meta.dirname, '.sites-data');
const PUBLIC_PORT = Number(process.env.LAB_SITES_PORT ?? 8790);
const PUBLIC_HOST = process.env.LAB_SITES_HOST ?? '127.0.0.1';
const SITES_DOMAIN = (process.env.LAB_SITES_DOMAIN ?? `localhost:${PUBLIC_PORT}`).toLowerCase();
const STAGING_MS = 10 * 60 * 1000;
const MAX_REPORT = 2048;

const SITE_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: https:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const BADGE = `<div style="all:initial;display:block;padding:10px;text-align:center;font:12px system-ui,sans-serif;color:#5f5e66;background:#f3f3f2">Student project on EduCloud &middot; <a href="/__report" style="color:#5f5e66;text-decoration:underline">Report</a></div>`;

const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const today = () => new Date().toISOString().slice(0, 10);

export function createSitesService({ HttpError, readJson, send }) {
  const statePath = path.join(DATA_DIR, 'state.json');
  const signingKey = randomBytes(32);
  const pending = new Map();
  let state = { owners: {}, sites: {} };
  let publicServer = null;

  const siteDir = (name) => path.join(DATA_DIR, 'sites', name);
  const siteUrl = (name) => `http://${name}.${SITES_DOMAIN}/`;

  function persist() {
    mkdirSync(DATA_DIR, { recursive: true });
    const temp = `${statePath}.${randomBytes(4).toString('hex')}`;
    writeFileSync(temp, JSON.stringify(state));
    renameSync(temp, statePath);
  }

  function ownerFor(req) {
    const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
    if (!/^[a-f0-9]{64}$/.test(token)) return null;
    const hash = sha256(token);
    return state.owners[hash] ? { hash, record: state.owners[hash] } : null;
  }

  function requireOwner(req) {
    const owner = ownerFor(req);
    if (!owner) throw new HttpError(401, 'not_signed_in', 'Publish a site first.');
    return owner;
  }

  function ownedSite(owner, name) {
    const site = state.sites[name];
    if (!site || site.owner !== owner.hash) throw new HttpError(404, 'no_site', 'This site was not found.');
    return site;
  }

  const describe = (name, site) => ({
    siteId: name,
    url: siteUrl(name),
    status: site.status,
    liveVersion: site.liveVersion,
    versions: [...site.versions].reverse(),
  });

  const signature = (deployId, file, expires) => createHmac('sha256', signingKey).update(`${deployId}\n${file}\n${expires}`).digest('hex');

  function dropPending(deployId) {
    pending.delete(deployId);
    rmSync(path.join(DATA_DIR, 'staging', deployId), { recursive: true, force: true });
  }

  async function start(req) {
    const body = await readJson(req);
    const nameProblem = siteNameProblem(body.siteName);
    if (nameProblem) throw new HttpError(400, 'bad_site_name', nameProblem);
    const listProblem = manifestProblem(body.files);
    if (listProblem) throw new HttpError(400, 'bad_files', listProblem);

    let owner = ownerFor(req);
    let ownerToken;
    const existing = state.sites[body.siteName];
    if (existing && existing.owner !== owner?.hash) throw new HttpError(409, 'site_taken', 'That site name is taken. Try another.');
    if (owner) {
      const used = owner.record.day === today() ? owner.record.deploys : 0;
      if (used >= SITE_LIMITS.deploysPerDay) throw new HttpError(429, 'deploy_limit', 'You have reached 10 deploys today. Try again tomorrow.');
    } else {
      ownerToken = randomBytes(32).toString('hex');
      owner = { hash: sha256(ownerToken), record: { day: today(), deploys: 0 } };
      state.owners[owner.hash] = owner.record;
      persist();
    }

    // One deploy at a time per student.
    for (const [id, deploy] of pending) if (deploy.owner === owner.hash) dropPending(id);
    const deployId = randomBytes(12).toString('hex');
    const expires = Date.now() + STAGING_MS;
    mkdirSync(path.join(DATA_DIR, 'staging', deployId), { recursive: true });
    pending.set(deployId, {
      owner: owner.hash,
      siteName: body.siteName,
      expires,
      files: new Map(body.files.map((f) => [f.path, { size: f.size, received: false }])),
    });
    const host = req.headers.host;
    return {
      deployId,
      ownerToken,
      uploads: body.files.map((f) => ({
        path: f.path,
        url: `http://${host}/sites/uploads/${deployId}/${encodeURIComponent(f.path)}?expires=${expires}&sig=${signature(deployId, f.path, expires)}`,
      })),
    };
  }

  /** The signed URL is the permission, as with an S3 presigned upload. */
  function upload(req, res, deployId, encodedPath, query) {
    let filePath;
    try {
      filePath = decodeURIComponent(encodedPath);
    } catch {
      throw new HttpError(400, 'bad_path', 'Invalid path.');
    }
    const deploy = pending.get(deployId);
    const file = deploy?.files.get(filePath);
    const expires = Number(query.get('expires'));
    const supplied = Buffer.from(query.get('sig') ?? '');
    const expected = Buffer.from(file ? signature(deployId, filePath, expires) : '');
    const valid = !!file && expires === deploy.expires && Date.now() < expires && supplied.length === expected.length && timingSafeEqual(supplied, expected);
    if (!valid) throw new HttpError(403, 'bad_signature', 'This upload link is not valid.');

    return new Promise((resolve, reject) => {
      const chunks = [];
      let size = 0;
      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > file.size) {
          // Keep reading and discarding, so the client receives this error.
          chunks.length = 0;
          reject(new HttpError(413, 'too_large', 'File is larger than declared.'));
          return;
        }
        chunks.push(chunk);
      });
      req.on('error', reject);
      req.on('end', () => {
        if (size > file.size) return;
        if (size !== file.size) {
          reject(new HttpError(400, 'size_mismatch', 'File size does not match.'));
          return;
        }
        const target = path.join(DATA_DIR, 'staging', deployId, filePath);
        mkdirSync(path.dirname(target), { recursive: true });
        writeFileSync(target, Buffer.concat(chunks));
        file.received = true;
        send(res, 200, { ok: true });
        resolve();
      });
    });
  }

  function makeLive(name, version) {
    const dir = siteDir(name);
    const temp = path.join(dir, `live-${randomBytes(4).toString('hex')}`);
    cpSync(path.join(dir, 'versions', String(version)), temp, { recursive: true });
    rmSync(path.join(dir, 'live'), { recursive: true, force: true });
    renameSync(temp, path.join(dir, 'live'));
  }

  async function commit(req) {
    const owner = requireOwner(req);
    const { deployId } = await readJson(req);
    const deploy = typeof deployId === 'string' ? pending.get(deployId) : null;
    if (!deploy || deploy.owner !== owner.hash || Date.now() >= deploy.expires) throw new HttpError(404, 'no_deploy', 'This deploy expired. Try again.');
    const staging = path.join(DATA_DIR, 'staging', deployId);
    let size = 0;
    const html = [];
    for (const [filePath, file] of deploy.files) {
      if (!file.received) throw new HttpError(400, 'missing_file', `"${filePath}" was not uploaded.`);
      const buffer = readFileSync(path.join(staging, filePath));
      const problem = contentProblem(filePath, buffer);
      if (problem) {
        dropPending(deployId);
        throw new HttpError(400, 'bad_content', problem);
      }
      size += buffer.length;
      if (extensionOf(filePath) === '.html') html.push(buffer.toString('utf8'));
    }

    const name = deploy.siteName;
    const taken = state.sites[name];
    if (taken && taken.owner !== owner.hash) {
      dropPending(deployId);
      throw new HttpError(409, 'site_taken', 'That site name is taken. Try another.');
    }
    const site = taken ?? { owner: owner.hash, status: 'offline', liveVersion: null, versions: [], createdAt: Date.now() };
    const reasons = phishingReasons(html);
    const version = (site.versions.at(-1)?.version ?? 0) + 1;
    const versionDir = path.join(siteDir(name), 'versions', String(version));
    mkdirSync(path.dirname(versionDir), { recursive: true });
    cpSync(staging, versionDir, { recursive: true });
    const held = reasons.length > 0;
    site.versions.push({ version, fileCount: deploy.files.size, sizeBytes: size, deployedAt: Date.now(), status: held ? 'held' : 'published', reasons });
    if (held) {
      if (site.liveVersion === null) site.status = 'held';
    } else {
      makeLive(name, version);
      site.liveVersion = version;
      site.status = 'live';
    }
    state.sites[name] = site;
    owner.record.deploys = (owner.record.day === today() ? owner.record.deploys : 0) + 1;
    owner.record.day = today();
    persist();
    dropPending(deployId);
    return { siteId: name, url: siteUrl(name), version, status: held ? 'held' : 'live', reasons };
  }

  /** Handles one API request. Returns false if the path is not a sites route. */
  async function handleApi(req, res, pathname) {
    if (!pathname.startsWith('/sites')) return false;
    if (req.method === 'POST' && pathname === '/sites/deploy/start') {
      send(res, 200, await start(req));
      return true;
    }
    if (req.method === 'POST' && pathname === '/sites/deploy/commit') {
      send(res, 200, await commit(req));
      return true;
    }
    if (req.method === 'GET' && pathname === '/sites') {
      const owner = ownerFor(req);
      const sites = owner ? Object.entries(state.sites).filter(([, site]) => site.owner === owner.hash).map(([name, site]) => describe(name, site)) : [];
      send(res, 200, { sites });
      return true;
    }
    const match = pathname.match(/^\/sites\/([a-z0-9-]{3,30})(\/rollback)?$/);
    if (!match) {
      send(res, 404, { error: 'not_found', message: 'Not found.' });
      return true;
    }
    const owner = requireOwner(req);
    const site = ownedSite(owner, match[1]);
    if (req.method === 'POST' && match[2]) {
      const { version } = await readJson(req);
      const target = site.versions.find((v) => v.version === version);
      if (!target || target.status !== 'published') throw new HttpError(400, 'bad_version', 'That version cannot be made live.');
      makeLive(match[1], version);
      site.liveVersion = version;
      site.status = 'live';
      persist();
      send(res, 200, describe(match[1], site));
      return true;
    }
    if (req.method === 'DELETE' && !match[2]) {
      rmSync(path.join(siteDir(match[1]), 'live'), { recursive: true, force: true });
      site.liveVersion = null;
      site.status = 'offline';
      persist();
      send(res, 200, { ok: true });
      return true;
    }
    send(res, 405, { error: 'method_not_allowed', message: 'Method not allowed.' });
    return true;
  }

  function handleUpload(req, res, pathname, query) {
    const match = pathname.match(/^\/sites\/uploads\/([a-f0-9]{24})\/(.+)$/);
    if (!match || req.method !== 'PUT') return null;
    return upload(req, res, match[1], match[2], query);
  }

  const siteHeaders = (type, csp = SITE_CSP) => ({
    'content-type': type,
    'content-security-policy': csp,
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    // Browsers must recheck, so unpublishing and takedowns apply immediately.
    'cache-control': 'no-cache',
  });

  function notFound(res) {
    res.writeHead(404, siteHeaders('text/plain; charset=utf-8'));
    res.end('This page does not exist.');
  }

  const REPORT_CSP = "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

  function reportPage(res, name, done) {
    const body = done
      ? '<h1>Thank you</h1><p>Our team will review this site.</p>'
      : `<h1>Report this site</h1><p>${name}.${SITES_DOMAIN.split(':')[0]}</p><form method="post"><label for="r">What is wrong?</label><textarea id="r" name="reason" maxlength="500" required rows="5"></textarea><button>Send report</button></form>`;
    res.writeHead(200, { ...siteHeaders('text/html; charset=utf-8', REPORT_CSP), 'cache-control': 'no-store' });
    res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Report a site</title><style>body{font:16px system-ui,sans-serif;max-width:480px;margin:32px auto;padding:0 18px;color:#1e1e22}textarea{display:block;width:100%;box-sizing:border-box;margin:8px 0 14px;padding:10px;font:inherit}button{padding:12px 20px;border:0;border-radius:22px;background:#222226;color:#fff;font:inherit}</style>${body}`);
  }

  function handleReport(req, res, name) {
    if (req.method === 'GET') return reportPage(res, name, false);
    if (req.method !== 'POST') return notFound(res);
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > MAX_REPORT) req.destroy();
    });
    req.on('end', () => {
      const reason = new URLSearchParams(body).get('reason')?.trim().slice(0, 500);
      if (reason) {
        mkdirSync(DATA_DIR, { recursive: true });
        appendFileSync(path.join(DATA_DIR, 'reports.jsonl'), `${JSON.stringify({ site: name, reason, at: new Date().toISOString() })}\n`);
      }
      reportPage(res, name, true);
    });
    return undefined;
  }

  function servePublic(req, res) {
    const host = (req.headers.host ?? '').toLowerCase();
    const suffix = `.${SITES_DOMAIN}`;
    const name = host.endsWith(suffix) ? host.slice(0, -suffix.length) : '';
    const site = state.sites[name];
    if (!site || site.status !== 'live') return notFound(res);
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://site.local').pathname);
    } catch {
      return notFound(res);
    }
    if (pathname === '/__report') return handleReport(req, res, name);
    if (req.method !== 'GET' && req.method !== 'HEAD') return notFound(res);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const type = CONTENT_TYPES[extensionOf(relative)];
    const root = path.join(siteDir(name), 'live');
    const file = path.resolve(root, relative);
    if (!type || !file.startsWith(`${root}${path.sep}`) || !existsSync(file) || !statSync(file).isFile()) return notFound(res);
    let body = readFileSync(file);
    if (extensionOf(relative) === '.html') {
      const page = body.toString('utf8');
      const at = page.toLowerCase().lastIndexOf('</body>');
      body = Buffer.from(at >= 0 ? `${page.slice(0, at)}${BADGE}${page.slice(at)}` : `${page}${BADGE}`);
    }
    res.writeHead(200, siteHeaders(type));
    res.end(req.method === 'HEAD' ? undefined : body);
    return undefined;
  }

  function startPublic() {
    if (existsSync(statePath)) state = JSON.parse(readFileSync(statePath, 'utf8'));
    rmSync(path.join(DATA_DIR, 'staging'), { recursive: true, force: true });
    setInterval(() => {
      for (const [id, deploy] of pending) if (Date.now() >= deploy.expires) dropPending(id);
    }, 60000).unref();
    publicServer = createServer((req, res) => {
      try {
        servePublic(req, res);
      } catch (error) {
        console.error('[sites] failed to serve a page', error);
        if (!res.headersSent) res.writeHead(500);
        res.end();
      }
    });
    publicServer.on('error', (error) => console.error(`[sites] could not start: ${error.message}`));
    publicServer.listen(PUBLIC_PORT, PUBLIC_HOST, () => console.log(`[sites] Student sites on http://*.${SITES_DOMAIN}`));
  }

  return { handleApi, handleUpload, startPublic, stop: () => publicServer?.close() };
}
