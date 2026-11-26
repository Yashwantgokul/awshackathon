/**
 * Gateway for the live parts of a student's lab: the terminal and the Linux desktop.
 *
 * API Gateway and Lambda can't hold a websocket open, so this small service sits behind
 * the load balancer (and CloudFront, on the same address as the web app). It:
 *   - serves the terminal page and the desktop viewer page,
 *   - checks the session key on each websocket against the session record,
 *   - relays the websocket to the student's own Fargate task over the private network.
 */
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb';
import { timingSafeEqual } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { WebSocket, WebSocketServer } from 'ws';

const { TABLE_NAME, PORT = '8080' } = process.env;
const ROOT = join(import.meta.dirname, 'static');
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const LAB_PORT = 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.map': 'application/json' };
const SOCKET_PATH = /^\/v1\/labs\/([a-f0-9]{24})\/(desktop|terminal)\/socket$/;
const KEY_PROTOCOL = /^key\.([a-f0-9]{64})$/;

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

const server = createServer((req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://x');
  if (pathname === '/healthz') {
    res.writeHead(200).end('ok');
    return;
  }
  if ((pathname.startsWith('/desktop/') || pathname.startsWith('/terminal/')) && serveStatic(req, res, pathname)) return;
  res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
});

/** Session record written by the lab Lambda. Cached briefly so reconnects are cheap. */
const cache = new Map();
async function session(id) {
  const hit = cache.get(id);
  if (hit && hit.at > Date.now() - 5000) return hit.item;
  const { Item } = await db.send(new GetCommand({ TableName: TABLE_NAME, Key: { pk: `SESSION#${id}`, sk: 'LAB' } }));
  cache.set(id, { at: Date.now(), item: Item ?? null });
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
    const item = await session(id);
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
