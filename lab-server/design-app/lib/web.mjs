/** Small HTTP helpers shared by every role in the System Design Lab app. */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function sendJson(res, status, body, headers = {}) {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers });
  res.end(JSON.stringify(body));
}

export function sendHtml(res, html) {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(200, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
  });
  res.end(html);
}

export function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new HttpError(413, 'That upload is too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export async function readJson(req, limit) {
  const raw = await readBody(req, limit);
  if (!raw.length) return {};
  try {
    const value = JSON.parse(raw.toString('utf8'));
    if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('not an object');
    return value;
  } catch {
    throw new HttpError(400, 'Send a JSON object.');
  }
}

/** Stateless sign-in tokens, so any app server can check them without a shared session store. */
export function signToken(secret, subject, ttlSeconds = 3600) {
  const payload = `${subject}.${Math.floor(Date.now() / 1000) + ttlSeconds}`;
  const mac = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${mac}`;
}

export function readToken(secret, header) {
  const token = String(header ?? '').replace(/^Bearer /, '');
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [subject, expires, mac] = parts;
  const expected = createHmac('sha256', secret).update(`${subject}.${expires}`).digest('base64url');
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (Number(expires) < Date.now() / 1000) return null;
  return subject;
}

/** Deterministic pseudo-random numbers, so every container agrees on the same fake data. */
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

export const pick = (list, random = Math.random) => list[Math.floor(random() * list.length)];

/** True once the visitor has left (closed the page or pressed refresh). */
export const clientGone = (req) => !req.socket || req.socket.destroyed;

export class ClientGone extends Error {}

/**
 * Runs at most `size` expensive jobs at once, like a real server's worker pool. With the
 * defaults it protects the server:
 * - jobs whose visitor has already left are dropped before they start (`dropAbandoned`), so no
 *   CPU is spent on answers nobody will read;
 * - jobs that wait in line longer than `maxWaitMs` are turned away with "503 Server busy";
 * - once `maxQueue` jobs are waiting, new ones are turned away at once.
 * With `maxWaitMs: Infinity, dropAbandoned: false` and no `maxQueue`, the line grows without
 * limit, as on a server with no overload protection.
 */
export function createGate(size, { maxWaitMs = 6000, maxQueue = Infinity, dropAbandoned = true } = {}) {
  let running = 0;
  const waiting = [];
  const next = () => {
    while (running < size && waiting.length) {
      const entry = waiting.shift();
      clearTimeout(entry.timer);
      if (dropAbandoned && clientGone(entry.req)) {
        entry.reject(new ClientGone());
        continue;
      }
      running += 1;
      entry
        .job()
        .then(entry.resolve, entry.reject)
        .finally(() => {
          running -= 1;
          next();
        });
    }
  };
  return (req, job) =>
    new Promise((resolve, reject) => {
      if (waiting.length >= maxQueue) {
        reject(new HttpError(503, 'The server is busy. Please try again in a moment.'));
        return;
      }
      const entry = { req, job, resolve, reject, timer: null };
      if (Number.isFinite(maxWaitMs)) {
        entry.timer = setTimeout(() => {
          const at = waiting.indexOf(entry);
          if (at < 0) return;
          waiting.splice(at, 1);
          reject(new HttpError(503, 'The server is busy. Please refresh and try again.'));
        }, maxWaitMs);
      }
      waiting.push(entry);
      next();
    });
}
