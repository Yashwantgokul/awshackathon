/**
 * Live Train Tracker: Metro City Suburban Rail's tracker at the 6 PM rush.
 *
 * The real behaviour students can feel:
 * - A feed (the "updater" container) moves 40 trains and writes every position, every second, to
 *   a history table in Postgres, and to Redis (with a pub/sub message) when the design has a cache.
 * - "Latest position" from the history table is a DISTINCT ON over hours of rows: correct, but a
 *   sort over the whole table. Every poll that runs it costs the database real work.
 * - Polling sends the same question from every phone, every second, whether anything changed or
 *   not. Long polling still costs one request per phone per update, because trains move every
 *   second. Server-Sent Events keep one stream per phone open and push each change.
 * - "One shared read per update" reads the store once per server per update and fans the same
 *   JSON out from memory. "Every request reads" multiplies store reads by the number of phones.
 *
 * Every commuter measures how old the positions on their screen are, twice a second.
 */
import http from 'node:http';

import { createContext } from '../lib/stores.mjs';
import { HttpError, sendJson, sleep } from '../lib/web.mjs';
import { page } from './train-tracker-page.mjs';

export const LINES = [
  { id: 'coastal', name: 'Coastal Line', color: '#0e7490', stations: ['Harbour', 'Fort', 'Park Town', 'Chintadri', 'Marina', 'Light House', 'Mylai', 'Thiru Nagar', 'Kasturi', 'Indira Nagar', 'Taramani', 'Velacheri'] },
  { id: 'hill', name: 'Hill Line', color: '#b45309', stations: ['Central', 'Basin Road', 'Perambur', 'Villivakkam', 'Korattur', 'Ambattur', 'Avadi', 'Pattabiram', 'Thiruninravur', 'Veppampattu', 'Sevvapet', 'Malai'] },
  { id: 'lake', name: 'Lake Line', color: '#7c3aed', stations: ['Egmore', 'Chetpet', 'Nungam', 'Kodam', 'Mambalam', 'Saidai', 'Guindy', 'St. Thomas', 'Pazhavan', 'Meenam', 'Pallavan', 'Tambaram'] },
  { id: 'port', name: 'Port Line', color: '#be123c', stations: ['Royapuram', 'Washer Town', 'Tondiar', 'Kaladi', 'Wimco', 'Thiruvotri', 'Ennore', 'Athipattu', 'Nandiambakkam', 'Minjur', 'Anupambattu', 'Ponneri'] },
];
const TRAINS_PER_LINE = 10;
const SEGMENT_TRAVEL_S = 20;
const DWELL_S = 6;
const SEGMENT_S = SEGMENT_TRAVEL_S + DWELL_S;
const STATIONS = 12;
/** One full trip out and back. */
const ROUND_TRIP_S = 2 * (STATIONS - 1) * SEGMENT_S;
const KINDS = ['Fast', 'Slow', 'Ladies Special', 'Slow', 'Fast'];
const HISTORY_HOURS = 2;
/** How long a commuter keeps the tracker open. */
const SESSION_MS = 24_000;
/** Positions older than this count as stale on a commuter's screen. */
const FRESH_MS = 3000;
const LONG_POLL_MS = 20_000;

export const TRAINS = LINES.flatMap((line, l) =>
  Array.from({ length: TRAINS_PER_LINE }, (_, i) => ({
    id: `${line.id[0].toUpperCase()}${String(i + 1).padStart(2, '0')}`,
    line: line.id,
    name: `${line.name.split(' ')[0]} ${KINDS[(i + l) % KINDS.length]}`,
    offset: Math.round((i / TRAINS_PER_LINE) * ROUND_TRIP_S + l * 37),
    delay: ((i * 7 + l * 3) % 9) - 2,
  })),
);

/** Where a train is at time `ms`: a station index (fractional between stations) and a direction. */
export function positionAt(train, ms) {
  const t = (ms / 1000 + train.offset) % ROUND_TRIP_S;
  const leg = Math.floor(t / SEGMENT_S);
  const inLeg = t - leg * SEGMENT_S;
  const moving = Math.max(0, inLeg - DWELL_S) / SEGMENT_TRAVEL_S;
  const outbound = leg < STATIONS - 1;
  const from = outbound ? leg : 2 * (STATIONS - 1) - leg;
  const dir = outbound ? 1 : -1;
  return { pos: Math.round((from + dir * moving) * 1000) / 1000, dir };
}

async function seed(db) {
  await db.query(`
    CREATE TABLE positions (
      train text NOT NULL,
      line text NOT NULL,
      pos real NOT NULL,
      dir smallint NOT NULL,
      delay smallint NOT NULL,
      at timestamptz NOT NULL
    );
    CREATE INDEX positions_at ON positions (at);
  `);
  // Two hours of history, one row per train per second, as the feed would have written it.
  const now = Date.now();
  const step = 60;
  for (let back = HISTORY_HOURS * 3600; back > 0; back -= step) {
    const values = [];
    const args = [];
    for (let s = back; s > back - step; s -= 1) {
      const at = now - s * 1000;
      for (const t of TRAINS) {
        const { pos, dir } = positionAt(t, at);
        args.push(t.id, t.line, pos, dir, t.delay, new Date(at).toISOString());
        const n = args.length;
        values.push(`($${n - 5}, $${n - 4}, $${n - 3}, $${n - 2}, $${n - 1}, $${n})`);
      }
    }
    await db.query(`INSERT INTO positions (train, line, pos, dir, delay, at) VALUES ${values.join(',')}`, args);
  }
  await db.query('ANALYZE positions');
}

// ---- Reading the latest positions, from wherever the design keeps them.

const LATEST_FROM_HISTORY = `
  SELECT DISTINCT ON (train) train, line, pos, dir, delay, (extract(epoch FROM at) * 1000)::bigint AS at
  FROM positions ORDER BY train, at DESC`;

function readers({ db, redis }, reads) {
  if (reads === 'cache' && redis) {
    return {
      async latest() {
        const raw = await redis.get('trains:latest');
        if (!raw) throw new HttpError(503, 'No positions yet.');
        return JSON.parse(raw);
      },
      async version() {
        return Number((await redis.get('trains:at')) ?? 0);
      },
    };
  }
  return {
    async latest() {
      const { rows } = await db.query(LATEST_FROM_HISTORY);
      const at = rows.reduce((m, r) => Math.max(m, Number(r.at)), 0);
      return { at, trains: rows.map((r) => ({ id: r.train, line: r.line, pos: r.pos, dir: r.dir, delay: r.delay })) };
    },
    async version() {
      const { rows } = await db.query('SELECT (extract(epoch FROM max(at)) * 1000)::bigint AS at FROM positions');
      return Number(rows[0].at ?? 0);
    },
  };
}

const TRAIN = new Map(TRAINS.map((t) => [t.id, t]));
const LINE = new Map(LINES.map((l) => [l.id, l]));

/**
 * What a phone shows: each train with its next stations and arrival times. Built from a snapshot;
 * "every request reads" builds it per request, "one shared read" once per update.
 */
function view(snapshot) {
  const trains = snapshot.trains.map((p) => {
    const line = LINE.get(p.line);
    const meta = TRAIN.get(p.id);
    const next = [];
    let station = p.dir > 0 ? Math.floor(p.pos) + 1 : Math.ceil(p.pos) - 1;
    let eta = Math.round(Math.abs(station - p.pos) * SEGMENT_TRAVEL_S);
    while (station >= 0 && station < STATIONS && next.length < 4) {
      next.push({ station: line.stations[station], etaS: eta });
      station += p.dir;
      eta += SEGMENT_S;
    }
    const end = p.dir > 0 ? line.stations[STATIONS - 1] : line.stations[0];
    return { id: p.id, line: p.line, name: meta?.name ?? p.id, pos: p.pos, dir: p.dir, delay: p.delay, towards: end, next };
  });
  // "at" first, so a phone can read how fresh this is without parsing the rest.
  return JSON.stringify({ at: snapshot.at, trains });
}

function api(ctx) {
  const { env } = ctx;
  const updates = ['poll1', 'poll5', 'long', 'sse'].includes(env.UPDATES) ? env.UPDATES : 'poll1';
  const reads = env.READS === 'cache' && ctx.redis ? 'cache' : 'history';
  const shared = env.FANOUT === 'shared';
  const store = readers(ctx, reads);
  const servedBy = env.HOSTNAME_LABEL ?? 'server';

  // ---- One watcher per server notices each new update (pub/sub with Redis, a cheap query without).
  let version = 0;
  let current = null; // the shared view, for "one shared read per update"
  const listeners = new Set();
  let refreshing = false;
  async function onVersion(next) {
    if (next <= version) return;
    version = next;
    if (shared) {
      if (refreshing) return;
      refreshing = true;
      try {
        const snapshot = await store.latest();
        current = { at: snapshot.at, body: view(snapshot) };
      } catch {
        // Keep the last shared view. Phones see it getting older.
      } finally {
        refreshing = false;
      }
    }
    for (const listener of listeners) listener(version);
  }
  const needsWatcher = shared || updates === 'long' || updates === 'sse';
  if (needsWatcher) {
    if (reads === 'cache') {
      const sub = ctx.redis.duplicate();
      sub.on('error', () => {});
      sub.subscribe('trains').catch(() => {});
      sub.on('message', (_channel, at) => void onVersion(Number(at)));
      void store.version().then(onVersion, () => {});
    } else {
      const look = async () => {
        try {
          await onVersion(await store.version());
        } catch {
          // The database is busy. Try again shortly.
        }
        setTimeout(look, 250);
      };
      void look();
    }
  }

  /** The JSON a phone gets right now: the shared view, or a fresh read of the store. */
  async function body() {
    if (shared) {
      if (!current) throw new HttpError(503, 'Positions are loading.');
      return current.body;
    }
    return view(await store.latest());
  }

  const sendBody = (res, json) => {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store', 'content-length': Buffer.byteLength(json) });
    res.end(json);
  };

  return async (req, res, url) => {
    if (req.method === 'GET' && url.pathname === '/api/config') {
      return sendJson(res, 200, { updates, reads, fanout: shared ? 'shared' : 'each', servedBy, lines: LINES, freshMs: FRESH_MS });
    }

    if (req.method === 'GET' && url.pathname === '/api/trains') {
      const after = Number(url.searchParams.get('after') ?? 0);
      if (updates === 'long' && after) {
        // Long polling: hold the request until there is something newer than what the phone has.
        if (version <= after) {
          await new Promise((resolve) => {
            const done = () => {
              listeners.delete(done);
              clearTimeout(timer);
              resolve();
            };
            const timer = setTimeout(done, LONG_POLL_MS);
            listeners.add(done);
            // The response closing before we answer means the phone hung up.
            res.on('close', done);
          });
        }
        if (res.destroyed) return undefined;
      }
      return sendBody(res, await body());
    }

    if (req.method === 'GET' && url.pathname === '/api/stream') {
      if (updates !== 'sse') throw new HttpError(404, 'This tracker does not stream. It is set to polling.');
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' });
      let busy = false;
      let closed = false;
      const push = async () => {
        if (busy || closed) return;
        busy = true;
        try {
          const json = await body();
          if (!closed) res.write(`data: ${json}\n\n`);
        } catch {
          // The store was busy. The phone keeps the last positions and they age.
        } finally {
          busy = false;
        }
      };
      const listener = () => void push();
      listeners.add(listener);
      const ping = setInterval(() => res.write(': ping\n\n'), 15000);
      res.on('close', () => {
        closed = true;
        listeners.delete(listener);
        clearInterval(ping);
      });
      await push();
      return undefined;
    }
    return false;
  };
}

// ---- The feed: moves every train once a second and records where it is.
const roles = {
  async updater({ serve }) {
    const ctx = createContext();
    serve(async (req, res, url) => {
      if (req.method === 'GET' && url.pathname === '/health') return sendJson(res, 200, { ok: true });
      return false;
    });
    const tick = async () => {
      const at = Math.floor(Date.now() / 1000) * 1000;
      const trains = TRAINS.map((t) => ({ id: t.id, line: t.line, delay: t.delay, ...positionAt(t, at) }));
      const args = [];
      const values = trains.map((p, i) => {
        args.push(p.id, p.line, p.pos, p.dir, p.delay, new Date(at).toISOString());
        const n = i * 6;
        return `($${n + 1}, $${n + 2}, $${n + 3}, $${n + 4}, $${n + 5}, $${n + 6})`;
      });
      // The live snapshot goes out first, on its own. The history write can be slow when the
      // database is busy, and it must never hold back what phones see from Redis.
      if (ctx.redis) {
        void ctx.redis
          .multi()
          .set('trains:latest', JSON.stringify({ at, trains }))
          .set('trains:at', String(at))
          .publish('trains', String(at))
          .exec()
          .catch(() => {});
      }
      try {
        await ctx.db.query(`INSERT INTO positions (train, line, pos, dir, delay, at) VALUES ${values.join(',')}`, args);
      } catch {
        // The database is overloaded. This second's history row is lost, as on a real feed.
      }
    };
    const loop = () => {
      void tick();
      setTimeout(loop, 1000 - (Date.now() % 1000) + 5);
    };
    loop();
  },
};

// ---- The crowd: commuters who keep the tracker open and glance at it twice a second.
const TARGET_HOST = process.env.TARGET_HOST ?? 'proxy';
const TARGET_PORT = Number(process.env.TARGET_PORT ?? 8080);
const AT = /^\{"at":(\d+)/;
const readAt = (text) => Number(AT.exec(text)?.[1] ?? 0);

/** Ages seen on every phone in the last few seconds, for the "average age" number. */
const ages = [];
let phones = 0;
function noteAge(ms) {
  ages.push({ t: Date.now(), ms });
  while (ages.length && ages[0].t < Date.now() - 5000) ages.shift();
  if (ages.length > 20000) ages.shift();
}

/** A Server-Sent Events connection, like the browser's EventSource. Calls `onAt` for each update. */
function openStream(untilMs, onAt) {
  return new Promise((resolve) => {
    const left = untilMs - Date.now();
    if (left <= 0) return resolve(true);
    const req = http.request({ host: TARGET_HOST, port: TARGET_PORT, path: '/api/stream', agent: false, headers: { accept: 'text/event-stream' } }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        resolve(false);
        return;
      }
      let buffer = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        buffer += chunk;
        let end;
        while ((end = buffer.indexOf('\n\n')) >= 0) {
          const event = buffer.slice(0, end);
          buffer = buffer.slice(end + 2);
          if (event.startsWith('data: ')) onAt(readAt(event.slice(6, 40)));
        }
      });
      res.on('end', () => resolve(true));
      res.on('error', () => resolve(true));
    });
    const timer = setTimeout(() => req.destroy(), left);
    req.on('close', () => clearTimeout(timer));
    req.on('error', () => resolve(false));
    req.end();
  });
}

const crowd = {
  goodMs: SESSION_MS + 4000,
  patienceMs: 6000,
  journeyLimitMs: SESSION_MS + 8000,
  async journey(visit) {
    const config = await visit.step('GET', '/api/config');
    if (config.status !== 200 || !config.json) return 'failed';
    const mode = config.json.updates;
    const end = Date.now() + SESSION_MS;
    let shownAt = 0;
    const samples = [];
    phones += 1;
    // Twice a second, the commuter glances at the screen: how old is what it shows?
    const glance = setInterval(() => {
      if (visit.elapsed() < 2000) return;
      const age = shownAt ? Date.now() - shownAt : Infinity;
      samples.push(age);
      noteAge(Number.isFinite(age) ? age : 30_000);
    }, 500);
    const show = (at) => {
      if (at > shownAt) shownAt = at;
    };
    try {
      if (mode === 'sse') {
        while (Date.now() < end) {
          const ok = await openStream(end, show);
          // Like EventSource: reconnect after a dropped stream.
          if (Date.now() < end) await sleep(ok ? 500 : 1500);
        }
      } else if (mode === 'long') {
        while (Date.now() < end) {
          const res = await visit
            .send('GET', `/api/trains?after=${shownAt || 1}`, { timeoutMs: Math.min(LONG_POLL_MS + 5000, Math.max(1000, end - Date.now())) })
            .catch(() => null);
          if (res?.status === 200 && res.json?.at) show(res.json.at);
          else await sleep(1000);
        }
      } else {
        const every = mode === 'poll5' ? 5000 : 1000;
        while (Date.now() < end) {
          const started = Date.now();
          const res = await visit.send('GET', '/api/trains', { timeoutMs: 6000 }).catch(() => null);
          if (res?.status === 200 && res.json?.at) show(res.json.at);
          await sleep(Math.max(0, every - (Date.now() - started)));
        }
      }
    } finally {
      clearInterval(glance);
      phones -= 1;
    }
    if (!samples.length || !shownAt) return 'failed';
    const fresh = samples.filter((age) => age < FRESH_MS).length / samples.length;
    if (fresh >= 0.9) return 'good';
    return fresh > 0 ? 'slow' : 'failed';
  },
  async truth() {
    const recent = ages.filter((a) => a.t > Date.now() - 5000);
    const average = recent.length ? Math.round(recent.reduce((n, a) => n + a.ms, 0) / recent.length) : 0;
    return { ageMs: average, phones };
  },
};

export default { id: 'train-tracker', seed, api, page, crowd, roles };
