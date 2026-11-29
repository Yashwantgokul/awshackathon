/**
 * Gateway for the live parts of a student's lab: the terminal, the Linux desktop and the live
 * System Design Lab sites.
 *
 * API Gateway and Lambda can't hold a websocket open, so this small service sits behind
 * the load balancer (and CloudFront, on the same address as the web app). It:
 *   - serves the terminal page and the desktop viewer page,
 *   - checks the session key on each websocket against the session record,
 *   - relays the websocket to the student's own Fargate task over the private network,
 *   - passes /live/<id>/... to the test bench machine running that student's system.
 */
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb';
import { timingSafeEqual } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { WebSocket, WebSocketServer } from 'ws';

const { TABLE_NAME, PORT = '8080' } = process.env;
const ROOT = join(import.meta.dirname, 'static');
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const LAB_PORT = 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.map': 'application/json' };
const SOCKET_PATH = /^\/v1\/labs\/([a-f0-9]{24})\/(desktop|terminal)\/socket$/;
const KEY_PROTOCOL = /^key\.([a-f0-9]{64})$/;
const LIVE_PATH = /^\/live\/([a-f0-9]{24})(?:\/|$)/;
const BENCH_PORT = 8787;
// Not passed between the visitor and the live site, in either direction. Cookies are dropped
// because the live site shares the web app's address.
const NOT_FORWARDED = new Set(['connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer', 'transfer-encoding', 'upgrade', 'host', 'cookie', 'set-cookie', 'x-live-key', 'x-design-access', 'x-lab-access']);
// "sandbox" gives the live page its own empty origin, so it can never read the web app's storage,
// even though both are served from one address. Its own API calls then count as cross-origin.
const LIVE_HEADERS = {
  'content-security-policy': "sandbox allow-scripts allow-forms; frame-ancestors 'self'",
  'access-control-allow-origin': '*',
  'access-control-expose-headers': 'x-waiting-room, x-crashed',
  'x-content-type-options': 'nosniff',
  'x-robots-tag': 'noindex',
};

function sameSecret(given, expected) {
  const a = Buffer.from(given ?? '');
  const b = Buffer.from(expected ?? '');
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

function serveStatic(req, res, pathname) {
  let rel = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  if (rel.endsWith('/')) rel += 'index.html';
  const file = join(ROOT, rel);
  if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) return false;
  res.writeHead(200, {
    'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  createReadStream(file).pipe(res);
  return true;
}

const forwardable = (headers) => Object.fromEntries(Object.entries(headers).filter(([name]) => !NOT_FORWARDED.has(name)));

function livePage(res, status, title, body) {
  if (res.headersSent) return res.destroy();
  res.writeHead(status, { ...LIVE_HEADERS, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title}</title><body style="font-family:system-ui;padding:32px;text-align:center;color:#333"><h2>${title}</h2><p>${body}</p></body>`);
}

/** Passes one request to the student's load balancer, through the test bench machine. */
async function serveLive(req, res, id) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { ...LIVE_HEADERS, 'access-control-allow-methods': 'GET,HEAD,POST,PUT,PATCH,DELETE', 'access-control-allow-headers': 'content-type,authorization', 'access-control-max-age': '600' });
    return res.end();
  }
  const route = await record(`LIVE#${id}`, 'ROUTE');
  if (!route || route.expiresAt < Date.now() || !route.privateIp) {
    return livePage(res, 404, 'This live system has ended', 'Start it again from the System Design Lab.');
  }
  const upstream = request(
    { host: route.privateIp, port: BENCH_PORT, method: req.method, path: req.url, headers: { ...forwardable(req.headers), 'x-live-key': route.proxyKey } },
    (up) => {
      res.writeHead(up.statusCode ?? 502, { ...forwardable(up.headers), ...LIVE_HEADERS });
      up.pipe(res);
    },
  );
  const unreachable = () => livePage(res, 502, 'No answer from your system', 'It may have stopped. Start it again from the System Design Lab.');
  upstream.setTimeout(55_000, () => upstream.destroy(new Error('timeout')));
  upstream.on('error', unreachable);
  res.on('close', () => upstream.destroy());
  req.pipe(upstream);
}

const server = createServer((req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://x');
  if (pathname === '/healthz') {
    res.writeHead(200).end('ok');
    return;
  }
  const live = pathname.match(LIVE_PATH);
  if (live) {
    serveLive(req, res, live[1]).catch((error) => {
      console.error('live request failed', error);
      livePage(res, 500, 'Something went wrong', 'Try again in a moment.');
    });
    return;
  }
  if ((pathname.startsWith('/desktop/') || pathname.startsWith('/terminal/')) && serveStatic(req, res, pathname)) return;
  res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
});

/** A record written by the lab or design Lambda. Cached briefly so repeat requests are cheap. */
const cache = new Map();
async function record(pk, sk) {
  const hit = cache.get(pk);
  if (hit && hit.at > Date.now() - 5000) return hit.item;
  const { Item } = await db.send(new GetCommand({ TableName: TABLE_NAME, Key: { pk, sk } }));
  if (cache.size > 5000) cache.clear();
  cache.set(pk, { at: Date.now(), item: Item ?? null });
  return Item ?? null;
}

const wss = new WebSocketServer({
  noServer: true,
  maxPayload: 1024 * 1024,
  // noVNC offers "binary" plus the key; answering "binary" keeps the browser happy.
  handleProtocols: (protocols) => (protocols.has('binary') ? 'binary' : false),
});

function reject(socket, status, text) {
  socket.end(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\n\r\n`);
}

server.on('upgrade', async (req, socket, head) => {
  try {
    const { pathname } = new URL(req.url ?? '/', 'http://x');
    const match = pathname.match(SOCKET_PATH);
    if (!match) return reject(socket, 404, 'Not Found');
    const [, id, kind] = match;
    const offered = String(req.headers['sec-websocket-protocol'] ?? '').split(',').map((p) => p.trim());
    const key = offered.map((p) => p.match(KEY_PROTOCOL)?.[1]).find(Boolean);
    const item = await record(`SESSION#${id}`, 'LAB');
    if (!item || !sameSecret(key, item.token) || item.expiresAt < Date.now() || !item.privateIp) {
      return reject(socket, 401, 'Unauthorized');
    }
    wss.handleUpgrade(req, socket, head, (client) => relay(client, item, kind));
  } catch (error) {
    console.error('upgrade failed', error);
    reject(socket, 500, 'Server Error');
  }
});

/** Pipes frames both ways between the student's browser and their task. */
function relay(client, item, kind) {
  const upstream = new WebSocket(`ws://${item.privateIp}:${LAB_PORT}/${kind}-socket`, { headers: { 'x-session-token': item.token } });
  const queue = [];
  let ping;
  const close = () => {
    clearInterval(ping);
    client.close();
    upstream.close();
  };
  client.on('message', (data, isBinary) => {
    if (upstream.readyState === WebSocket.OPEN) upstream.send(data, { binary: isBinary });
    else if (queue.length < 200) queue.push([data, isBinary]);
  });
  upstream.on('open', () => {
    for (const [data, isBinary] of queue.splice(0)) upstream.send(data, { binary: isBinary });
    // Keeps the connection alive through CloudFront and the load balancer while it is quiet.
    ping = setInterval(() => {
      if (client.readyState === WebSocket.OPEN) client.ping();
      if (upstream.readyState === WebSocket.OPEN) upstream.ping();
    }, 15_000);
  });
  upstream.on('message', (data, isBinary) => client.readyState === WebSocket.OPEN && client.send(data, { binary: isBinary }));
  client.on('close', close);
  client.on('error', close);
  upstream.on('close', close);
  upstream.on('error', close);
}

server.listen(Number(PORT), () => console.log(`Gateway listening on ${PORT}`));
