/**
 * The service under test. Its code is fixed: only the infrastructure around it
 * changes with a student's decisions, so measured differences come from the design.
 */
import { randomBytes } from 'node:crypto';
import http from 'node:http';

import Redis from 'ioredis';
import pg from 'pg';

const { SCENARIO, ROLE = 'api', MODE = 'sync', DB_HOST = 'db', REPLICA_HOST, REDIS_HOST } = process.env;
const PORT = 3000;
const PAYMENT_MS = 100;
const WORKER_CONCURRENCY = 4;
const CACHE_SECONDS = 30;
const QUEUE = 'orders';

const database = (host) =>
  new pg.Pool({ host, user: 'postgres', database: 'postgres', max: 5, statement_timeout: 4000, connectionTimeoutMillis: 3000 });

const primary = database(DB_HOST);
const reader = REPLICA_HOST ? database(REPLICA_HOST) : primary;
primary.on('error', () => {});
if (reader !== primary) reader.on('error', () => {});

const redisOptions = { host: REDIS_HOST, maxRetriesPerRequest: 1, enableOfflineQueue: true };
const redis = REDIS_HOST ? new Redis(redisOptions) : null;
redis?.on('error', () => {});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function reply(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function cached(key, load) {
  if (!redis) return load();
  const hit = await redis.get(key).catch(() => null);
  if (hit) return JSON.parse(hit);
  const value = await load();
  if (value !== null) void redis.set(key, JSON.stringify(value), 'EX', CACHE_SECONDS).catch(() => {});
  return value;
}

async function resolveLink(res, code) {
  const link = await cached(`link:${code}`, async () => {
    const { rows } = await reader.query('SELECT url FROM links WHERE short_code = $1 LIMIT 1', [code]);
    return rows[0]?.url ?? null;
  });
  return link ? reply(res, 200, { url: link }) : reply(res, 404, { error: 'not found' });
}

async function createLink(res) {
  const code = `n${randomBytes(6).toString('hex')}`;
  await primary.query('INSERT INTO links (short_code, url) VALUES ($1, $2)', [code, 'https://example.com/new']);
  return reply(res, 201, { code });
}

async function readFeed(res, user) {
  const id = Number(user);
  const posts = await cached(`feed:${id}`, async () => {
    const authors = Array.from({ length: 10 }, (_, i) => ((id * 7 + i * 13) % 1000) + 1);
    const { rows } = await reader.query(
      'SELECT id, author_id, title FROM posts WHERE author_id = ANY($1) ORDER BY created_at DESC LIMIT 20',
      [authors],
    );
    return rows;
  });
  return reply(res, 200, { count: posts.length });
}

async function createPost(res) {
  const author = Math.floor(Math.random() * 1000) + 1;
  await primary.query('INSERT INTO posts (author_id, title, created_at) VALUES ($1, $2, now())', [author, 'New post']);
  return reply(res, 201, { ok: true });
}

async function placeOrder(res) {
  if (MODE === 'queue') {
    const { rows } = await primary.query("INSERT INTO orders (status) VALUES ('pending') RETURNING id");
    await redis.lpush(QUEUE, rows[0].id);
    return reply(res, 202, { id: rows[0].id, status: 'pending' });
  }
  // The slow payment call happens while the request and its database connection wait.
  const client = await primary.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query("INSERT INTO orders (status) VALUES ('pending') RETURNING id");
    await sleep(PAYMENT_MS);
    await client.query("UPDATE orders SET status = 'paid' WHERE id = $1", [rows[0].id]);
    await client.query('COMMIT');
    return reply(res, 201, { id: rows[0].id, status: 'paid' });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function route(req, res) {
  const { pathname } = new URL(req.url, 'http://app.local');
  if (pathname === '/health') {
    await primary.query('SELECT 1');
    return reply(res, 200, { ok: true });
  }
  if (req.method === 'GET' && SCENARIO === 'url-shortener' && pathname.startsWith('/r/')) {
    return resolveLink(res, pathname.slice(3));
  }
  if (req.method === 'POST' && SCENARIO === 'url-shortener' && pathname === '/shorten') return createLink(res);
  if (req.method === 'GET' && SCENARIO === 'news-feed' && /^\/feed\/\d+$/.test(pathname)) {
    return readFeed(res, pathname.slice(6));
  }
  if (req.method === 'POST' && SCENARIO === 'news-feed' && pathname === '/posts') return createPost(res);
  if (req.method === 'POST' && SCENARIO === 'order-queue' && pathname === '/orders') return placeOrder(res);
  return reply(res, 404, { error: 'not found' });
}

async function workerLoop() {
  const blocking = new Redis(redisOptions);
  blocking.on('error', () => {});
  for (;;) {
    try {
      const item = await blocking.brpop(QUEUE, 1);
      if (!item) continue;
      await sleep(PAYMENT_MS);
      await primary.query("UPDATE orders SET status = 'paid' WHERE id = $1", [item[1]]);
    } catch {
      await sleep(200);
    }
  }
}

if (ROLE === 'worker') {
  for (let i = 0; i < WORKER_CONCURRENCY; i += 1) void workerLoop();
} else {
  http
    .createServer((req, res) => {
      req.resume();
      req.on('end', () => {
        route(req, res).catch(() => reply(res, 503, { error: 'unavailable' }));
      });
    })
    .listen(PORT, '0.0.0.0');
}
