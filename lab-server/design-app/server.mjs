/**
 * The System Design Lab's live app. One image runs every part of a student's system, chosen by ROLE:
 *
 *   api     the scenario's web app: its page at / and its JSON API under /api
 *   worker  background jobs, for designs that use a queue
 *   setup   one-shot: loads the scenario's data the first time, then applies database-side
 *           design choices (indexes, rules, pre-loaded caches)
 *   crowd   the simulated people using the system, and the live measurements
 *   other   extra parts a scenario needs, such as a slow bank or file storage
 *
 * The app's code is fixed. Students change the design around it (servers, caches, indexes,
 * queues, limits), so every difference they see comes from their design choices.
 */
import http from 'node:http';

import { startCrowd } from './lib/crowd.mjs';
import { createContext, redisClient } from './lib/stores.mjs';
import { ClientGone, HttpError, sendHtml, sendJson } from './lib/web.mjs';
import { scenarios } from './scenarios/index.mjs';

const { SCENARIO, ROLE = 'api' } = process.env;
const scenario = scenarios[SCENARIO];
if (!scenario) {
  console.error(`Unknown scenario: ${SCENARIO}`);
  process.exit(1);
}

function serve(handler, port = 3000) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://app.local');
    handler(req, res, url)
      .then((handled) => {
        if (handled === false) {
          req.resume();
          sendJson(res, 404, { error: 'Not found.' });
        }
      })
      .catch((error) => {
        req.resume();
        if (error instanceof ClientGone) return res.destroy();
        if (error instanceof HttpError) return sendJson(res, error.status, { error: error.message });
        // An overloaded database or cache shows up here as a timeout: report it like a real busy server.
        sendJson(res, 503, { error: 'The server is busy. Please try again.' });
      });
  });
  // Longer than the load balancer's idle time, so it never reuses a connection we already closed.
  server.keepAliveTimeout = 75_000;
  server.headersTimeout = 76_000;
  server.listen(port, '0.0.0.0');
  return server;
}

async function runApi() {
  const ctx = createContext();
  const handle = scenario.api(ctx);
  serve(async (req, res, url) => {
    // Says the process is up. It does not wait on the database, so a busy database never hides a running server.
    if (req.method === 'GET' && url.pathname === '/health') return sendJson(res, 200, { ok: true });
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      req.resume();
      return sendHtml(res, typeof scenario.page === 'function' ? scenario.page(ctx) : scenario.page);
    }
    return handle(req, res, url);
  });
}

/** Seeds once, then applies the design's database-side choices. Exits 0 when the database matches. */
async function runSetup() {
  // Building an index on a busy database can take a while. Setup waits as long as it needs.
  process.env.DB_STATEMENT_MS = '0';
  const ctx = createContext();
  const log = (text) => console.log(`__STEP__ ${text}`);
  await ctx.db.query('CREATE TABLE IF NOT EXISTS lab_state (key text PRIMARY KEY, value text NOT NULL)');
  const { rows } = await ctx.db.query("SELECT value FROM lab_state WHERE key = 'seeded'");
  if (!rows.length) {
    await scenario.seed(ctx.db, ctx);
    await ctx.db.query("INSERT INTO lab_state (key, value) VALUES ('seeded', 'yes')");
  }
  const previous = Object.fromEntries(
    (await ctx.db.query("SELECT key, value FROM lab_state WHERE key <> 'seeded'")).rows.map((r) => [r.key, r.value]),
  );
  const redis = redisClient({ enableOfflineQueue: true, maxRetriesPerRequest: 3 });
  if (scenario.migrate) await scenario.migrate(ctx.db, ctx.env, { redis, previous, log });
  const keys = scenario.settings ?? [];
  for (const key of keys) {
    await ctx.db.query(
      'INSERT INTO lab_state (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
      [key, ctx.env[key] ?? ''],
    );
  }
  await redis?.quit().catch(() => {});
  process.exit(0);
}

const role = ROLE.toLowerCase();
if (role === 'api') await runApi();
else if (role === 'setup') {
  await runSetup().catch((error) => {
    console.error(error);
    process.exit(1);
  });
} else if (role === 'crowd') startCrowd(scenario);
else if (role === 'worker' && scenario.worker) scenario.worker(createContext());
else if (scenario.roles?.[role]) await scenario.roles[role]({ serve, env: process.env });
else {
  console.error(`Scenario ${SCENARIO} has no role ${ROLE}`);
  process.exit(1);
}
