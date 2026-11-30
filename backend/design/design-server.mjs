/**
 * The System Design test bench's API. Runs on one on-demand EC2 machine (stopped when idle).
 * It reuses the lab's live engine, which runs each student's design as real containers
 * (Postgres, Redis, Nginx, app servers) with a simulated crowd, and redeploys it as they change it.
 *
 *   /v1/design/live...  only the Uptime API calls this, with a shared access token. It takes
 *                       validated choices, never code.
 *   /live/<id>/...      the student's live site. The gateway calls this with that session's own key.
 */
import { spawn } from 'node:child_process';
import { timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';

import { createLiveLab, createLiveRoutes } from './design-live.mjs';

const TOKEN = process.env.DESIGN_ACCESS_TOKEN ?? '';
const PORT = Number(process.env.PORT ?? 8787);
const IDLE_MS = Number(process.env.IDLE_MINUTES ?? 20) * 60_000;
const MAX_CAPTURE = 1024 * 1024;
const MAX_BODY = 8 * 1024;
// Live systems at once. Measured on a t4g.xlarge: with 12, correct designs still passed their check
// with normal response times; with 14 they started failing. Measure again if the machine changes.
const MAX_LIVE = Number(process.env.LAB_LIVE_MAX ?? 12);

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

if (TOKEN.length < 32) {
  console.error('DESIGN_ACCESS_TOKEN must be at least 32 characters');
  process.exit(1);
}

function docker(args, { input = '', timeoutMs = 30000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn('docker', args);
    const chunks = [];
    let size = 0;
    let stderr = '';
    let timedOut = false;
    let overflow = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);
    child.stdout.on('data', (chunk) => {
      if (overflow) return;
      size += chunk.length;
      if (size > MAX_CAPTURE) {
        overflow = true;
        child.kill('SIGKILL');
        return;
      }
      chunks.push(chunk);
    });
    child.stderr.on('data', (chunk) => {
      if (stderr.length < 64 * 1024) stderr += chunk.toString('utf8');
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout: Buffer.concat(chunks).toString('utf8'), stderr, timedOut, overflow });
    });
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

function send(res, status, body) {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > MAX_BODY) {
        reject(new HttpError(413, 'too_large', 'Request is too large.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        const parsed = body ? JSON.parse(body) : {};
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('not an object');
        resolve(parsed);
      } catch {
        reject(new HttpError(400, 'bad_json', 'Invalid JSON.'));
      }
    });
    req.on('error', reject);
  });
}

const tokenBuf = Buffer.from(TOKEN);
const allowed = (req) => {
  const given = Buffer.from(String(req.headers['x-design-access'] ?? ''));
  return given.length === tokenBuf.length && timingSafeEqual(given, tokenBuf);
};

const live = createLiveLab({ docker, HttpError, requireKey: true, maxSessions: MAX_LIVE });
const liveRoutes = createLiveRoutes(live, {
  readJson,
  send,
  HttpError,
  preflight: async () => {
    const engine = await docker(['version', '--format', '{{.Server.Version}}'], { timeoutMs: 8000 });
    if (engine.code !== 0) throw new HttpError(503, 'docker_down', 'The test bench is starting. Try again in a moment.');
    const missing = await live.missingImages();
    if (missing.length) throw new HttpError(503, 'images_missing', 'The test bench is still being set up. Try again in a few minutes.');
  },
});
let lastActivity = Date.now();

const server = createServer(async (req, res) => {
  try {
    const { pathname, search } = new URL(req.url ?? '/', 'http://x');
    // Before the token check: a student's browser has no access token. The session key guards it.
    if (live.serve(req, res, pathname, search)) return undefined;
    if (!allowed(req)) return send(res, 401, { error: 'access_denied', message: 'Access denied.' });
    lastActivity = Date.now();

    if (req.method === 'GET' && pathname === '/health') return send(res, 200, { ok: true });
    if (await liveRoutes(req, res, pathname)) return undefined;
    return send(res, 404, { error: 'not_found', message: 'Not found.' });
  } catch (error) {
    if (error instanceof HttpError) return send(res, error.status, { error: error.code, message: error.message });
    console.error(error);
    return send(res, 500, { error: 'server_error', message: 'Something went wrong.' });
  }
});

// The machine stops itself when nobody has used it for a while, so it only bills while in use.
// A live system ends on its own once nobody is watching it.
setInterval(() => {
  if (live.active()) {
    lastActivity = Date.now();
    return;
  }
  if (Date.now() - lastActivity < IDLE_MS) return;
  console.log('Idle, shutting the machine down');
  spawn('shutdown', ['-h', 'now'], { stdio: 'ignore', detached: true }).unref();
}, 60_000).unref();

await live.cleanup().catch(() => {});
server.listen(PORT, () => console.log(`Design bench listening on ${PORT}`));
