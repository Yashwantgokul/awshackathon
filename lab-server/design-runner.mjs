/**
 * Deploys a student's design as real containers on a private Docker network,
 * load-tests it with k6, then deletes everything. One run at a time.
 */
import { randomBytes, timingSafeEqual } from 'node:crypto';

import { defaultDecisions, designCost, designScenarios, isDecisionActive } from '../src/data/design-scenarios.ts';

const LABEL = 'educloud.design=1';
const IMAGES = {
  app: 'educloud-design-app:1',
  db: 'postgres:16-alpine',
  cache: 'redis:7-alpine',
  proxy: 'nginx:1.27-alpine',
  k6: 'grafana/k6:1.0.0',
};
const LIMITS = {
  db: { memory: '256m', cpus: '0.5', pids: '64' },
  replica: { memory: '200m', cpus: '0.5', pids: '64' },
  cache: { memory: '48m', cpus: '0.25', pids: '16' },
  app: { memory: '96m', cpus: '0.5', pids: '32' },
  proxy: { memory: '32m', cpus: '0.5', pids: '16' },
  k6: { memory: '192m', cpus: '1', pids: '64' },
};
const PG_ARGS = [
  '-c', 'shared_buffers=24MB', '-c', 'work_mem=2MB', '-c', 'max_connections=40', '-c', 'jit=off',
  '-c', 'fsync=off', '-c', 'synchronous_commit=off', '-c', 'full_page_writes=off',
  '-c', 'wal_level=replica', '-c', 'max_wal_senders=3', '-c', 'hot_standby=on', '-c', 'max_wal_size=64MB',
  // Background maintenance would add random stalls and make runs unfair to compare.
  '-c', 'autovacuum=off', '-c', 'checkpoint_timeout=30min',
];
const RUN_LIMIT_MS = 170 * 1000;
const MAX_QUEUE = 3;
const RUNS_PER_HOUR = Number(process.env.LAB_DESIGN_RUNS_PER_HOUR ?? 20);
const KEEP_RESULT_MS = 10 * 60 * 1000;
const STUDENT_PATTERN = /^[A-Za-z0-9_-]{4,64}$/;
// Traffic ramps up first, so results are not skewed by cold caches and connections.
const WARMUP_SECONDS = 8;

const SCHEMAS = {
  'url-shortener': {
    seed: `CREATE TABLE links (id bigserial PRIMARY KEY, short_code text NOT NULL, url text NOT NULL);
INSERT INTO links (short_code, url)
  SELECT 'c' || lpad(i::text, 7, '0'), 'https://example.com/page/' || i FROM generate_series(1, 200000) i;`,
    table: 'links',
    indexes: { short_code: 'CREATE UNIQUE INDEX links_short_code ON links (short_code);' },
  },
  'news-feed': {
    seed: `CREATE TABLE posts (id bigserial PRIMARY KEY, author_id int NOT NULL, title text NOT NULL, created_at timestamptz NOT NULL);
INSERT INTO posts (author_id, title, created_at)
  SELECT (i % 1000) + 1, 'Post number ' || i, now() - (i || ' seconds')::interval FROM generate_series(1, 150000) i;`,
    table: 'posts',
    indexes: { author_time: 'CREATE INDEX posts_feed ON posts (author_id, created_at DESC);' },
  },
  'order-queue': {
    seed: `CREATE TABLE orders (id bigserial PRIMARY KEY, status text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());`,
    table: 'orders',
    indexes: {},
  },
};

const REQUESTS = {
  'url-shortener': `
    if (Math.random() < 0.05) {
      http.post(BASE + '/shorten', '{}', { timeout: '2s', tags: { name: 'write' } });
    } else {
      const id = Math.floor(Math.pow(Math.random(), 3) * 200000) + 1;
      http.get(BASE + '/r/c' + String(id).padStart(7, '0'), { timeout: '2s', tags: { name: 'read' } });
    }`,
  'news-feed': `
    if (Math.random() < 0.1) {
      http.post(BASE + '/posts', '{}', { timeout: '2s', tags: { name: 'write' } });
    } else {
      const user = Math.floor(Math.pow(Math.random(), 3) * 2000) + 1;
      http.get(BASE + '/feed/' + user, { timeout: '2s', tags: { name: 'read' } });
    }`,
  'order-queue': `
    http.post(BASE + '/orders', '{}', { timeout: '2s', tags: { name: 'order' } });`,
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const round = (value, digits = 0) => Number(value.toFixed(digits));

function k6Script(scenario) {
  const { rate, seconds } = scenario.load;
  return `import http from 'k6/http';
const BASE = 'http://proxy:8080';
export const options = {
  discardResponseBodies: true,
  summaryTrendStats: ['avg', 'p(50)', 'p(95)', 'p(99)', 'max'],
  thresholds: {
    'http_req_duration{scenario:load}': ['max>=0'],
    'http_req_failed{scenario:load}': ['rate>=0'],
    'http_reqs{scenario:load}': ['count>=0'],
  },
  scenarios: {
    warmup: { executor: 'ramping-arrival-rate', exec: 'send', startRate: 5, timeUnit: '1s', stages: [{ target: ${rate}, duration: '${WARMUP_SECONDS}s' }], preAllocatedVUs: 20, maxVUs: 60 },
    load: { executor: 'constant-arrival-rate', exec: 'send', startTime: '${WARMUP_SECONDS + 1}s', rate: ${rate}, timeUnit: '1s', duration: '${seconds}s', preAllocatedVUs: 30, maxVUs: 120 },
  },
};
export function send() {${REQUESTS[scenario.id]}
}
export function handleSummary(data) {
  return { stdout: '\\n__K6_SUMMARY__' + JSON.stringify(data.metrics) + '\\n' };
}
`;
}

function nginxConfig(instances) {
  const servers = Array.from({ length: instances }, (_, i) => `server app${i + 1}:3000;`).join(' ');
  return `pid /tmp/nginx.pid;
worker_processes 1;
error_log /dev/null crit;
events { worker_connections 1024; }
http {
  access_log off;
  client_body_temp_path /tmp/body;
  proxy_temp_path /tmp/proxy;
  fastcgi_temp_path /tmp/fastcgi;
  uwsgi_temp_path /tmp/uwsgi;
  scgi_temp_path /tmp/scgi;
  upstream app { ${servers} keepalive 64; }
  server {
    listen 8080;
    location / {
      proxy_pass http://app;
      proxy_http_version 1.1;
      proxy_set_header Connection "";
      proxy_connect_timeout 2s;
      proxy_read_timeout 5s;
    }
  }
}`;
}

function validate(scenario, supplied) {
  const decisions = defaultDecisions(scenario);
  for (const decision of scenario.decisions) {
    const value = supplied?.[decision.id];
    if (value === undefined) continue;
    if (!decision.options.some((o) => o.id === value)) return null;
    decisions[decision.id] = value;
  }
  const known = new Set(scenario.decisions.map((d) => d.id));
  if (supplied && Object.keys(supplied).some((key) => !known.has(key))) return null;
  return decisions;
}

function classify(scenario, measured, checks) {
  if (checks.latency && checks.errors && checks.backlog === false) return 'backlog';
  if (checks.latency && checks.errors && !checks.budget) return 'budget';
  if (checks.latency && checks.errors) return 'none';
  if ((measured.dbCpuPct ?? 0) >= 75 && (measured.dbCpuPct ?? 0) >= (measured.appCpuPct ?? 0)) return 'database';
  if ((measured.appCpuPct ?? 0) >= 75) return 'app';
  return 'waiting';
}

export function createDesignRunner({ docker, HttpError }) {
  /** @type {Map<string, any>} */
  const runs = new Map();
  const queue = [];
  const history = new Map();
  let active = null;

  async function must(args, options) {
    const result = await docker(args, options);
    if (result.code !== 0) throw new Error(`docker ${args[0]} failed: ${result.stderr.trim().slice(0, 240)}`);
    return result;
  }

  const stopIfCancelled = (run) => {
    if (run.cancelled) throw new Error('cancelled');
  };

  function startArgs(run, role, alias, limits, extra) {
    const name = `educloud-design-${run.id}-${alias}`;
    run.containers.push(name);
    return [
      'run', '-d', '--rm',
      '--name', name,
      '--label', LABEL,
      '--network', run.network,
      '--network-alias', alias,
      '--memory', limits.memory,
      '--memory-swap', limits.memory,
      '--cpus', limits.cpus,
      '--pids-limit', limits.pids,
      '--cap-drop', 'ALL',
      '--security-opt', 'no-new-privileges',
      '--read-only',
      ...extra,
    ];
  }

  async function waitUntil(run, check, label, timeoutMs = 45000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      stopIfCancelled(run);
      if (await check()) return;
      await sleep(250);
    }
    throw new Error(`${label} did not become ready`);
  }

  const dbName = (run) => `educloud-design-${run.id}-db`;

  async function sql(run, statements) {
    await must(['exec', '-i', dbName(run), 'psql', '-U', 'postgres', '-q', '-v', 'ON_ERROR_STOP=1', '-f', '-'], {
      input: statements,
      timeoutMs: 60000,
    });
  }

  async function startDatabase(run, alias, limits, command) {
    const name = `educloud-design-${run.id}-${alias}`;
    await must(
      [
        ...startArgs(run, 'db', alias, limits, [
          '--user', '70:70',
          '--tmpfs', '/var/lib/postgresql/data:rw,size=150m,uid=70,gid=70,mode=700',
          '--tmpfs', '/var/run/postgresql:rw,size=1m,uid=70,gid=70,mode=775',
          '--tmpfs', '/tmp:rw,size=8m,uid=70,gid=70,mode=700',
          '-e', 'POSTGRES_HOST_AUTH_METHOD=trust',
          ...(command ? ['--entrypoint', 'sh'] : []),
        ]),
        IMAGES.db,
        ...(command ? ['-c', command] : PG_ARGS),
      ],
      { timeoutMs: 60000 },
    );
    await waitUntil(run, async () => (await docker(['exec', name, 'pg_isready', '-q', '-h', '127.0.0.1', '-U', 'postgres'])).code === 0, 'Database');
  }

  async function startCache(run) {
    await must([
      ...startArgs(run, 'cache', 'cache', LIMITS.cache, ['--user', '999:1000', '--tmpfs', '/data:rw,size=4m,uid=999,gid=1000']),
      IMAGES.cache, 'redis-server', '--save', '', '--appendonly', 'no', '--maxmemory', '32mb', '--maxmemory-policy', 'allkeys-lru',
    ]);
    const name = `educloud-design-${run.id}-cache`;
    await waitUntil(run, async () => (await docker(['exec', name, 'redis-cli', 'ping'])).stdout.includes('PONG'), 'Cache');
  }

  async function startApp(run, role, alias, env) {
    const pairs = Object.entries({ SCENARIO: run.scenario.id, ROLE: role, ...env }).flatMap(([k, v]) => ['-e', `${k}=${v}`]);
    await must([
      ...startArgs(run, 'app', alias, LIMITS.app, ['--tmpfs', '/tmp:rw,size=4m', ...pairs]),
      IMAGES.app,
    ]);
  }

  async function startProxy(run, instances) {
    const config = Buffer.from(nginxConfig(instances)).toString('base64');
    await must([
      ...startArgs(run, 'proxy', 'proxy', LIMITS.proxy, [
        '--user', '101:101',
        '--tmpfs', '/tmp:rw,size=4m,uid=101,gid=101',
        '-e', `NGINX_CONFIG=${config}`,
        '--entrypoint', 'sh',
      ]),
      IMAGES.proxy, '-c', 'printf %s "$NGINX_CONFIG" | base64 -d > /tmp/nginx.conf && exec nginx -c /tmp/nginx.conf -g "daemon off;"',
    ]);
    const name = `educloud-design-${run.id}-proxy`;
    await waitUntil(run, async () => (await docker(['exec', name, 'wget', '-q', '-O', '/dev/null', 'http://127.0.0.1:8080/health'])).code === 0, 'Load balancer');
  }

  async function sampleCpu(run, into) {
    const result = await docker(['stats', '--no-stream', '--format', '{{.Name}} {{.CPUPerc}}', ...run.containers], { timeoutMs: 8000 }).catch(() => null);
    if (!result || result.code !== 0) return;
    for (const line of result.stdout.split('\n')) {
      const [name, value] = line.trim().split(/\s+/);
      if (!name || !value) continue;
      const percent = Number.parseFloat(value);
      const alias = name.split('-').pop();
      const role = alias === 'db' || alias === 'replica' ? 'db' : /^app\d+$/.test(alias) ? 'app' : null;
      if (!role || Number.isNaN(percent)) continue;
      const limit = Number(role === 'db' ? LIMITS.db.cpus : LIMITS.app.cpus) * 100;
      into[role] = Math.max(into[role] ?? 0, Math.min(100, (percent / limit) * 100));
    }
  }

  async function loadTest(run) {
    const { seconds } = run.scenario.load;
    const cpu = {};
    const samplers = [0.4, 0.75].map((share) => Math.round((WARMUP_SECONDS + 2 + seconds * share) * 1000)).map((delay) =>
      sleep(delay).then(() => (run.cancelled ? undefined : sampleCpu(run, cpu))),
    );
    const name = `educloud-design-${run.id}-k6`;
    run.containers.push(name);
    const result = await docker(
      [
        'run', '--rm', '-i',
        '--name', name,
        '--label', LABEL,
        '--network', run.network,
        '--memory', LIMITS.k6.memory,
        '--memory-swap', LIMITS.k6.memory,
        '--cpus', LIMITS.k6.cpus,
        '--pids-limit', LIMITS.k6.pids,
        '--cap-drop', 'ALL',
        '--security-opt', 'no-new-privileges',
        '--read-only',
        '--tmpfs', '/tmp:rw,size=8m',
        IMAGES.k6, 'run', '--quiet', '--no-color', '--log-output=none', '-',
      ],
      { input: k6Script(run.scenario), timeoutMs: (WARMUP_SECONDS + seconds + 35) * 1000 },
    );
    run.containers = run.containers.filter((c) => c !== name);
    await Promise.all(samplers);
    stopIfCancelled(run);
    const at = result.stdout.lastIndexOf('__K6_SUMMARY__');
    if (at < 0) throw new Error(`k6 returned no results: ${result.stderr.trim().slice(0, 240)}`);
    const metrics = JSON.parse(result.stdout.slice(at + '__K6_SUMMARY__'.length).split('\n')[0]);
    const duration = metrics['http_req_duration{scenario:load}']?.values;
    const reqs = metrics['http_reqs{scenario:load}']?.values;
    const failed = metrics['http_req_failed{scenario:load}']?.values;
    if (!duration || !reqs) throw new Error('k6 sent no requests');
    const requests = reqs.count ?? 0;
    const dropped = metrics.dropped_iterations?.values?.count ?? 0;
    const failures = (failed?.rate ?? 0) * requests;
    return {
      p50Ms: round(duration['p(50)'] ?? 0, 1),
      p95Ms: round(duration['p(95)'] ?? 0, 1),
      p99Ms: round(duration['p(99)'] ?? 0, 1),
      requests,
      dropped,
      requestsPerSecond: round(requests / seconds, 1),
      errorPct: requests + dropped ? round(((failures + dropped) / (requests + dropped)) * 100, 2) : 100,
      dbCpuPct: cpu.db === undefined ? null : round(cpu.db),
      appCpuPct: cpu.app === undefined ? null : round(cpu.app),
    };
  }

  async function execute(run) {
    const { scenario, decisions } = run;
    const schema = SCHEMAS[scenario.id];
    const instances = Number(decisions.instances);
    const useQueue = decisions.processing === 'queue';
    const useCache = decisions.cache === 'redis' || useQueue;
    const useReplica = decisions.replica === 'one';

    run.stage = 'provisioning';
    await must(['network', 'create', '--internal', '--label', LABEL, run.network]);
    run.networkCreated = true;
    await startDatabase(run, 'db', LIMITS.db);
    if (useCache) await startCache(run);
    stopIfCancelled(run);

    run.stage = 'seeding';
    await sql(run, schema.seed);
    const index = schema.indexes[decisions.index];
    if (index) await sql(run, index);
    await sql(run, `VACUUM ANALYZE ${schema.table};\nCHECKPOINT;`);
    if (useReplica) {
      await must(['exec', dbName(run), 'sh', '-c', `echo 'host replication all all trust' >> "$PGDATA/pg_hba.conf"`]);
      await sql(run, 'SELECT pg_reload_conf();');
      const args = PG_ARGS.map((a) => (a === '-c' ? a : `'${a}'`)).join(' ');
      await startDatabase(
        run,
        'replica',
        LIMITS.replica,
        `until pg_basebackup -h db -U postgres -D "$PGDATA" -R -X stream; do rm -rf "$PGDATA"/* ; sleep 1; done; exec postgres ${args}`,
      );
    }
    stopIfCancelled(run);

    run.stage = 'deploying';
    const env = {
      MODE: useQueue ? 'queue' : 'sync',
      ...(useCache ? { REDIS_HOST: 'cache' } : {}),
      ...(useReplica ? { REPLICA_HOST: 'replica' } : {}),
    };
    await Promise.all(Array.from({ length: instances }, (_, i) => startApp(run, 'api', `app${i + 1}`, env)));
    if (useQueue) {
      const workers = Number(decisions.workers);
      await Promise.all(Array.from({ length: workers }, (_, i) => startApp(run, 'worker', `worker${i + 1}`, env)));
    }
    await startProxy(run, instances);
    stopIfCancelled(run);

    run.stage = 'loadtest';
    const measured = await loadTest(run);

    run.stage = 'analysis';
    let backlogPct = null;
    if (scenario.target.backlogPct !== undefined) {
      const counts = await must([
        'exec', dbName(run), 'psql', '-U', 'postgres', '-At', '-c',
        "SELECT count(*) FILTER (WHERE status <> 'paid'), count(*) FROM orders",
      ]);
      const [pending, total] = counts.stdout.trim().split('|').map(Number);
      backlogPct = total ? round((pending / total) * 100, 1) : 0;
    }

    const costPerHour = designCost(scenario, decisions);
    const checks = {
      latency: measured.p95Ms <= scenario.target.p95Ms,
      errors: measured.errorPct <= scenario.target.errorPct,
      budget: costPerHour <= scenario.budgetPerHour,
      backlog: scenario.target.backlogPct === undefined ? null : backlogPct <= scenario.target.backlogPct,
    };
    const bottleneck = classify(scenario, measured, checks);
    run.result = {
      runId: run.id,
      scenarioId: scenario.id,
      decisions,
      finishedAt: Date.now(),
      passed: checks.latency && checks.errors && checks.budget && checks.backlog !== false,
      checks,
      ...measured,
      targetRate: scenario.load.rate,
      costPerHour,
      backlogPct,
      bottleneck,
      advice: bottleneck === 'none' ? scenario.lesson : scenario.hints[bottleneck],
    };
  }

  async function teardown(run) {
    await Promise.all(run.containers.map((name) => docker(['rm', '-f', name]).catch(() => {})));
    run.containers = [];
    if (run.networkCreated) await docker(['network', 'rm', run.network]).catch(() => {});
  }

  async function process_() {
    if (active || !queue.length) return;
    const run = queue.shift();
    if (run.cancelled) {
      void process_();
      return;
    }
    active = run;
    run.status = 'running';
    const limit = setTimeout(() => {
      run.timedOut = true;
      run.cancelled = true;
    }, RUN_LIMIT_MS);
    try {
      await execute(run);
      run.stage = 'teardown';
      await teardown(run);
      run.status = 'done';
    } catch (error) {
      await teardown(run);
      if (run.timedOut) {
        run.status = 'failed';
        run.error = 'This run took too long and was stopped. Try again.';
      } else if (run.cancelled) {
        run.status = 'cancelled';
      } else {
        console.error(`[design] run ${run.id} failed: ${error.message}`);
        run.status = 'failed';
        run.error = 'The deployment failed. Check that Docker is running, then try again.';
      }
    } finally {
      clearTimeout(limit);
      run.finishedAt = Date.now();
      active = null;
      void process_();
    }
  }

  function prune() {
    const now = Date.now();
    for (const [id, run] of runs) {
      if (run.finishedAt && now - run.finishedAt > KEEP_RESULT_MS) runs.delete(id);
    }
  }

  function findRun(authorization, id) {
    const run = runs.get(id);
    const supplied = Buffer.from((authorization ?? '').replace(/^Bearer /, ''));
    const expected = Buffer.from(run?.token ?? '');
    if (!run || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      throw new HttpError(404, 'run_not_found', 'This run is no longer available.');
    }
    return run;
  }

  return {
    submit({ scenarioId, decisions, studentKey }) {
      prune();
      if (typeof studentKey !== 'string' || !STUDENT_PATTERN.test(studentKey)) throw new HttpError(400, 'bad_student', 'Invalid student key.');
      const scenario = designScenarios.find((s) => s.id === scenarioId);
      if (!scenario) throw new HttpError(404, 'no_scenario', 'This scenario is not available.');
      const clean = validate(scenario, decisions);
      if (!clean) throw new HttpError(400, 'bad_decisions', 'That design has an invalid choice.');
      for (const decision of scenario.decisions) {
        if (!isDecisionActive(decision, clean)) clean[decision.id] = decision.options[0].id;
      }
      const running = [...runs.values()].some((r) => r.owner === studentKey && (r.status === 'queued' || r.status === 'running'));
      if (running) throw new HttpError(409, 'run_active', 'You already have a design running.');
      if (queue.length >= MAX_QUEUE) throw new HttpError(503, 'queue_full', 'The test bench is busy. Try again in a minute.');
      const now = Date.now();
      const recent = (history.get(studentKey) ?? []).filter((t) => now - t < 3600000);
      if (recent.length >= RUNS_PER_HOUR) throw new HttpError(429, 'quota', 'You have used your test runs for this hour.');
      history.set(studentKey, [...recent, now]);

      const id = randomBytes(12).toString('hex');
      const run = {
        id,
        token: randomBytes(32).toString('hex'),
        owner: studentKey,
        scenario,
        decisions: clean,
        status: 'queued',
        stage: 'queued',
        network: `educloud-design-${id}`,
        networkCreated: false,
        containers: [],
        cancelled: false,
      };
      runs.set(id, run);
      queue.push(run);
      void process_();
      return { id, token: run.token };
    },

    state(authorization, id) {
      const run = findRun(authorization, id);
      return {
        id: run.id,
        status: run.status,
        stage: run.stage,
        queuePosition: run.status === 'queued' ? queue.indexOf(run) + 1 : 0,
        error: run.error,
        result: run.result,
      };
    },

    cancel(authorization, id) {
      const run = findRun(authorization, id);
      if (run.status === 'queued') {
        queue.splice(queue.indexOf(run), 1);
        run.status = 'cancelled';
        run.finishedAt = Date.now();
      } else if (run.status === 'running') {
        run.cancelled = true;
        void Promise.all(run.containers.map((name) => docker(['rm', '-f', name]).catch(() => {})));
      }
      return { ok: true };
    },

    /** Removes anything left by a previous server that stopped unexpectedly. */
    async cleanup() {
      const containers = await docker(['ps', '-aq', '--filter', `label=${LABEL}`]);
      await Promise.all(containers.stdout.split(/\s+/).filter(Boolean).map((c) => docker(['rm', '-f', c])));
      const networks = await docker(['network', 'ls', '-q', '--filter', `label=${LABEL}`]);
      await Promise.all(networks.stdout.split(/\s+/).filter(Boolean).map((n) => docker(['network', 'rm', n])));
    },

    async shutdown() {
      queue.length = 0;
      if (active) {
        active.cancelled = true;
        await teardown(active);
      }
    },

    async missingImages() {
      const checks = await Promise.all(
        Object.values(IMAGES).map(async (image) => {
          const result = await docker(['image', 'inspect', image], { timeoutMs: 8000 });
          return { image, missing: result.code !== 0 && /no such image/i.test(result.stderr) };
        }),
      );
      return checks.filter((c) => c.missing).map((c) => c.image);
    },
  };
}
