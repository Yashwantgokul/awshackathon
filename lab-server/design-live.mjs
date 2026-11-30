/**
 * The live System Design Lab engine.
 *
 * Each student gets their own running system on private Docker networks: Postgres, app servers,
 * an Nginx load balancer, and whatever their design adds (Redis, workers, file storage...).
 * The load balancer is served at /live/<id>/, a real URL the student (or anyone they share it
 * with) can open while a simulated crowd uses the same system.
 *
 * When the student changes their design, the running system is changed in place: database
 * changes are applied, new servers start, traffic moves to them, then the old ones stop.
 * The URL stays the same and behaves differently. Every number shown comes from the real
 * containers: CPU from Docker, timings from real requests, counts from the real database.
 */
import { spawn } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import http from 'node:http';

import { cleanDecisions, designCost, designScenarios, livePlan } from '../src/data/design-scenarios.ts';

const LABEL = 'educloud.live=1';
export const LIVE_IMAGES = {
  app: 'educloud-design-app:2',
  db: 'postgres:16-alpine',
  cache: 'redis:7-alpine',
  proxy: 'nginx:1.27-alpine',
};
// Small on purpose: limits make bottlenecks appear at classroom-sized traffic.
const LIMITS = {
  db: { memory: '448m', cpus: '1', pids: '96' },
  cache: { memory: '112m', cpus: '0.25', pids: '16' },
  app: { memory: '128m', cpus: '0.5', pids: '48' },
  worker: { memory: '128m', cpus: '0.5', pids: '48' },
  extra: { memory: '128m', cpus: '0.5', pids: '48' },
  proxy: { memory: '48m', cpus: '0.5', pids: '16' },
  crowd: { memory: '320m', cpus: '1', pids: '64' },
  setup: { memory: '384m', cpus: '1', pids: '32' },
};
const PG_ARGS = [
  '-c', 'shared_buffers=32MB', '-c', 'work_mem=2MB', '-c', 'max_connections=80', '-c', 'jit=off',
  '-c', 'fsync=off', '-c', 'synchronous_commit=off', '-c', 'full_page_writes=off',
  '-c', 'max_wal_size=96MB', '-c', 'autovacuum=off', '-c', 'checkpoint_timeout=30min',
  '-c', 'track_io_timing=off',
];
const EXTRA_LABELS = { bank: 'Bank gateway', storage: 'File storage', updater: 'Train position feed', shop1: 'Shop 1', shop2: 'Shop 2', shop3: 'Shop 3' };

const SESSION_MS = Number(process.env.LAB_LIVE_MINUTES ?? 25) * 60_000;
const IDLE_MS = Number(process.env.LAB_LIVE_IDLE_SECONDS ?? 120) * 1000;
const MAX_EVENTS = 40;
const STUDENT_PATTERN = /^[A-Za-z0-9_-]{4,64}$/;
const HOP_BY_HOP = new Set(['connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer', 'transfer-encoding', 'upgrade', 'host', 'x-lab-access', 'x-live-key', 'x-design-access']);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function same(a, b) {
  const x = Buffer.from(String(a ?? ''));
  const y = Buffer.from(String(b ?? ''));
  return y.length > 0 && x.length === y.length && timingSafeEqual(x, y);
}

/** One local HTTP call to a container's published port. */
function local(port, method, path, body, timeoutMs = 4000) {
  return new Promise((resolve) => {
    const payload = body === undefined ? null : Buffer.from(JSON.stringify(body));
    const req = http.request(
      { host: '127.0.0.1', port, method, path, headers: payload ? { 'content-type': 'application/json', 'content-length': payload.length } : {} },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          } catch {
            json = null;
          }
          resolve({ status: res.statusCode ?? 0, json });
        });
      },
    );
    req.setTimeout(timeoutMs, () => req.destroy());
    req.on('error', () => resolve(null));
    if (payload) req.write(payload);
    req.end();
  });
}

// What the load balancer shows when no app server is alive to answer: the page everyone has seen
// on a results day.
const CRASH_PAGE = '<html><head><title>500 Internal Server Error</title></head><body><center><h1>500 Internal Server Error</h1></center><hr><center>nginx</center></body></html>';

function nginxConfig(session, plan, appAliases) {
  const p = plan.proxy;
  // "resolve" finds a server again by name after it crashes and restarts.
  const upstream = appAliases.map((a) => `server ${a}:3000 resolve max_fails=0;`).join(' ');
  const routes = p.routes ?? [];
  // `readTimeout`: how long the proxy waits for the next bytes. Streams stay open for an hour.
  // nginx refuses a config that sets it twice, so stream locations pass their own value here.
  const passTo = (target, readTimeout = '30s') =>
    `proxy_pass http://${target}; proxy_http_version 1.1; proxy_set_header Connection ""; proxy_connect_timeout 3s; proxy_read_timeout ${readTimeout}; proxy_send_timeout 30s; error_page 502 504 = @crashed;`;
  const roomSize = Math.max(6, plan.apps * 10);
  const line = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta http-equiv=refresh content=3><title>Please wait</title><body style="font-family:system-ui;padding:32px;text-align:center"><h2>You are in the waiting room</h2><p>Lots of people are using this site right now. Please keep this page open. It will let you in automatically.</p></body>`;
  return `pid /tmp/nginx.pid;
worker_processes 1;
error_log /dev/null crit;
events { worker_connections 4096; }
http {
  access_log off;
  client_body_temp_path /tmp/body;
  proxy_temp_path /tmp/proxy;
  fastcgi_temp_path /tmp/fastcgi;
  uwsgi_temp_path /tmp/uwsgi;
  scgi_temp_path /tmp/scgi;
  client_max_body_size ${p.uploadMb ?? 1}m;
  ${p.rateLimitPerSecond ? `map $http_x_device $device { "" $binary_remote_addr; default $http_x_device; }
  limit_req_zone $device zone=perdevice:4m rate=${p.rateLimitPerSecond}r/s;
  limit_req_status 429;` : ''}
  ${p.waitingRoom ? 'limit_conn_zone $server_port zone=room:1m;\n  limit_conn_status 503;' : ''}
  resolver 127.0.0.11 valid=2s ipv6=off;
  upstream app { zone app 64k; ${upstream} keepalive 64; }
  server {
    listen 8080;
    location = /health { access_log off; return 200 'ok'; }
    ${(p.streamPaths ?? []).map((path) => `location ${path} { ${passTo('app', '1h')} proxy_buffering off; proxy_cache off; }`).join('\n    ')}
    ${routes.map((r) => `location ${r.path} { ${passTo(`${r.target}/`)} }`).join('\n    ')}
    location / {
      ${p.waitingRoom ? `limit_conn room ${roomSize}; error_page 503 = @line;` : ''}
      ${p.rateLimitPerSecond ? 'limit_req zone=perdevice burst=2 nodelay;' : ''}
      ${passTo('app')}
    }
    ${p.waitingRoom ? `location @line { add_header X-Waiting-Room 1 always; add_header Cache-Control no-store always; default_type text/html; return 503 '${line}'; }` : ''}
    location @crashed { add_header X-Crashed 1 always; add_header Cache-Control no-store always; default_type text/html; return 500 '${CRASH_PAGE}'; }
  }
}`;
}

export function createLiveLab({ docker, HttpError, maxSessions = Number(process.env.LAB_LIVE_MAX ?? 2), frameAncestors = () => "'self'", requireKey = false }) {
  /** @type {Map<string, any>} */
  const sessions = new Map();

  async function must(args, options) {
    const result = await docker(args, options);
    if (result.code !== 0) throw new Error(`docker ${args[0]} ${args[1] ?? ''} failed: ${result.stderr.trim().slice(0, 300)}`);
    return result;
  }

  const nameOf = (s, alias) => `educloud-live-${s.id}-${alias}`;

  function event(s, kind, text) {
    s.events.unshift({ at: Date.now(), kind, text });
    if (s.events.length > MAX_EVENTS) s.events.length = MAX_EVENTS;
  }

  function limitArgs(limits) {
    return ['--memory', limits.memory, '--memory-swap', limits.memory, '--cpus', limits.cpus, '--pids-limit', limits.pids];
  }

  function common(s, alias, limits) {
    return [
      '--name', nameOf(s, alias),
      '--label', LABEL,
      '--label', `educloud.live.session=${s.id}`,
      ...limitArgs(limits),
      '--cap-drop', 'ALL',
      '--security-opt', 'no-new-privileges',
      '--read-only',
    ];
  }

  function appEnv(s, plan, role, label) {
    return {
      SCENARIO: s.scenario.id,
      ROLE: role,
      DB_HOST: 'db',
      SESSION_SECRET: s.secret,
      HOSTNAME_LABEL: label,
      ...plan.env,
      ...(plan.cache ? { REDIS_HOST: 'cache' } : {}),
    };
  }

  const envArgs = (env) => Object.entries(env).flatMap(([k, v]) => ['-e', `${k}=${v}`]);

  /** `restart`: like a real orchestrator, Docker restarts it after a crash, waiting longer each time. */
  async function runInternal(s, alias, limits, image, extra, command = [], { restart = false } = {}) {
    const lifecycle = restart ? ['--restart', 'on-failure'] : ['--rm'];
    await must(['run', '-d', ...lifecycle, ...common(s, alias, limits), '--network', s.network, '--network-alias', alias, ...extra, image, ...command]);
    s.containers.add(nameOf(s, alias));
  }

  /** A container on the private network that is also reachable from this machine on a random local port. */
  async function runEdge(s, alias, limits, image, extra, port, command = []) {
    const name = nameOf(s, alias);
    await must(['create', '--rm', ...common(s, alias, limits), '--network', s.edge, '-p', `127.0.0.1::${port}`, ...extra, image, ...command]);
    s.containers.add(name);
    await must(['network', 'connect', '--alias', alias, s.network, name]);
    await must(['start', name]);
    const mapped = await must(['port', name, `${port}/tcp`]);
    const found = mapped.stdout.match(/:(\d+)\s*$/m);
    if (!found) throw new Error(`no port published for ${alias}`);
    return Number(found[1]);
  }

  async function remove(s, alias) {
    const name = nameOf(s, alias);
    s.containers.delete(name);
    // Stopped on purpose, so its exit is not a crash.
    s.removing.add(name);
    await docker(['rm', '-f', name]).catch(() => {});
  }

  async function waitFor(s, check, label, timeoutMs = 60000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (s.ended) throw new Error('ended');
      if (await check()) return;
      await sleep(300);
    }
    throw new Error(`${label} did not become ready`);
  }

  const appHealthy = (s, alias) => async () =>
    (await docker(['exec', nameOf(s, alias), 'node', '-e', "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"], { timeoutMs: 8000 })).code === 0;

  async function startDatabase(s) {
    await runInternal(
      s,
      'db',
      // Generous while loading data, then cut back to the practice size.
      { ...LIMITS.db, cpus: '2' },
      LIVE_IMAGES.db,
      [
        '--user', '70:70',
        '--tmpfs', '/var/lib/postgresql/data:rw,size=380m,uid=70,gid=70,mode=700',
        '--tmpfs', '/var/run/postgresql:rw,size=1m,uid=70,gid=70,mode=775',
        '--tmpfs', '/tmp:rw,size=8m,uid=70,gid=70,mode=700',
        '-e', 'POSTGRES_HOST_AUTH_METHOD=trust',
      ],
      PG_ARGS,
    );
    await waitFor(s, async () => (await docker(['exec', nameOf(s, 'db'), 'pg_isready', '-q', '-h', '127.0.0.1', '-U', 'postgres'])).code === 0, 'Database');
  }

  async function startCache(s) {
    await runInternal(s, 'cache', LIMITS.cache, LIVE_IMAGES.cache, ['--user', '999:1000', '--tmpfs', '/data:rw,size=4m,uid=999,gid=1000'], [
      'redis-server', '--save', '', '--appendonly', 'no', '--maxmemory', '96mb', '--maxmemory-policy', 'allkeys-lru',
    ]);
    await waitFor(s, async () => (await docker(['exec', nameOf(s, 'cache'), 'redis-cli', 'ping'])).stdout.includes('PONG'), 'Cache');
    s.has.cache = true;
  }

  /** Seeds the data (first time) and applies database-side choices. Its progress lines become events. */
  async function runSetup(s, plan) {
    const name = nameOf(s, `setup-${++s.setupRuns}`);
    const result = await docker(
      [
        'run', '--rm',
        '--name', name,
        '--label', LABEL,
        '--label', `educloud.live.session=${s.id}`,
        ...limitArgs(LIMITS.setup),
        '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges', '--read-only', '--tmpfs', '/tmp:rw,size=8m',
        '--network', s.network,
        ...envArgs(appEnv(s, plan, 'setup', 'setup')),
        LIVE_IMAGES.app,
      ],
      { timeoutMs: 180000 },
    );
    for (const line of result.stdout.split('\n')) {
      const step = line.match(/^__STEP__ (.+)$/);
      if (step) event(s, 'deploy', step[1].trim());
    }
    if (result.code !== 0) throw new Error(`setup failed: ${(result.stderr || result.stdout).trim().slice(-400)}`);
  }

  async function startApps(s, plan, gen) {
    const aliases = Array.from({ length: plan.apps }, (_, i) => `app-g${gen}-${i + 1}`);
    await Promise.all(
      aliases.map((alias, i) =>
        runInternal(s, alias, LIMITS.app, LIVE_IMAGES.app, ['--tmpfs', '/tmp:rw,size=4m', ...envArgs(appEnv(s, plan, 'api', `server ${i + 1}`))], [], { restart: true }),
      ),
    );
    await Promise.all(aliases.map((alias) => waitFor(s, appHealthy(s, alias), 'App server', 60000)));
    return aliases;
  }

  async function startWorkers(s, plan, gen) {
    const aliases = Array.from({ length: plan.workers }, (_, i) => `worker-g${gen}-${i + 1}`);
    await Promise.all(
      aliases.map((alias, i) => runInternal(s, alias, LIMITS.worker, LIVE_IMAGES.app, ['--tmpfs', '/tmp:rw,size=4m', ...envArgs(appEnv(s, plan, 'worker', `worker ${i + 1}`))])),
    );
    return aliases;
  }

  async function startExtra(s, plan, role) {
    await runInternal(s, role, LIMITS.extra, LIVE_IMAGES.app, ['--tmpfs', '/tmp:rw,size=64m', ...envArgs(appEnv(s, plan, role, EXTRA_LABELS[role] ?? role))]);
    await waitFor(s, appHealthy(s, role), EXTRA_LABELS[role] ?? role, 60000);
    s.has.extras.add(role);
  }

  async function writeProxyConfig(s, plan, aliases) {
    const config = nginxConfig(s, plan, aliases);
    await must(['exec', '-i', nameOf(s, 'proxy'), 'sh', '-c', 'cat > /tmp/nginx.conf && nginx -t -q -c /tmp/nginx.conf && nginx -s reload -c /tmp/nginx.conf'], {
      input: config,
      timeoutMs: 15000,
    });
  }

  async function startProxy(s, plan, aliases) {
    const config = Buffer.from(nginxConfig(s, plan, aliases)).toString('base64');
    s.ports.proxy = await runEdge(
      s,
      'proxy',
      LIMITS.proxy,
      LIVE_IMAGES.proxy,
      ['--user', '101:101', '--tmpfs', '/tmp:rw,size=8m,uid=101,gid=101', '-e', `NGINX_CONFIG=${config}`, '--entrypoint', 'sh'],
      8080,
      ['-c', 'printf %s "$NGINX_CONFIG" | base64 -d > /tmp/nginx.conf && exec nginx -c /tmp/nginx.conf -g "daemon off;"'],
    );
    await waitFor(s, async () => (await local(s.ports.proxy, 'GET', '/health', undefined, 2000))?.status === 200, 'Load balancer', 30000);
  }

  async function startCrowd(s, plan) {
    const rates = Object.fromEntries(s.scenario.traffic.map((t) => [t.id, t.perSecond]));
    s.ports.crowd = await runEdge(
      s,
      'crowd',
      LIMITS.crowd,
      LIVE_IMAGES.app,
      ['--tmpfs', '/tmp:rw,size=8m', ...envArgs({ ...appEnv(s, plan, 'crowd', 'crowd'), CACHE_HOST: 'cache', RATES: JSON.stringify(rates) })],
      3001,
    );
    await waitFor(s, async () => (await local(s.ports.crowd, 'GET', '/health', undefined, 2000))?.status === 200, 'Crowd', 30000);
  }

  // ---- CPU and memory, streamed from Docker for every container in the student's system.
  function watchStats(s) {
    s.statsProc?.kill();
    const names = [...s.containers].filter((n) => !/-(crowd|setup-\d+)$/.test(n));
    if (!names.length || s.ended) return;
    const child = spawn('docker', ['stats', '--format', '{{json .}}', ...names]);
    s.statsProc = child;
    let buffer = '';
    child.stdout.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const raw of lines) {
        const line = raw.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').trim();
        if (!line.startsWith('{')) continue;
        try {
          const row = JSON.parse(line);
          const cpu = Number.parseFloat(String(row.CPUPerc ?? '').replace('%', ''));
          const mem = String(row.MemUsage ?? '').split('/')[0].trim();
          const value = Number.parseFloat(mem);
          const memMb = /GiB/.test(mem) ? value * 1024 : /KiB/.test(mem) ? value / 1024 : value;
          s.cpu.set(row.Name, { cpuPct: Number.isNaN(cpu) ? null : cpu, memMb: Number.isNaN(memMb) ? null : Math.round(memMb), at: Date.now() });
        } catch {
          // A partial line; the next refresh replaces it.
        }
      }
    });
    child.on('error', () => {});
    child.stderr.on('data', () => {});
  }

  // ---- Crashes, from Docker's own events: a server dying, being killed for memory, restarting.
  const APP_MEMORY_MB = Number.parseInt(LIMITS.app.memory, 10);
  const ordinal = (n) => {
    const tail = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th');
    return `${n}${tail}`;
  };

  function watchEvents(s) {
    const child = spawn('docker', ['events', '--filter', `label=educloud.live.session=${s.id}`, '--filter', 'type=container', '--format', '{{json .}}']);
    s.eventsProc = child;
    let buffer = '';
    child.stdout.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const raw of lines) {
        try {
          const e = JSON.parse(raw.trim());
          onContainerEvent(s, e.Action ?? e.status, e.Actor?.Attributes ?? {});
        } catch {
          // Not an event line.
        }
      }
    });
    child.on('error', () => {});
    child.stderr.on('data', () => {});
  }

  function onContainerEvent(s, action, attrs) {
    const name = attrs.name;
    if (!name || s.ended || s.removing.has(name)) return;
    const prefix = nameOf(s, '');
    const index = name.startsWith(prefix) ? s.apps.indexOf(name.slice(prefix.length)) : -1;
    // Only the app servers that are serving traffic now.
    if (index < 0) return;
    const label = `Server ${index + 1}`;
    const info = s.crash.get(name) ?? { crashes: 0, state: 'running', oom: false, toldAt: 0, toldRestart: false };
    s.crash.set(name, info);
    if (action === 'oom') {
      info.oom = true;
    } else if (action === 'die') {
      const code = Number(attrs.exitCode);
      const why = info.oom || code === 137 ? `it ran out of memory (${APP_MEMORY_MB} MB)` : code === 134 ? 'it ran out of JavaScript memory' : `it stopped with exit code ${code}`;
      info.oom = false;
      info.crashes += 1;
      info.state = 'crashed';
      const now = Date.now();
      info.lastAt = now;
      if (info.crashes === 1) {
        info.toldAt = now;
        event(s, 'bad', `${label} crashed: ${why}. It was holding every waiting request in memory.`);
      } else if (now - info.toldAt > 10_000) {
        info.toldAt = now;
        event(s, 'bad', `${label} crashed again (${ordinal(info.crashes)} time). Docker waits longer before each restart.`);
      }
    } else if (action === 'start' && info.state === 'crashed') {
      info.state = 'running';
      if (!info.toldRestart) {
        info.toldRestart = true;
        event(s, 'info', `${label} restarted. Everyone who kept refreshing hits it at once.`);
      }
      // Docker's stats stream does not follow a restarted container, so start it again.
      clearTimeout(s.statsTimer);
      s.statsTimer = setTimeout(() => watchStats(s), 1000);
    }
  }

  function components(s) {
    const list = [];
    const add = (alias, kind, label, limits, state = 'running', extra = {}) => {
      const stats = s.cpu.get(nameOf(s, alias));
      const share = stats?.cpuPct == null ? null : Math.min(100, Math.round(stats.cpuPct / Number(limits.cpus)));
      list.push({ id: alias, kind, label, cpuPct: state === 'crashed' ? null : share, memMb: state === 'crashed' ? null : (stats?.memMb ?? null), state, ...extra });
    };
    if (s.ports.proxy) add('proxy', 'proxy', 'Load balancer', LIMITS.proxy);
    s.apps.forEach((alias, i) => {
      const crash = s.crash.get(nameOf(s, alias));
      add(alias, 'app', `Server ${i + 1}`, LIMITS.app, crash?.state === 'crashed' ? 'crashed' : 'running', {
        restarts: crash?.crashes ?? 0,
        memLimitMb: APP_MEMORY_MB,
      });
    });
    s.retiring.forEach((alias) => add(alias, 'app', 'Old server', LIMITS.app, 'stopping'));
    s.workers.forEach((alias, i) => add(alias, 'worker', `Worker ${i + 1}`, LIMITS.worker));
    for (const role of s.has.extras) add(role, 'extra', EXTRA_LABELS[role] ?? role, LIMITS.extra);
    if (s.has.db) add('db', 'db', 'Database', LIMITS.db);
    if (s.has.cache) add('cache', 'cache', 'Redis', LIMITS.cache);
    return list;
  }

  // ---- Plain-language events from what is happening right now.
  function watchStory(s) {
    const flags = s.flags;
    const stats = s.stats;
    const all = components(s);
    // While servers are crashing (or just restarted), low CPU means "dead" or "fresh", not
    // "keeping up": hold back the good news.
    const crashing = all.some((c) => c.state === 'crashed') || !!flags.down || [...s.crash.values()].some((c) => Date.now() - (c.lastAt ?? 0) < 30_000);
    const component = (id) => all.find((c) => c.id === id);
    const hot = (c) => (c?.cpuPct ?? 0) >= 90;
    const db = component('db');
    if (hot(db) && !flags.dbHot) {
      flags.dbHot = true;
      event(s, 'bad', `The database is at its limit (${db.cpuPct}% CPU). Everything that needs it is waiting.`);
    } else if (flags.dbHot && !crashing && (db?.cpuPct ?? 0) < 60) {
      flags.dbHot = false;
      event(s, 'good', 'The database has room to breathe again.');
    }
    const apps = all.filter((c) => c.kind === 'app' && c.state === 'running');
    const allHot = apps.length > 0 && apps.every(hot);
    if (allHot && !flags.appsHot) {
      flags.appsHot = true;
      event(s, 'bad', apps.length === 1 ? 'Your only server is at 100% CPU.' : `All ${apps.length} servers are at their CPU limit.`);
    } else if (flags.appsHot && !crashing && apps.every((c) => (c.cpuPct ?? 0) < 60)) {
      flags.appsHot = false;
      event(s, 'good', 'Your servers are keeping up.');
    }
    if (!stats) return;
    const lastThree = stats.series.slice(-3);
    const down = lastThree.length === 3 && lastThree.filter((p) => p.crashed > 0 && p.crashed >= p.ok).length >= 2;
    if (down && !flags.down) {
      flags.down = true;
      event(s, 'bad', 'Your site is down. Everyone who opens it gets "500 Internal Server Error".');
    } else if (flags.down && stats.series.length >= 15 && stats.series.slice(-15).every((p) => !p.crashed)) {
      // Only once it has stayed up, not in the short gap between two crashes.
      flags.down = false;
      event(s, 'good', 'Your site is back up and has stayed up for 15 seconds.');
    }
    const lockWaits = stats.db?.lockWaits ?? 0;
    flags.lockQuiet = lockWaits === 0 ? (flags.lockQuiet ?? 0) + 1 : 0;
    if (lockWaits >= 3 && !flags.locks) {
      flags.locks = true;
      event(s, 'bad', `${lockWaits} requests are stuck waiting for a row another request has locked. They can only go one at a time.`);
    } else if (flags.locks && flags.lockQuiet >= 8) {
      flags.locks = false;
      event(s, 'good', 'Nobody is waiting on a lock now.');
    }
    const { good, slow, failed } = stats.recent;
    const total = good + slow + failed;
    const people = s.scenario.people.many;
    if (total >= 10) {
      const failPct = Math.round((failed / total) * 100);
      if (failPct >= 30 && !flags.failing) {
        flags.failing = true;
        event(s, 'bad', `${Math.round(failPct / 10)} in 10 ${people} are giving up or getting errors.`);
      } else if (flags.failing && failPct < 10) {
        flags.failing = false;
        event(s, 'good', `${people[0].toUpperCase()}${people.slice(1)} are getting through again.`);
      }
    }
    const last = stats.series.slice(-5);
    const refreshes = last.reduce((n, p) => n + p.refreshes, 0);
    const arrivals = last.reduce((n, p) => n + p.arrivals, 0);
    if (arrivals >= 10 && refreshes > arrivals * 0.5 && !flags.refreshing) {
      flags.refreshing = true;
      event(s, 'bad', `${people[0].toUpperCase()}${people.slice(1)} are pressing refresh. Every refresh is another request on top of the load.`);
    } else if (flags.refreshing && refreshes < arrivals * 0.1) {
      flags.refreshing = false;
    }
    const queued = last.reduce((n, p) => n + p.queued, 0);
    if (queued > 0 && !flags.queueing) {
      flags.queueing = true;
      event(s, 'info', `The waiting room is holding ${people} in line instead of letting them all in.`);
    } else if (flags.queueing && queued === 0) {
      flags.queueing = false;
    }
    for (const metric of s.scenario.truth) {
      // Downtime has its own "site is down" story above.
      if (!metric.mustBeZero || metric.id === 'downSeconds') continue;
      const value = stats.truth?.[metric.id];
      const key = `truth:${metric.id}`;
      // Counts can start again from zero (a fresh day, a fresh check); warn again if they climb.
      if (value === 0) flags[key] = 0;
      else if (value > 0 && !flags[key]) {
        flags[key] = value;
        event(s, 'bad', `${metric.label}: ${value}. This is a correctness bug, not just slowness.`);
      }
    }
  }

  async function poll(s) {
    if (!s.ports.crowd || s.ended) return;
    const res = await local(s.ports.crowd, 'GET', '/stats', undefined, 3000);
    if (res?.status === 200 && res.json) {
      s.stats = res.json;
      for (const note of s.stats.notes?.events ?? []) {
        if (note.seq > (s.noteSeen ?? 0)) {
          s.noteSeen = note.seq;
          event(s, note.kind, note.text);
        }
      }
      if (s.stats.check?.status === 'done' && s.stats.check.finishedAt !== s.gradedAt) {
        s.gradedAt = s.stats.check.finishedAt;
        s.lastCheck = grade(s, s.stats.check.result);
        event(s, s.lastCheck.passed ? 'good' : 'bad', s.lastCheck.passed ? 'Check passed: your design met the goal.' : `Check not passed: ${s.lastCheck.reasons[0]}`);
      }
    }
    watchStory(s);
  }

  function grade(s, result) {
    const { scenario } = s;
    const cost = designCost(scenario, s.decisions);
    const reasons = [];
    if (result.goodPct < scenario.goal.goodPct) {
      reasons.push(`${result.goodPct}% of ${scenario.people.many} ${scenario.outcomes.good}. The goal is ${scenario.goal.goodPct}%.`);
    }
    for (const metric of scenario.truth) {
      const value = result.truth?.[metric.id] ?? 0;
      if (!metric.mustBeZero || value <= 0) continue;
      reasons.push(
        metric.id === 'downSeconds'
          ? `The site was down for ${value} ${value === 1 ? 'second' : 'seconds'} with "500 Internal Server Error". It must stay up.`
          : `${metric.label}: ${value}. It must be zero.`,
      );
    }
    if (cost > scenario.budgetPerHour) reasons.push(`It costs ₹${cost}/hour. The budget is ₹${scenario.budgetPerHour}/hour.`);
    return { ...result, at: Date.now(), scenarioId: scenario.id, decisions: { ...s.decisions }, costPerHour: cost, passed: reasons.length === 0, reasons };
  }

  // ---- Starting a system.
  async function boot(s) {
    const plan = s.plan;
    const step = (i) => {
      s.steps.forEach((st, j) => {
        st.state = j < i ? 'done' : j === i ? 'active' : 'pending';
      });
    };
    step(0);
    await must(['network', 'create', '--internal', '--label', LABEL, s.network]);
    s.networks.push(s.network);
    await must(['network', 'create', '--label', LABEL, s.edge]);
    s.networks.push(s.edge);
    watchEvents(s);
    step(1);
    await startDatabase(s);
    s.has.db = true;
    if (plan.cache) await startCache(s);
    step(2);
    await runSetup(s, plan);
    await must(['update', '--cpus', LIMITS.db.cpus, nameOf(s, 'db')]);
    step(3);
    for (const role of plan.extras) await startExtra(s, plan, role);
    s.apps = await startApps(s, plan, s.gen);
    s.workers = await startWorkers(s, plan, s.gen);
    step(4);
    await startProxy(s, plan, s.apps);
    step(5);
    await startCrowd(s, plan);
    await local(s.ports.crowd, 'POST', '/level', { level: s.level });
    // Stopped while starting: nothing may begin watching it now.
    if (s.ended) return;
    s.steps.forEach((st) => {
      st.state = 'done';
    });
    s.status = 'live';
    event(s, 'good', `Your system is live. ${s.scenario.traffic[0].detail}.`);
    watchStats(s);
    s.timer = setInterval(() => void poll(s).catch(() => {}), 1000);
  }

  // ---- Changing a running system.
  async function reconcile(s, decisions) {
    const before = s.plan;
    const plan = livePlan(s.scenario, decisions);
    const envChanged = JSON.stringify(plan.env) !== JSON.stringify(before.env) || plan.cache !== before.cache;
    event(s, 'deploy', 'Deploying your changes…');

    if (plan.cache && !s.has.cache) {
      event(s, 'deploy', 'Starting Redis');
      await startCache(s);
    }
    // A part that is already running does not know about a cache added now (the train feed must publish to it).
    if (plan.cache && !before.cache) {
      for (const role of plan.extras.filter((r) => s.has.extras.has(r))) {
        await remove(s, role);
        s.has.extras.delete(role);
        await startExtra(s, plan, role);
      }
    }
    for (const role of plan.extras.filter((r) => !s.has.extras.has(r))) {
      event(s, 'deploy', `Starting ${EXTRA_LABELS[role] ?? role}`);
      await startExtra(s, plan, role);
    }
    if (envChanged) await runSetup(s, plan);

    const appsChanged = envChanged || plan.apps !== before.apps;
    if (appsChanged) {
      s.gen += 1;
      event(s, 'deploy', `Starting ${plan.apps === 1 ? '1 new server' : `${plan.apps} new servers`}`);
      const fresh = await startApps(s, plan, s.gen);
      const old = s.apps;
      await writeProxyConfig(s, plan, fresh);
      s.apps = fresh;
      s.retiring = old;
      event(s, 'deploy', 'Traffic moved to the new servers. Nobody was turned away.');
      // Let requests already on the old servers finish before they stop.
      setTimeout(() => {
        void Promise.all(old.map((alias) => remove(s, alias))).then(() => {
          s.retiring = s.retiring.filter((a) => !old.includes(a));
          watchStats(s);
          // Only the new design is running now.
          if (!s.ended && s.ports.crowd) void local(s.ports.crowd, 'POST', '/deployed', {});
        });
      }, 4000);
    } else if (JSON.stringify(plan.proxy) !== JSON.stringify(before.proxy)) {
      await writeProxyConfig(s, plan, s.apps);
      void local(s.ports.crowd, 'POST', '/deployed', {});
    }

    if (envChanged || plan.workers !== before.workers) {
      const oldWorkers = s.workers;
      s.workers = await startWorkers(s, plan, s.gen);
      await Promise.all(oldWorkers.map((alias) => remove(s, alias)));
    }
    for (const role of [...s.has.extras].filter((r) => !plan.extras.includes(r))) {
      await remove(s, role);
      s.has.extras.delete(role);
    }
    if (!plan.cache && s.has.cache) {
      await remove(s, 'cache');
      s.has.cache = false;
    }
    s.plan = plan;
    s.decisions = decisions;
    watchStats(s);
  }

  /** Removes every container and network that belongs to this system. */
  async function sweep(s) {
    const names = await docker(['ps', '-aq', '--filter', `label=educloud.live.session=${s.id}`]).catch(() => null);
    const ids = names?.stdout.split(/\s+/).filter(Boolean) ?? [];
    await Promise.all(ids.map((id) => docker(['rm', '-f', id]).catch(() => {})));
    for (const network of [s.network, s.edge]) await docker(['network', 'rm', network]).catch(() => {});
  }

  async function end(s, reason) {
    if (s.ended) return;
    s.ended = true;
    s.status = s.status === 'failed' ? 'failed' : 'ended';
    if (reason) s.endReason = reason;
    clearInterval(s.timer);
    clearTimeout(s.statsTimer);
    s.statsProc?.kill();
    s.eventsProc?.kill();
    await sweep(s);
    // A system stopped while starting or redeploying can still be creating containers. Left
    // behind, they would use up memory and Docker's limited supply of networks.
    for (const delay of [10_000, 40_000]) setTimeout(() => void sweep(s).catch(() => {}), delay).unref();
    s.endedAt = Date.now();
  }

  function find(authorization, id) {
    const s = sessions.get(id);
    if (!s || !same(String(authorization ?? '').replace(/^Bearer /, ''), s.token)) {
      throw new HttpError(404, 'live_not_found', 'This live system has ended. Start it again.');
    }
    s.lastPolled = Date.now();
    return s;
  }

  function view(s) {
    const stats = s.stats;
    const check = stats?.check?.status === 'running'
      ? { status: 'running', phase: stats.check.phase, startedAt: stats.check.startedAt, seconds: stats.check.seconds }
      : s.lastCheck
        ? { status: 'done', result: s.lastCheck }
        : stats?.check?.status === 'failed'
          ? { status: 'failed', error: 'The check could not finish. Try again.' }
          : { status: 'idle' };
    return {
      id: s.id,
      scenarioId: s.scenario.id,
      status: s.status,
      url: `/live/${s.id}/`,
      steps: s.steps,
      decisions: s.decisions,
      pending: s.pending,
      level: s.level,
      expiresAt: s.expiresAt,
      error: s.error,
      traffic: { perSecond: stats?.rate ?? 0, inflight: stats?.inflight ?? 0 },
      series: stats?.series ?? [],
      recent: stats?.recent ?? { good: 0, slow: 0, failed: 0 },
      db: stats?.db ?? null,
      cache: stats?.cache ?? null,
      truth: stats?.truth ?? null,
      components: components(s),
      events: s.events,
      check,
    };
  }

  // Ends systems nobody is watching, and any that reach their time limit.
  setInterval(() => {
    const now = Date.now();
    for (const s of sessions.values()) {
      if (!s.ended && (now - s.lastPolled > IDLE_MS || now > s.expiresAt)) void end(s, now > s.expiresAt ? 'time' : 'idle');
      if (s.ended && now - (s.endedAt ?? now) > 10 * 60_000) sessions.delete(s.id);
    }
  }, 5000).unref();

  return {
    images: LIVE_IMAGES,

    create({ scenarioId, studentKey, decisions }) {
      if (typeof studentKey !== 'string' || !STUDENT_PATTERN.test(studentKey)) throw new HttpError(400, 'bad_student', 'Invalid student key.');
      const scenario = designScenarios.find((x) => x.id === scenarioId);
      if (!scenario || scenario.status !== 'live') throw new HttpError(404, 'no_scenario', 'This scenario is not available yet.');
      const clean = cleanDecisions(scenario, decisions);
      if (!clean) throw new HttpError(400, 'bad_decisions', 'That design has an invalid choice.');
      const existing = [...sessions.values()].find((x) => x.owner === studentKey && !x.ended);
      if (existing) {
        if (existing.scenario.id === scenarioId) {
          existing.lastPolled = Date.now();
          return { id: existing.id, token: existing.token, proxyKey: existing.proxyKey, resumed: true };
        }
        void end(existing, 'replaced');
      }
      const running = [...sessions.values()].filter((x) => !x.ended).length;
      if (running >= maxSessions) throw new HttpError(503, 'lab_full', 'All live systems are in use. Try again in a few minutes.');

      const id = randomBytes(12).toString('hex');
      const s = {
        id,
        token: randomBytes(32).toString('hex'),
        proxyKey: randomBytes(32).toString('hex'),
        secret: randomBytes(24).toString('hex'),
        owner: studentKey,
        scenario,
        decisions: clean,
        plan: livePlan(scenario, clean),
        pending: null,
        status: 'starting',
        steps: scenario.bootSteps.map((label, i) => ({ id: String(i), label, state: 'pending' })),
        level: 'calm',
        network: `educloud-live-${id}`,
        edge: `educloud-live-${id}-edge`,
        networks: [],
        containers: new Set(),
        removing: new Set(),
        crash: new Map(),
        has: { db: false, cache: false, extras: new Set() },
        apps: [],
        retiring: [],
        workers: [],
        gen: 1,
        setupRuns: 0,
        ports: {},
        cpu: new Map(),
        events: [],
        flags: {},
        stats: null,
        lastCheck: null,
        createdAt: Date.now(),
        lastPolled: Date.now(),
        expiresAt: Date.now() + SESSION_MS,
        ended: false,
      };
      sessions.set(id, s);
      void boot(s).catch(async (error) => {
        if (s.ended) return;
        console.error(`[live] ${id} failed to start: ${error.message}`);
        s.status = 'failed';
        s.error = 'Your system could not start. Check that Docker is running, then try again.';
        await end(s, 'failed');
      });
      return { id, token: s.token, proxyKey: s.proxyKey, resumed: false };
    },

    state(authorization, id) {
      return view(find(authorization, id));
    },

    apply(authorization, id, decisions) {
      const s = find(authorization, id);
      if (s.status !== 'live') throw new HttpError(409, 'busy', s.status === 'updating' ? 'Your last change is still deploying.' : 'Your system is not running.');
      if (s.stats?.check?.status === 'running') throw new HttpError(409, 'checking', 'Wait for the check to finish before changing the design.');
      const clean = cleanDecisions(s.scenario, decisions);
      if (!clean) throw new HttpError(400, 'bad_decisions', 'That design has an invalid choice.');
      if (JSON.stringify(clean) === JSON.stringify(s.decisions)) return view(s);
      s.status = 'updating';
      s.pending = clean;
      void reconcile(s, clean)
        .then(() => {
          event(s, 'good', 'Your changes are live. Same URL, new design.');
        })
        .catch((error) => {
          console.error(`[live] ${id} deploy failed: ${error.message}`);
          event(s, 'bad', 'That change could not be deployed. Your previous design is still running.');
        })
        .finally(() => {
          if (s.ended) return;
          s.pending = null;
          s.status = 'live';
        });
      return view(s);
    },

    async traffic(authorization, id, level) {
      const s = find(authorization, id);
      const setting = s.scenario.traffic.find((t) => t.id === level);
      if (!setting) throw new HttpError(400, 'bad_level', 'Unknown traffic level.');
      if (s.status !== 'live' && s.status !== 'updating') throw new HttpError(409, 'not_live', 'Your system is not running.');
      if (s.stats?.check?.status === 'running') throw new HttpError(409, 'checking', 'A check is running. Traffic is set by the check.');
      const res = await local(s.ports.crowd, 'POST', '/level', { level });
      if (res?.status !== 200) throw new HttpError(502, 'crowd_down', 'Could not change the traffic. Try again.');
      if (s.level !== level) event(s, 'info', `${setting.clock}: ${setting.detail.toLowerCase()} (${setting.perSecond} ${s.scenario.people.many} a second).`);
      s.level = level;
      return view(s);
    },

    async check(authorization, id) {
      const s = find(authorization, id);
      if (s.status !== 'live') throw new HttpError(409, 'not_live', s.status === 'updating' ? 'Wait for your change to finish deploying.' : 'Your system is not running.');
      const res = await local(s.ports.crowd, 'POST', '/check', { warmupSeconds: 6, seconds: 20 });
      if (res?.status === 409) throw new HttpError(409, 'checking', 'A check is already running.');
      if (res?.status !== 202) throw new HttpError(502, 'crowd_down', 'Could not start the check. Try again.');
      s.lastCheck = null;
      const peak = s.scenario.traffic.find((t) => t.id === 'peak');
      event(s, 'info', `Check started: ${peak?.perSecond} ${s.scenario.people.many} a second for 20 seconds.`);
      s.level = 'peak';
      await poll(s);
      return view(s);
    },

    async end(authorization, id) {
      const s = find(authorization, id);
      await end(s, 'student');
      return { ok: true };
    },

    /** Serves the student's live app at /live/<id>/..., exactly as their load balancer answers it. */
    serve(req, res, pathname, search) {
      const match = pathname.match(/^\/live\/([a-f0-9]{24})(\/.*)?$/);
      if (!match) return false;
      const [, id, rest] = match;
      const s = sessions.get(id);
      const page = (status, title, body) => {
        res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        res.end(`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title}</title><body style="font-family:system-ui;padding:32px;text-align:center;color:#333"><h2>${title}</h2><p>${body}</p></body>`);
      };
      if (requireKey && !same(req.headers['x-live-key'], s?.proxyKey)) {
        page(404, 'This live system has ended', 'Start it again from the System Design Lab.');
        return true;
      }
      if (!s || s.ended || !s.ports.proxy) {
        page(404, s && !s.ended ? 'Starting up…' : 'This live system has ended', s && !s.ended ? 'Your system is still starting. Refresh in a few seconds.' : 'Start it again from the System Design Lab.');
        return true;
      }
      if (!rest) {
        res.writeHead(302, { location: `/live/${id}/${search}`, 'cache-control': 'no-store' });
        res.end();
        return true;
      }
      const headers = {};
      for (const [key, value] of Object.entries(req.headers)) if (!HOP_BY_HOP.has(key.toLowerCase())) headers[key] = value;
      headers.host = 'live.local';
      const upstream = http.request({ host: '127.0.0.1', port: s.ports.proxy, method: req.method, path: `${rest}${search}`, headers }, (up) => {
        const out = {};
        for (const [key, value] of Object.entries(up.headers)) if (!HOP_BY_HOP.has(key.toLowerCase())) out[key] = value;
        out['content-security-policy'] = `frame-ancestors ${frameAncestors()}`;
        out['x-robots-tag'] = 'noindex';
        res.writeHead(up.statusCode ?? 502, out);
        up.pipe(res);
      });
      upstream.setTimeout(60_000, () => upstream.destroy());
      upstream.on('error', () => {
        if (!res.headersSent) page(502, 'No answer from your load balancer', 'Your system may be restarting. Try again in a moment.');
        else res.destroy();
      });
      req.pipe(upstream);
      return true;
    },

    async missingImages() {
      const checks = await Promise.all(
        Object.values(LIVE_IMAGES).map(async (image) => {
          const result = await docker(['image', 'inspect', image], { timeoutMs: 8000 });
          return { image, missing: result.code !== 0 && /no such image/i.test(result.stderr) };
        }),
      );
      return checks.filter((c) => c.missing).map((c) => c.image);
    },

    /** Removes anything left by a previous server that stopped unexpectedly. */
    async cleanup() {
      const containers = await docker(['ps', '-aq', '--filter', `label=${LABEL}`]);
      await Promise.all(containers.stdout.split(/\s+/).filter(Boolean).map((c) => docker(['rm', '-f', c])));
      const networks = await docker(['network', 'ls', '-q', '--filter', `label=${LABEL}`]);
      await Promise.all(networks.stdout.split(/\s+/).filter(Boolean).map((n) => docker(['network', 'rm', n])));
    },

    active() {
      return [...sessions.values()].some((s) => !s.ended);
    },

    async shutdown() {
      await Promise.all([...sessions.values()].map((s) => end(s, 'shutdown')));
    },
  };
}

/**
 * The live lab's HTTP API, shared by the local Lab API and the AWS test bench.
 *
 *   POST   /v1/design/live              start (or resume) a live system       { scenarioId, studentKey, decisions? }
 *   GET    /v1/design/live/{id}         live state and measurements
 *   POST   /v1/design/live/{id}/design  deploy new choices                    { decisions }
 *   POST   /v1/design/live/{id}/traffic set the crowd                         { level: calm | busy | peak }
 *   POST   /v1/design/live/{id}/check   run the graded peak-traffic check
 *   DELETE /v1/design/live/{id}         stop and delete everything
 */
export function createLiveRoutes(live, { readJson, send, HttpError, preflight }) {
  return async function handle(req, res, pathname) {
    if (req.method === 'POST' && pathname === '/v1/design/live') {
      if (preflight) await preflight();
      send(res, 201, live.create(await readJson(req)));
      return true;
    }
    const match = pathname.match(/^\/v1\/design\/live\/([a-f0-9]{24})(?:\/(design|traffic|check))?$/);
    if (!match) return false;
    const [, id, action] = match;
    const auth = req.headers.authorization;
    if (!action && req.method === 'GET') send(res, 200, live.state(auth, id));
    else if (!action && req.method === 'DELETE') send(res, 200, await live.end(auth, id));
    else if (action && req.method === 'POST') {
      const body = await readJson(req);
      if (action === 'design') send(res, 200, live.apply(auth, id, body.decisions));
      else if (action === 'traffic') send(res, 200, await live.traffic(auth, id, body.level));
      else send(res, 200, await live.check(auth, id));
    } else throw new HttpError(405, 'method_not_allowed', 'Method not allowed.');
    return true;
  };
}
