/**
 * Results Day: a fictional university's results portal at 10:00 AM.
 *
 * The real behaviour students can feel:
 * - Password sign-in is deliberately expensive (PBKDF2), like real password storage, so it eats CPU.
 * - Without an index, finding one student's marks scans all 5,00,000 rows.
 * - "Cache after first read" barely helps: each student reads their own result once.
 *   Pre-loading every result before 10 AM does help, because then nothing reaches the database.
 */
import { pbkdf2, pbkdf2Sync, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

import { ClientGone, clientGone, createGate, readJson, readToken, sendJson, signToken } from '../lib/web.mjs';

const STUDENTS = 100000;
const PASSWORD = 'Results@2026';
const SALT = 'uptime-results-2026';
// Each sign-in costs real CPU, as it does on any site that stores passwords safely. The work is
// calibrated once per system to about 18 ms of CPU, so the lesson behaves the same on any machine.
const HASH_CPU_MS = 18;
const CACHE_SECONDS = 900;
const derive = promisify(pbkdf2);
// Each request builds the student's marksheet (with the university seal) before it waits for the
// database, and holds it until it can answer. A few hundred waiting requests fill a 128 MB server.
const MARKSHEET_KB = Number(process.env.MARKSHEET_KB ?? 120);
const prepareMarksheet = () => Buffer.alloc(MARKSHEET_KB * 1024, 0x2a);
// With "turn extra requests away", a server takes on at most this many requests at once.
const SHED_QUEUE = 40;

const SUBJECTS = [
  ['UU401', 'Design and Analysis of Algorithms'],
  ['UU402', 'Operating Systems'],
  ['UU403', 'Database Management Systems'],
  ['UU404', 'Computer Networks'],
  ['UU405', 'Environmental Science'],
];

export const regOf = (i) => `2026${String(i).padStart(6, '0')}`;
export function dobOf(i) {
  const d = new Date(Date.UTC(2004, 0, 1) + (i % 1000) * 86400000);
  return d.toISOString().slice(0, 10);
}

const FIRST = ['Aarthi', 'Abdul', 'Akash', 'Anitha', 'Arjun', 'Bala', 'Bhavya', 'Charan', 'Deepa', 'Dinesh', 'Divya', 'Fathima', 'Ganesh', 'Gokul', 'Harini', 'Hari', 'Indhu', 'Jaya', 'Karthik', 'Kavya', 'Lakshmi', 'Madhan', 'Meena', 'Mohammed', 'Nandhini', 'Naveen', 'Pooja', 'Prakash', 'Priya', 'Rahul', 'Ramya', 'Sanjay', 'Saranya', 'Shalini', 'Siva', 'Sneha', 'Surya', 'Swathi', 'Tamil', 'Vignesh', 'Yamini', 'Yusuf'];

function calibrate() {
  pbkdf2Sync('warm-up', SALT, 2000, 32, 'sha256');
  const trial = 20000;
  const started = process.hrtime.bigint();
  pbkdf2Sync(PASSWORD, SALT, trial, 32, 'sha256');
  const ms = Number(process.hrtime.bigint() - started) / 1e6;
  return Math.max(5000, Math.round((trial * HASH_CPU_MS) / Math.max(1, ms)));
}

async function seed(db) {
  const iterations = calibrate();
  const hash = pbkdf2Sync(PASSWORD, SALT, iterations, 32, 'sha256').toString('hex');
  await db.query("INSERT INTO lab_state (key, value) VALUES ('pbkdf2_iterations', $1)", [String(iterations)]);
  const names = FIRST.map((n) => `'${n}'`).join(',');
  const subjects = SUBJECTS.map(([code, name], i) => `(${i + 1}, '${code}', '${name}')`).join(',');
  await db.query(`
    CREATE TABLE students (reg_no text PRIMARY KEY, name text NOT NULL, dept text NOT NULL, dob date NOT NULL, pw_hash text NOT NULL);
    CREATE TABLE marks (reg_no text NOT NULL, code text NOT NULL, subject text NOT NULL, internal int NOT NULL, external int NOT NULL, grade text NOT NULL);
    INSERT INTO students (reg_no, name, dept, dob, pw_hash)
      SELECT '2026' || lpad(i::text, 6, '0'),
             (ARRAY[${names}])[1 + (i * 7919) % ${FIRST.length}] || ' ' || (ARRAY['A','B','K','M','P','R','S','V'])[1 + (i * 31) % 8],
             (ARRAY['CSE','IT','ECE','EEE','MECH','CIVIL'])[1 + i % 6],
             date '2004-01-01' + (i % 1000),
             '${hash}'
      FROM generate_series(1, ${STUDENTS}) i;
    INSERT INTO marks (reg_no, code, subject, internal, external, grade)
      SELECT reg_no, code, subject, internal, external,
             CASE WHEN internal + external >= 91 THEN 'O' WHEN internal + external >= 81 THEN 'A+'
                  WHEN internal + external >= 71 THEN 'A' WHEN internal + external >= 61 THEN 'B+'
                  WHEN internal + external >= 56 THEN 'B' WHEN internal + external >= 50 THEN 'C' ELSE 'U' END
      FROM (
        SELECT '2026' || lpad(i::text, 6, '0') AS reg_no, s.code, s.subject,
               22 + (i * 37 + s.n * 11) % 19 AS internal, 24 + (i * 53 + s.n * 7) % 37 AS external
        FROM generate_series(1, ${STUDENTS}) i CROSS JOIN (VALUES ${subjects}) AS s(n, code, subject)
      ) m;
    ANALYZE students;
    ANALYZE marks;`);
}

async function loadResult(reader, reg) {
  const { rows } = await reader.query(
    'SELECT code, subject, internal, external, grade FROM marks WHERE reg_no = $1 ORDER BY code',
    [reg],
  );
  return rows.length ? rows : null;
}

async function migrate(db, env, { redis, previous, log }) {
  if (env.INDEX === 'on') {
    if (previous.INDEX !== 'on') log('Building the index on register number');
    await db.query('CREATE INDEX IF NOT EXISTS marks_reg_no ON marks (reg_no)');
  } else {
    await db.query('DROP INDEX IF EXISTS marks_reg_no');
  }
  await db.query('ANALYZE marks');

  if (!redis) return;
  if (env.RESULTS !== previous.RESULTS || env.RESULTS === 'preload') {
    // Start each results mode from an empty cache, so its effect is measured fairly.
    await redis.flushall();
  }
  if (env.RESULTS === 'preload') {
    log('Pre-loading every result into Redis');
    const { rows } = await db.query(
      `SELECT reg_no, json_agg(json_build_array(code, subject, internal, external, grade) ORDER BY code)::text AS r
       FROM marks GROUP BY reg_no`,
    );
    for (let i = 0; i < rows.length; i += 2000) {
      const batch = redis.pipeline();
      for (const row of rows.slice(i, i + 2000)) batch.set(`r:${row.reg_no}`, row.r);
      await batch.exec();
    }
    log(`Pre-loaded ${rows.length.toLocaleString('en-IN')} results`);
  }
}

function api(ctx) {
  const { env, db, reader, redis, secret } = ctx;
  const mode = env.RESULTS ?? 'db';
  // "accept": the line has no limit and nothing is dropped, so under a crowd every waiting request
  // (and its marksheet) piles up in memory until the server runs out and crashes.
  // "shed": a short line; anyone beyond it, or waiting too long, is told "busy, try again" at once.
  const shed = env.OVERLOAD === 'shed';
  const line = shed ? { maxWaitMs: 6000, maxQueue: SHED_QUEUE } : { maxWaitMs: Infinity, dropAbandoned: false };
  // Two password checks at a time per server.
  const hashing = createGate(2, line);
  // As many result lookups as the server has database connections.
  const reading = createGate(Number(env.DB_POOL ?? 5), line);
  let iterations = null;
  const passwordWork = async () => {
    if (!iterations) {
      const { rows } = await db.query("SELECT value FROM lab_state WHERE key = 'pbkdf2_iterations'");
      iterations = Number(rows[0]?.value ?? 20000);
    }
    return iterations;
  };

  async function result(reg) {
    if ((mode === 'cache' || mode === 'preload') && redis) {
      const hit = await redis.get(`r:${reg}`).catch(() => null);
      if (hit) return JSON.parse(hit).map(([code, subject, internal, external, grade]) => ({ code, subject, internal, external, grade }));
    }
    const rows = await loadResult(reader, reg);
    if (rows && mode === 'cache' && redis) {
      const packed = JSON.stringify(rows.map((r) => [r.code, r.subject, r.internal, r.external, r.grade]));
      void redis.set(`r:${reg}`, packed, 'EX', CACHE_SECONDS).catch(() => {});
    }
    return rows;
  }

  // With "turn extra requests away", a server works on at most SHED_QUEUE requests at once and
  // answers the rest "busy" straight away, so its memory stays small whatever the crowd does.
  let working = 0;

  return async (req, res, url) => {
    if (shed && (url.pathname === '/api/login' || url.pathname === '/api/result')) {
      if (working >= SHED_QUEUE) {
        req.resume();
        return sendJson(res, 503, { error: 'So many students are checking results right now. Please try again in a moment.' });
      }
      working += 1;
      res.once('close', () => {
        working -= 1;
      });
    }
    if (req.method === 'GET' && url.pathname === '/api/config') {
      return sendJson(res, 200, { login: env.LOGIN === 'dob' ? 'dob' : 'password', students: STUDENTS });
    }
    if (req.method === 'POST' && url.pathname === '/api/login') {
      // The marksheet is prepared as soon as a student asks, and held until they get an answer.
      const sheet = prepareMarksheet();
      const body = await readJson(req, 4096);
      const reg = String(body.reg ?? '').trim();
      if (!/^2026\d{6}$/.test(reg)) return sendJson(res, 400, { error: 'Enter a 10-digit register number.' });
      if (env.LOGIN === 'dob') {
        const { rows } = await db.query('SELECT name FROM students WHERE reg_no = $1 AND dob = $2::date', [reg, String(body.dob ?? '1900-01-01')]);
        if (!rows.length) return sendJson(res, 401, { error: 'Register number and date of birth do not match.' });
      } else {
        const { rows } = await db.query('SELECT pw_hash FROM students WHERE reg_no = $1', [reg]);
        const work = await passwordWork();
        const given = await hashing(req, () => derive(String(body.password ?? ''), SALT, work, 32, 'sha256'));
        const stored = rows[0] ? Buffer.from(rows[0].pw_hash, 'hex') : null;
        if (!stored || !timingSafeEqual(given, stored)) return sendJson(res, 401, { error: 'Wrong register number or password.' });
      }
      return sendJson(res, 200, { token: signToken(secret, reg, 1800), sheetKb: sheet.length >> 10 });
    }
    if (req.method === 'GET' && url.pathname === '/api/result') {
      const sheet = prepareMarksheet();
      const reg = readToken(secret, req.headers.authorization);
      if (!reg) return sendJson(res, 401, { error: 'Please sign in again.' });
      if (shed && clientGone(req)) throw new ClientGone();
      const [subjects, who] = await Promise.all([
        reading(req, () => result(reg)),
        db.query('SELECT name, dept FROM students WHERE reg_no = $1', [reg]).then((r) => r.rows[0]),
      ]);
      if (!subjects || !who) return sendJson(res, 404, { error: 'No result found.' });
      return sendJson(res, 200, { reg, name: who.name, dept: who.dept, subjects, servedBy: env.HOSTNAME_LABEL ?? null, sheetKb: sheet.length >> 10 });
    }
    return false;
  };
}

const crowd = {
  // Real students wait several seconds on a results page before pressing refresh.
  patienceMs: 8000,
  goodMs: 5000,
  async journey(visit) {
    const i = 1 + Math.floor(Math.random() * STUDENTS);
    const reg = regOf(i);
    await visit.step('GET', '/');
    const config = await visit.step('GET', '/api/config');
    const credentials = config.json?.login === 'dob' ? { reg, dob: dobOf(i) } : { reg, password: PASSWORD };
    const login = await visit.step('POST', '/api/login', { body: credentials });
    if (login.status !== 200 || !login.json?.token) return 'failed';
    const result = await visit.step('GET', '/api/result', { headers: { authorization: `Bearer ${login.json.token}` } });
    if (result.status !== 200) return 'failed';
    return undefined;
  },
};

const page = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Uptime University · Results</title>
<style>
  :root { --ink:#14213d; --muted:#5b6475; --line:#e3e6ee; --brand:#7a1f2b; --gold:#c99a2e; --ok:#1d7a46; --bad:#b3261e; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color:var(--ink); background:#f4f5f8; }
  header { background:var(--brand); color:#fff; padding:14px 16px; display:flex; gap:12px; align-items:center; }
  header svg { flex:none; }
  header b { display:block; font-size:17px; letter-spacing:.2px; }
  header small { opacity:.85; font-size:12px; }
  .notice { background:#fff7e0; border-bottom:1px solid #f0dca0; padding:8px 16px; font-size:13px; }
  main { max-width:520px; margin:0 auto; padding:16px; }
  .card { background:#fff; border:1px solid var(--line); border-radius:14px; padding:16px; margin-bottom:14px; }
  h1 { font-size:18px; margin:0 0 4px; }
  p { margin:0 0 12px; color:var(--muted); font-size:14px; }
  label { display:block; font-size:13px; font-weight:600; margin:10px 0 6px; }
  input { width:100%; font-size:16px; padding:11px 12px; border:1px solid #cfd4df; border-radius:10px; }
  button { width:100%; margin-top:14px; font-size:16px; font-weight:700; padding:12px; border:0; border-radius:10px; background:var(--brand); color:#fff; }
  button:disabled { opacity:.6; }
  .link { background:none; color:var(--brand); padding:6px 0 0; margin:0; width:auto; font-weight:600; font-size:14px; }
  .status { margin-top:12px; font-size:14px; padding:10px 12px; border-radius:10px; display:none; }
  .status.wait { display:block; background:#eef2ff; }
  .status.queue { display:block; background:#fff7e0; }
  .status.bad { display:block; background:#fdecea; color:var(--bad); }
  table { width:100%; border-collapse:collapse; font-size:13.5px; }
  th, td { text-align:left; padding:8px 6px; border-bottom:1px solid var(--line); }
  th { color:var(--muted); font-weight:600; font-size:12px; }
  td.n { text-align:right; }
  .pass { color:var(--ok); font-weight:700; }
  .fail { color:var(--bad); font-weight:700; }
  .chip { display:inline-block; font-size:12px; font-weight:700; padding:4px 8px; border-radius:20px; background:#e7f6ee; color:var(--ok); }
  .chip.meh { background:#fff4d6; color:#8a5a00; }
  .chip.slow { background:#fdecea; color:var(--bad); }
  footer { text-align:center; font-size:11.5px; color:var(--muted); padding:8px 16px 24px; }
  .creds { background:#fff7e0; border:1px dashed var(--gold); border-radius:12px; padding:12px; margin:4px 0 12px; font-size:13.5px; }
  .creds b { color:var(--brand); }
  .creds p { margin:0 0 6px; color:var(--ink); font-size:13.5px; }
  .creds ul { list-style:none; padding:0; margin:6px 0 0; }
  .creds li { margin:0; }
  .creds .use { display:flex; justify-content:space-between; gap:8px; width:100%; margin:0 0 6px; padding:8px 10px; border-radius:8px; border:1px solid var(--line); background:#fff; color:var(--ink); font:inherit; font-size:13px; font-weight:600; text-align:left; cursor:pointer; }
  .creds .use span { color:var(--muted); font-weight:500; }
</style>
</head>
<body>
<header>
  <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff" opacity=".15"/><path d="M20 7l11 5v2H9v-2zM11 16h3v11h-3zm7 0h4v11h-4zm8 0h3v11h-3zM8 29h24v3H8z" fill="#fff"/></svg>
  <div><b>Uptime University</b><small>Office of the Controller of Examinations</small></div>
</header>
<div class="notice">📢 Nov/Dec 2026 semester results are published. Enter your details to view them.</div>
<main>
  <section class="card" id="login">
    <h1>Semester Results</h1>
    <p>B.E. / B.Tech · Nov/Dec 2026 Examinations</p>
    <div class="creds" id="creds">
      <p><b>Practice login</b> · every student in this practice system</p>
      <p>Register numbers: <b>2026000001</b> to <b>2026100000</b></p>
      <p id="credSecret">Password: <b>Results@2026</b> (the same for every student)</p>
      <ul id="credList"></ul>
    </div>
    <form id="form">
      <label for="reg">Register number</label>
      <input id="reg" inputmode="numeric" autocomplete="off" placeholder="10-digit register number" maxlength="10">
      <label for="secret" id="secretLabel">Password</label>
      <input id="secret" type="password" autocomplete="off" placeholder="Password">
      <button type="submit" id="go">View result</button>
      <button type="button" class="link" id="sample">Fill in a sample student</button>
    </form>
    <div class="status" id="status"></div>
  </section>
  <section class="card" id="result" hidden></section>
</main>
<footer>Practice system for the Uptime System Design Lab. The university and all data are fictional.</footer>
<script>
(() => {
  const $ = (id) => document.getElementById(id);
  let mode = 'password';
  let timer = null;
  const status = (kind, text) => { const s = $('status'); s.className = 'status ' + (kind || ''); s.textContent = text || ''; };

  async function call(method, path, body, token) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 30000);
    try {
      for (;;) {
        const res = await fetch(path, {
          method, signal: ctrl.signal,
          headers: Object.assign(body ? { 'content-type': 'application/json' } : {}, token ? { authorization: 'Bearer ' + token } : {}),
          body: body ? JSON.stringify(body) : undefined,
        });
        if (res.status === 503 && res.headers.get('x-waiting-room')) {
          status('queue', 'So many students are checking results that you are in a waiting room. This page will try again by itself…');
          await new Promise((r) => setTimeout(r, 2000));
          continue;
        }
        const data = await res.json().catch(() => ({}));
        return { status: res.status, data };
      }
    } finally { clearTimeout(t); }
  }

  // The practice data follows simple rules: student i has register number 2026 + i (6 digits),
  // the password Results@2026, and a birth date i days after 1 Jan 2004 (repeating every 1000).
  const regOf = (i) => '2026' + String(i).padStart(6, '0');
  const dobOf = (i) => new Date(Date.UTC(2004, 0, 1) + (i % 1000) * 86400000).toISOString().slice(0, 10);
  const pretty = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  function showCreds() {
    $('credSecret').innerHTML = mode === 'dob'
      ? 'This portal asks for the <b>date of birth</b> instead of a password. Each student has their own:'
      : 'Password: <b>Results@2026</b> (the same for every student)';
    $('credList').innerHTML = [1, 4821, 100000].map((i) =>
      '<li><button type="button" class="use" data-i="' + i + '">' + regOf(i) + '<span>' +
      (mode === 'dob' ? 'born ' + pretty(dobOf(i)) : 'Results@2026') + ' · tap to use</span></button></li>').join('');
  }
  $('credList').onclick = (e) => {
    const b = e.target.closest('.use');
    if (!b) return;
    const i = Number(b.dataset.i);
    $('reg').value = regOf(i);
    $('secret').value = mode === 'dob' ? dobOf(i) : 'Results@2026';
  };
  showCreds();

  fetch('api/config').then((r) => r.json()).then((c) => {
    mode = c.login;
    if (mode === 'dob') { $('secretLabel').textContent = 'Date of birth'; $('secret').type = 'date'; $('secret').placeholder = ''; }
    showCreds();
  }).catch(() => {});

  $('sample').onclick = () => {
    const i = 1 + Math.floor(Math.random() * 100000);
    $('reg').value = '2026' + String(i).padStart(6, '0');
    const d = new Date(Date.UTC(2004, 0, 1) + (i % 1000) * 86400000);
    $('secret').value = mode === 'dob' ? d.toISOString().slice(0, 10) : 'Results@2026';
  };

  $('form').onsubmit = async (e) => {
    e.preventDefault();
    const started = performance.now();
    $('go').disabled = true;
    $('result').hidden = true;
    timer = setInterval(() => status('wait', 'Waiting for the server… ' + ((performance.now() - started) / 1000).toFixed(1) + ' s'), 100);
    try {
      const creds = mode === 'dob' ? { reg: $('reg').value.trim(), dob: $('secret').value } : { reg: $('reg').value.trim(), password: $('secret').value };
      const failure = (r) => new Error(r.data.error || (r.status === 500
        ? '500 Internal Server Error. The results site has crashed. Please try again later.'
        : 'The server is busy (' + r.status + '). Please refresh and try again.'));
      const login = await call('POST', 'api/login', creds);
      if (login.status !== 200) throw failure(login);
      const r = await call('GET', 'api/result', null, login.data.token);
      if (r.status !== 200) throw failure(r);
      clearInterval(timer);
      const secs = (performance.now() - started) / 1000;
      status('', '');
      render(r.data, secs);
    } catch (err) {
      clearInterval(timer);
      status('bad', err.name === 'AbortError' ? 'The server did not answer in 30 seconds. Please try again.' : err.message);
    } finally {
      $('go').disabled = false;
    }
  };

  function render(d, secs) {
    let total = 0, points = 0; let arrear = false;
    const gp = { 'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'U': 0 };
    const rows = d.subjects.map((s) => {
      const t = s.internal + s.external; total += t; points += gp[s.grade] * 3; if (s.grade === 'U') arrear = true;
      return '<tr><td>' + s.code + '<br><small>' + s.subject + '</small></td><td class="n">' + s.internal + '</td><td class="n">' + s.external + '</td><td class="n"><b>' + s.grade + '</b></td></tr>';
    }).join('');
    const el = $('result');
    el.innerHTML = '<span class="chip' + (secs > 5 ? ' slow' : secs > 2 ? ' meh' : '') + '">Loaded in ' + secs.toFixed(2) + ' s</span>' +
      '<h1 style="margin-top:10px">' + d.name + '</h1><p>' + d.reg + ' · ' + d.dept + '</p>' +
      '<table><tr><th>Subject</th><th class="n">Int</th><th class="n">Ext</th><th class="n">Grade</th></tr>' + rows + '</table>' +
      (d.servedBy ? '<p style="margin:0 0 8px;font-size:12px">Served by ' + d.servedBy + '</p>' : '') +
      '<p style="margin-top:12px">SGPA <b>' + (points / (d.subjects.length * 3)).toFixed(2) + '</b> · Result <span class="' + (arrear ? 'fail">RA' : 'pass">PASS') + '</span></p>';
    el.hidden = false;
  }
})();
</script>
</body>
</html>`;

export default {
  id: 'results-day',
  /** Design settings the setup step remembers, so it knows what changed. */
  settings: ['INDEX', 'RESULTS', 'LOGIN'],
  seed,
  migrate,
  api,
  page,
  crowd,
};
