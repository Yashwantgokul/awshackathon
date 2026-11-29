/**
 * The crowd: simulated people using the student's live system, plus the measurements the lab shows.
 *
 * Each scenario writes one person's visit (a "journey"). This file brings people in at the
 * traffic level the student picked, gives them human patience (they refresh when a page hangs,
 * wait in a waiting room, give up after a few tries), and counts what actually happened.
 * Nothing here is invented: every number comes from real requests to the student's system
 * or from its real database and cache.
 */
import http from 'node:http';

import Redis from 'ioredis';

import { pool } from './stores.mjs';
import { sleep } from './web.mjs';

const env = process.env;
const TARGET = { host: env.TARGET_HOST ?? 'proxy', port: Number(env.TARGET_PORT ?? 8080) };
const SERIES_SECONDS = 90;
const MAX_INFLIGHT = Number(env.CROWD_MAX_INFLIGHT ?? 900);
const RECENT_MS = 15000;

const agent = new http.Agent({ keepAlive: true, maxSockets: 700, maxFreeSockets: 64, keepAliveMsecs: 5000 });

class GaveUp extends Error {}

function newBucket(t) {
  return { t, arrivals: 0, good: 0, slow: 0, failed: 0, requests: 0, ok: 0, errors: 0, timeouts: 0, queued: 0, limited: 0, refreshes: 0, crashed: 0, durations: [] };
}

/** A second counts as "site down" when most answers were the load balancer's crash page. */
const wasDown = (b) => b.crashed > 0 && b.crashed >= b.ok;

function percentile(sorted, p) {
  if (!sorted.length) return null;
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

/** One HTTP request with a hard timeout. Resolves with the status, headers and (small) body. */
export function call(method, path, { body, headers = {}, timeoutMs = 4000, host = TARGET.host, port = TARGET.port } = {}) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const payload = body === undefined ? null : Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body));
    const req = http.request(
      {
        host,
        port,
        method,
        path,
        agent,
        headers: {
          ...(payload ? { 'content-type': Buffer.isBuffer(body) ? 'application/octet-stream' : 'application/json', 'content-length': payload.length } : {}),
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        let size = 0;
        res.on('data', (c) => {
          size += c.length;
          if (size <= 256 * 1024) chunks.push(c);
        });
        res.on('end', () => {
          clearTimeout(timer);
          const raw = Buffer.concat(chunks);
          let json = null;
          if ((res.headers['content-type'] ?? '').includes('json')) {
            try {
              json = JSON.parse(raw.toString('utf8'));
            } catch {
              json = null;
            }
          }
          resolve({ status: res.statusCode ?? 0, headers: res.headers, json, ms: Date.now() - started });
        });
        res.on('error', (e) => {
          clearTimeout(timer);
          reject(e);
        });
      },
    );
    const timer = setTimeout(() => req.destroy(Object.assign(new Error('timeout'), { code: 'TIMEOUT' })), timeoutMs);
    req.on('error', (e) => {
      clearTimeout(timer);
      reject(e);
    });
    if (payload) req.write(payload);
    req.end();
  });
}

export function startCrowd(scenario) {
  const spec = scenario.crowd;
  const rates = JSON.parse(env.RATES ?? '{"calm":2,"busy":10,"peak":40}');
  const state = {
    level: 'off',
    levelSince: Date.now(),
    inflight: 0,
    buckets: [],
    recent: [],
    check: { status: 'idle' },
    db: null,
    cache: null,
    truth: null,
    notes: {},
  };
  const checkWindow = { from: 0, to: 0, open: 0, tally: null };
  let noteSeq = 0;

  /** A plain-language note from the scenario (for example "a new travel day opened"), shown as an event. */
  function say(kind, text) {
    const list = (state.notes.events ??= []);
    noteSeq += 1;
    list.push({ seq: noteSeq, at: Date.now(), kind, text });
    while (list.length > 10) list.shift();
  }

  function bucket() {
    const t = Math.floor(Date.now() / 1000);
    let last = state.buckets[state.buckets.length - 1];
    // Only ever move forward. If the clock is set back (common after a laptop sleeps), keep
    // counting into the current second instead of starting a second with a time already used.
    if (!last || t > last.t) {
      last = newBucket(t);
      state.buckets.push(last);
      while (state.buckets.length > SERIES_SECONDS + 2) state.buckets.shift();
    }
    return last;
  }

  /** One person's visit. Scenarios call visit.step(...) for each page or action. */
  function createVisit() {
    const started = Date.now();
    const deadline = started + (spec.journeyLimitMs ?? 45000);
    const visit = {
      started,
      elapsed: () => Date.now() - started,
      /** Sends a request and counts it. Never retries. */
      async send(method, path, options = {}) {
        const b = bucket();
        b.requests += 1;
        try {
          const res = await call(method, path, { timeoutMs: spec.patienceMs ?? 4000, ...options });
          const now = bucket();
          now.durations.push(res.ms);
          if (res.status < 400) now.ok += 1;
          // No app server was alive to answer: the load balancer served its 500 page.
          if (res.headers['x-crashed']) now.crashed += 1;
          return res;
        } catch (error) {
          const now = bucket();
          if (error.code === 'TIMEOUT') now.timeouts += 1;
          else now.errors += 1;
          throw error;
        }
      },
      /**
       * Like a person on a slow site: waits with patience, refreshes when a page hangs or fails,
       * waits quietly in a waiting room, and gives up after a few tries.
       */
      async step(method, path, options = {}) {
        const tries = options.tries ?? spec.tries ?? 3;
        let attempt = 0;
        for (;;) {
          if (Date.now() > deadline) throw new GaveUp('took too long');
          attempt += 1;
          let res;
          try {
            res = await visit.send(method, path, options);
          } catch {
            if (attempt >= tries) throw new GaveUp('no answer');
            bucket().refreshes += 1;
            await sleep(options.refreshDelayMs ?? 400);
            continue;
          }
          if (res.status === 503 && res.headers['x-waiting-room']) {
            bucket().queued += 1;
            attempt -= 1;
            await sleep(2000);
            continue;
          }
          if (res.status === 429) {
            bucket().limited += 1;
            if (attempt >= tries) throw new GaveUp('blocked');
            await sleep(1000);
            continue;
          }
          if (res.status >= 500) {
            bucket().errors += 1;
            if (attempt >= tries) throw new GaveUp('server error');
            bucket().refreshes += 1;
            await sleep(options.refreshDelayMs ?? 400);
            continue;
          }
          return res;
        }
      },
      wait: sleep,
    };
    return visit;
  }

  const inCheckWindow = (at) => !!checkWindow.tally && at >= checkWindow.from && at < checkWindow.to;

  /** Counts one finished visit. Visits that started inside the graded window also count towards the check. */
  function record(outcome, countedInCheck) {
    bucket()[outcome] += 1;
    state.recent.push({ at: Date.now(), outcome });
    if (countedInCheck && checkWindow.tally) {
      checkWindow.tally[outcome] += 1;
      checkWindow.open -= 1;
    }
  }

  async function runJourney() {
    const visit = createVisit();
    state.inflight += 1;
    const counted = inCheckWindow(visit.started);
    if (counted) checkWindow.open += 1;
    let outcome;
    try {
      const result = await spec.journey(visit, { level: state.level });
      outcome = result === 'good' || result === 'slow' || result === 'failed' ? result : visit.elapsed() <= (spec.goodMs ?? 5000) ? 'good' : 'slow';
    } catch {
      outcome = 'failed';
    } finally {
      state.inflight -= 1;
    }
    record(outcome, counted);
  }

  // People arrive at the chosen rate, spread evenly, with a little randomness.
  let carry = 0;
  setInterval(() => {
    const rate = state.level === 'off' ? 0 : (rates[state.level] ?? 0);
    carry += rate / 10;
    while (carry >= 1) {
      carry -= 1;
      bucket().arrivals += 1;
      if (state.inflight >= MAX_INFLIGHT) {
        // The crowd has a hard cap so it can never take down the machine it runs on.
        const counted = inCheckWindow(Date.now());
        if (counted) checkWindow.open += 1;
        record('failed', counted);
        continue;
      }
      setTimeout(() => void runJourney(), Math.random() * 100);
    }
    const cutoff = Date.now() - RECENT_MS;
    while (state.recent.length && state.recent[0].at < cutoff) state.recent.shift();
  }, 100).unref();

  // ---- Measurements from the database and cache themselves.
  const monitorDb = pool(env.DB_HOST ?? 'db', 2);
  let lastDb = null;
  async function sampleDb() {
    const { rows } = await monitorDb.query(`SELECT
      (SELECT count(*) FROM pg_stat_activity WHERE backend_type = 'client backend' AND state = 'active' AND pid <> pg_backend_pid())::int AS active,
      (SELECT count(*) FROM pg_stat_activity WHERE wait_event_type = 'Lock')::int AS lock_waits,
      (SELECT xact_commit + xact_rollback FROM pg_stat_database WHERE datname = current_database())::bigint AS tx,
      (SELECT coalesce(sum(seq_tup_read), 0) FROM pg_stat_user_tables)::bigint AS scanned,
      (SELECT coalesce(sum(idx_tup_fetch), 0) FROM pg_stat_user_tables)::bigint AS indexed`);
    const now = { at: Date.now(), ...rows[0], tx: Number(rows[0].tx), scanned: Number(rows[0].scanned), indexed: Number(rows[0].indexed) };
    if (lastDb) {
      const seconds = Math.max(0.2, (now.at - lastDb.at) / 1000);
      state.db = {
        active: now.active,
        lockWaits: now.lock_waits,
        queriesPerSec: Math.max(0, Math.round((now.tx - lastDb.tx) / seconds)),
        rowsScannedPerSec: Math.max(0, Math.round((now.scanned - lastDb.scanned) / seconds)),
        rowsIndexedPerSec: Math.max(0, Math.round((now.indexed - lastDb.indexed) / seconds)),
        at: now.at,
      };
    }
    lastDb = now;
  }

  const cache = new Redis({ host: env.CACHE_HOST ?? 'cache', lazyConnect: true, enableOfflineQueue: false, maxRetriesPerRequest: 0, retryStrategy: () => 2000 });
  cache.on('error', () => {});
  let lastCache = null;
  async function sampleCache() {
    if (cache.status !== 'ready') {
      if (cache.status === 'wait' || cache.status === 'end') cache.connect().catch(() => {});
      state.cache = null;
      lastCache = null;
      return;
    }
    const info = await cache.info();
    const read = (key) => Number(info.match(new RegExp(`^${key}:(\\d+)`, 'm'))?.[1] ?? 0);
    const now = { at: Date.now(), hits: read('keyspace_hits'), misses: read('keyspace_misses') };
    const keys = await cache.dbsize();
    if (lastCache) {
      const seconds = Math.max(0.2, (now.at - lastCache.at) / 1000);
      const hits = Math.max(0, (now.hits - lastCache.hits) / seconds);
      const misses = Math.max(0, (now.misses - lastCache.misses) / seconds);
      state.cache = {
        keys,
        hitsPerSec: Math.round(hits),
        missesPerSec: Math.round(misses),
        hitRatePct: hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : null,
        memoryMb: Math.round((Number(info.match(/^used_memory:(\d+)/m)?.[1] ?? 0) / 1048576) * 10) / 10,
      };
    }
    lastCache = now;
  }

  let tick = 0;
  setInterval(async () => {
    tick += 1;
    await sampleDb().catch(() => {});
    await sampleCache().catch(() => {});
    if (tick % 2 === 0) {
      const scenarioTruth = spec.truth ? await spec.truth(monitorDb, state).catch(() => state.truth) : {};
      // Seconds in the last minute when the site was down for everyone.
      const downSeconds = state.buckets.slice(-61, -1).filter(wasDown).length;
      state.truth = { ...scenarioTruth, downSeconds };
    }
  }, 1000).unref();

  if (spec.background) spec.background({ state, rates, call, bucket, sleep, record, db: monitorDb, say });

  // ---- The graded test: the scenario's peak traffic, measured on a fixed window.
  async function runCheck({ warmupSeconds = 6, seconds = 20 } = {}) {
    const previous = state.level;
    state.check = { status: 'running', phase: 'warmup', startedAt: Date.now(), seconds: warmupSeconds + seconds };
    setLevel('peak');
    if (spec.beforeCheck) await spec.beforeCheck(monitorDb, state, { say }).catch(() => {});
    await sleep(warmupSeconds * 1000);
    checkWindow.tally = { good: 0, slow: 0, failed: 0 };
    checkWindow.open = 0;
    checkWindow.from = Date.now();
    checkWindow.to = checkWindow.from + seconds * 1000;
    state.check.phase = 'measuring';
    await sleep(seconds * 1000);
    state.check.phase = 'finishing';
    const waitUntil = Date.now() + (spec.journeyLimitMs ?? 45000) + 2000;
    while (checkWindow.open > 0 && Date.now() < waitUntil) await sleep(250);
    const tally = checkWindow.tally;
    checkWindow.tally = null;
    const from = Math.floor(checkWindow.from / 1000);
    const to = Math.floor(checkWindow.to / 1000);
    const downSeconds = state.buckets.filter((b) => b.t >= from && b.t < to && wasDown(b)).length;
    const truth = { ...((spec.truth ? await spec.truth(monitorDb, state).catch(() => null) : null) ?? {}), downSeconds };
    const total = tally.good + tally.slow + tally.failed + Math.max(0, checkWindow.open);
    state.check = {
      status: 'done',
      finishedAt: Date.now(),
      result: {
        good: tally.good,
        slow: tally.slow,
        failed: tally.failed + Math.max(0, checkWindow.open),
        total,
        goodPct: total ? Math.round((tally.good / total) * 1000) / 10 : 0,
        truth,
      },
    };
    setLevel(previous === 'off' ? 'calm' : previous);
  }

  function setLevel(level) {
    if (!['off', 'calm', 'busy', 'peak'].includes(level)) return false;
    if (state.level !== level) {
      state.level = level;
      state.levelSince = Date.now();
      spec.onLevel?.(level, state);
    }
    return true;
  }

  function stats() {
    const series = state.buckets.slice(0, -1).slice(-60).map((b) => {
      const sorted = b.durations.slice().sort((x, y) => x - y);
      const { durations: _d, ...rest } = b;
      return { ...rest, p50: percentile(sorted, 50), p95: percentile(sorted, 95) };
    });
    const recent = { good: 0, slow: 0, failed: 0 };
    for (const r of state.recent) recent[r.outcome] += 1;
    return {
      level: state.level,
      rate: rates[state.level] ?? 0,
      levelSince: state.levelSince,
      inflight: state.inflight,
      series,
      recent,
      db: state.db,
      cache: state.cache,
      truth: state.truth,
      notes: state.notes,
      check: state.check,
    };
  }

  // ---- Control API, reached only by the lab engine.
  http
    .createServer((req, res) => {
      const reply = (status, body) => {
        res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
        res.end(JSON.stringify(body));
      };
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        let body = {};
        try {
          body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
        } catch {
          body = {};
        }
        const { pathname } = new URL(req.url ?? '/', 'http://crowd');
        if (req.method === 'GET' && pathname === '/health') return reply(200, { ok: true });
        if (req.method === 'GET' && pathname === '/stats') return reply(200, stats());
        if (req.method === 'POST' && pathname === '/level') return reply(setLevel(body.level) ? 200 : 400, { level: state.level });
        // A new design has fully replaced the old one. Some scenarios start their counts again here.
        if (req.method === 'POST' && pathname === '/deployed') {
          if (spec.afterDeploy && state.check.status !== 'running') void spec.afterDeploy(monitorDb, state, { say }).catch(() => {});
          return reply(200, { ok: true });
        }
        if (req.method === 'POST' && pathname === '/check') {
          if (state.check.status === 'running') return reply(409, { error: 'A check is already running.' });
          void runCheck(body).catch((error) => {
            state.check = { status: 'failed', error: String(error?.message ?? error) };
          });
          return reply(202, { ok: true });
        }
        return reply(404, { error: 'not found' });
      });
    })
    .listen(3001, '0.0.0.0');
}
