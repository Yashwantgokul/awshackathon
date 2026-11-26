/**
 * EduCloud Lab API: gives each student a locked-down Docker container and runs
 * their commands inside it. Local development only. It controls Docker on this
 * machine, so it binds to localhost unless LAB_HOST and LAB_ACCESS_TOKEN are set.
 */
import { spawn } from 'node:child_process';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import path from 'node:path';

import { huntLevels } from '../src/data/hunt-levels.ts';
import { labTasks } from '../src/data/lessons.ts';
import { createRoom, judgeUnlock } from '../src/services/mock/huntService.ts';
import { checkTask } from '../src/services/mock/labService.ts';

import { createDesktopBridge } from './desktop-bridge.mjs';
import { createDesignRunner } from './design-runner.mjs';
import { createSitesService } from './sites.mjs';

const PORT = Number(process.env.LAB_PORT ?? 8787);
const HOST = process.env.LAB_HOST ?? '127.0.0.1';
const ACCESS_TOKEN = process.env.LAB_ACCESS_TOKEN ?? '';
const IMAGE = process.env.LAB_IMAGE ?? 'educloud-lab:1';
const EXTRA_ORIGINS = (process.env.LAB_ALLOWED_ORIGINS ?? '').split(',').map((o) => o.trim()).filter(Boolean);

const SESSION_SECONDS = Number(process.env.LAB_SESSION_SECONDS ?? 45 * 60);
const IDLE_MS = Number(process.env.LAB_IDLE_SECONDS ?? 15 * 60) * 1000;
const EVICT_IDLE_MS = 2 * 60 * 1000;
const MAX_LABS = Number(process.env.LAB_MAX ?? 10);
const COMMAND_SECONDS = 10;
const MAX_CAPTURE = 1024 * 1024;
const MAX_DISPLAY_LINES = 400;
const MAX_COMMAND = 1000;
const MAX_BODY = 32 * 1024;

const HOME = '/home/student';
const LABEL = 'educloud.lab=1';
const UNLOCK_PREFIX = '__EDUCLOUD_UNLOCK__ ';
const NAME_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;
const STUDENT_PATTERN = /^[A-Za-z0-9_-]{4,64}$/;
const LOOPBACK = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

// Keys depend on this secret, so they cannot be worked out from the app's code.
const KEY_SECRET = randomBytes(32);

const WORKSPACE_FILES = {
  'Documents/welcome.txt': 'Welcome to your EduCloud computer.\nThis is real Linux. Explore, make mistakes and learn.\n',
  'Downloads/lesson-notes.txt': 'Tip: use ls to look around and cd to move between folders.\n',
  'Pictures/': null,
};

/** @type {Map<string, any>} */
const labs = new Map();

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const quote = (value) => `'${String(value).replace(/'/g, `'\\''`)}'`;
let design;
let desktop;
let sites;

function docker(args, { input = '', timeoutMs = 30000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn('docker', args, { windowsHide: true });
    const chunks = [];
    let size = 0;
    let stderr = '';
    let timedOut = false;
    let overflow = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);
    child.stdout.on('data', (chunk) => {
      if (overflow) return;
      size += chunk.length;
      if (size > MAX_CAPTURE) {
        overflow = true;
        child.kill('SIGKILL');
        return;
      }
      chunks.push(chunk);
    });
    child.stderr.on('data', (chunk) => {
      if (stderr.length < 64 * 1024) stderr += chunk.toString('utf8');
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout: Buffer.concat(chunks).toString('utf8'), stderr, timedOut, overflow });
    });
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

function parseFiles(entries) {
  const fs = { '/': 'dir', '/home': 'dir', [HOME]: 'dir' };
  for (const entry of entries) {
    const tab = entry.indexOf('\t');
    if (tab < 1) continue;
    fs[entry.slice(tab + 1)] = entry.slice(0, tab) === 'd' ? 'dir' : 'file';
  }
  return fs;
}

async function listFiles(lab) {
  const result = await docker(['exec', lab.name, 'bash', '-c', `find ${HOME} -printf '%y\\t%p\\0' | head -z -n 2000`]);
  if (result.code !== 0) throw await containerGone(lab, result);
  return parseFiles(result.stdout.split('\0'));
}

async function containerGone(lab, result) {
  if (/no such container|is not running/i.test(result.stderr)) {
    removeLab(lab);
    return new HttpError(404, 'session_ended', 'This session has ended. Start a new one to continue.');
  }
  console.error(`[lab] docker failed for ${lab.name}: ${result.stderr.trim().slice(0, 300)}`);
  return new HttpError(502, 'docker_failed', 'The virtual computer did not respond. Try again.');
}

async function seedFiles(lab, files, readOnly) {
  const script = ['set -e', `cd ${HOME}`];
  for (const [relative, content] of Object.entries(files)) {
    if (content === null) {
      script.push(`mkdir -p -- ${quote(relative)}`);
      continue;
    }
    const dir = path.posix.dirname(relative);
    if (dir !== '.') script.push(`mkdir -p -- ${quote(dir)}`);
    const encoded = Buffer.from(content, 'utf8').toString('base64');
    script.push(`base64 -d > ${quote(relative)} <<'__LAB_EOF__'`, encoded, '__LAB_EOF__');
  }
  // Rooms stay solvable even if a student runs rm by accident.
  if (readOnly) script.push(`chmod -R a-w ${HOME}`);
  const result = await docker(['exec', '-i', lab.name, 'bash', '--noprofile', '--norc', '-s'], {
    input: `${script.join('\n')}\n`,
  });
  if (result.code !== 0) throw await containerGone(lab, result);
}

function removeLab(lab) {
  if (labs.get(lab.id) === lab) labs.delete(lab.id);
  desktop?.close(lab);
  return docker(['rm', '-f', lab.name]).catch(() => {});
}

function makeRoom() {
  if (labs.size < MAX_LABS) return;
  const oldest = [...labs.values()].filter((l) => l.ready).sort((a, b) => a.lastUsed - b.lastUsed)[0];
  if (oldest && Date.now() - oldest.lastUsed > EVICT_IDLE_MS) {
    void removeLab(oldest);
    return;
  }
  throw new HttpError(503, 'labs_full', 'All virtual computers are busy. Try again in a few minutes.');
}

async function createLab({ kind, studentKey, levelId }) {
  if (kind !== 'workspace' && kind !== 'hunt') throw new HttpError(400, 'bad_kind', 'Unknown lab type.');
  if (typeof studentKey !== 'string' || !STUDENT_PATTERN.test(studentKey)) {
    throw new HttpError(400, 'bad_student', 'Invalid student key.');
  }
  const level = kind === 'hunt' ? huntLevels.find((l) => l.id === levelId) : null;
  if (kind === 'hunt' && !level) throw new HttpError(404, 'no_level', 'This room is not available.');

  // One running computer per student for each kind of lab.
  const owner = `${studentKey}:${kind}`;
  await Promise.all([...labs.values()].filter((l) => l.owner === owner).map(removeLab));
  makeRoom();

  const hasDesktop = kind === 'workspace' && desktop.available;
  const limits = hasDesktop
    ? { image: desktop.image, memory: '512m', cpus: '1', pids: '256', home: '64m', tmp: '64m' }
    : { image: IMAGE, memory: '128m', cpus: '0.25', pids: '64', home: '20m', tmp: '10m' };

  const id = randomBytes(12).toString('hex');
  const now = Date.now();
  const lab = {
    id,
    owner,
    kind,
    level,
    hasDesktop,
    desktopOn: false,
    desktopKey: null,
    desktopStart: null,
    desktopStream: null,
    key: null,
    token: randomBytes(32).toString('hex'),
    name: `educloud-lab-${id}`,
    cwd: HOME,
    expiresAt: now + SESSION_SECONDS * 1000,
    lastUsed: now,
    ready: false,
    queue: Promise.resolve(),
  };
  labs.set(id, lab);

  try {
    const run = await docker(
      [
        'run', '-d', '--rm', '--init',
        '--name', lab.name,
        '--label', LABEL,
        '--label', `educloud.expires=${lab.expiresAt}`,
        '--hostname', kind === 'hunt' ? 'kurinji' : 'educloud',
        '--network', 'none',
        '--memory', limits.memory,
        '--memory-swap', limits.memory,
        '--cpus', limits.cpus,
        '--pids-limit', limits.pids,
        '--cap-drop', 'ALL',
        '--security-opt', 'no-new-privileges',
        '--read-only',
        '--tmpfs', `${HOME}:rw,nosuid,nodev,size=${limits.home},uid=1000,gid=1000,mode=700`,
        '--tmpfs', `/tmp:rw,noexec,nosuid,nodev,size=${limits.tmp},uid=1000,gid=1000,mode=700`,
        '--user', '1000:1000',
        '--workdir', HOME,
        limits.image,
        'sleep', String(SESSION_SECONDS),
      ],
      { timeoutMs: 60000 },
    );
    if (run.code !== 0) {
      console.error(`[lab] could not start container: ${run.stderr.trim().slice(0, 300)}`);
      throw new HttpError(502, 'docker_failed', 'Could not start your virtual computer. Is Docker running?');
    }

    if (level) {
      const seed = createHmac('sha256', KEY_SECRET).update(studentKey).digest('hex');
      const room = createRoom(level, seed);
      lab.key = room.key;
      await seedFiles(lab, room.files, true);
    } else {
      await seedFiles(lab, hasDesktop ? { ...WORKSPACE_FILES, 'Desktop/': null } : WORKSPACE_FILES, false);
    }
    const fs = await listFiles(lab);
    lab.ready = true;
    lab.lastUsed = Date.now();
    return { id, token: lab.token, cwd: HOME, fs, expiresAt: lab.expiresAt, hasDesktop };
  } catch (error) {
    void removeLab(lab);
    throw error;
  }
}

function findLab(req, id) {
  const lab = labs.get(id);
  const supplied = Buffer.from((req.headers.authorization ?? '').replace(/^Bearer /, ''));
  const expected = Buffer.from(lab?.token ?? '');
  const valid = !!lab && supplied.length === expected.length && timingSafeEqual(supplied, expected);
  // The same answer for wrong tokens and unknown labs, so ids cannot be probed.
  if (!valid || !lab.ready) throw new HttpError(404, 'session_ended', 'This session has ended. Start a new one to continue.');
  if (Date.now() >= lab.expiresAt) {
    void removeLab(lab);
    throw new HttpError(404, 'session_ended', 'This session has ended. Start a new one to continue.');
  }
  lab.lastUsed = Date.now();
  return lab;
}

/** One request at a time per lab, so commands run in the order they were typed. */
function inOrder(lab, task) {
  const next = lab.queue.then(task, task);
  lab.queue = next.catch(() => {});
  return next;
}

function toLines(text, kind) {
  if (!text) return [];
  const lines = text.replace(/\r/g, '').split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines.map((line) => ({ kind, text: line }));
}

async function runCommand(lab, rawCommand, hintsUsed) {
  const command = typeof rawCommand === 'string' ? rawCommand.trim() : '';
  if (command.length > MAX_COMMAND) throw new HttpError(400, 'too_long', 'That command is too long.');
  if (!command) return { lines: [], cwd: lab.cwd };
  if (command === 'clear') return { lines: [], cwd: lab.cwd, clear: true };

  const marker = `__LAB_${randomBytes(8).toString('hex')}__`;
  const result = await docker(
    [
      'exec', '-i',
      '-e', `HOME=${HOME}`,
      '-e', 'USER=student',
      '-e', 'LANG=C.UTF-8',
      '-e', 'TERM=dumb',
      lab.name,
      'timeout', '-k', '1', String(COMMAND_SECONDS), 'lab-exec',
    ],
    { input: `${lab.cwd}\0${marker}\0${command}`, timeoutMs: (COMMAND_SECONDS + 4) * 1000 },
  );
  if (result.code === 125 || /no such container|is not running/i.test(result.stderr)) {
    throw await containerGone(lab, { ...result, stderr: result.stderr || 'is not running' });
  }

  if (!result.stdout.includes(marker) && /resource temporarily unavailable|OCI runtime exec failed/i.test(result.stderr)) {
    return {
      lines: [{ kind: 'error', text: 'Too many programs are running. Wait a few seconds and try again.' }],
      cwd: lab.cwd,
      exitCode: 1,
    };
  }

  const at = result.stdout.lastIndexOf(`\n${marker}\t`);
  let output = result.stdout;
  let status = result.code ?? 1;
  let fs = null;
  if (at >= 0) {
    output = result.stdout.slice(0, at);
    const [head, ...entries] = result.stdout.slice(at + 1).split('\0');
    const [, code, cwd] = head.split('\t');
    status = Number(code);
    if (cwd?.startsWith('/')) lab.cwd = cwd;
    fs = parseFiles(entries);
  }

  let attempt = null;
  const shown = [];
  for (const line of toLines(output, 'output')) {
    if (line.text.startsWith(UNLOCK_PREFIX)) {
      attempt = Buffer.from(line.text.slice(UNLOCK_PREFIX.length), 'base64').toString('utf8');
    } else {
      shown.push(line);
    }
  }
  if (attempt !== null && shown[shown.length - 1]?.text === '') shown.pop();

  const lines = shown.slice(0, MAX_DISPLAY_LINES);
  if (shown.length > MAX_DISPLAY_LINES) {
    lines.push({ kind: 'system', text: `… ${shown.length - MAX_DISPLAY_LINES} more lines. Narrow it down with grep, head or tail.` });
  }
  lines.push(...toLines(result.stderr, 'error').slice(0, 40));
  if (result.overflow) lines.push({ kind: 'system', text: 'Output was too long, so the command was stopped.' });
  else if (result.timedOut || status === 124 || status === 137) {
    lines.push({ kind: 'system', text: `Stopped after ${COMMAND_SECONDS} seconds. Commands here must finish quickly.` });
  }

  let unlocked;
  if (attempt !== null) {
    if (lab.kind === 'hunt') {
      const verdict = judgeUnlock(lab.level, lab.key, attempt, Number.isInteger(hintsUsed) ? hintsUsed : 3);
      lines.push(...verdict.lines);
      unlocked = verdict.unlocked;
    } else {
      lines.push({ kind: 'error', text: 'unlock: this command only works in Key Hunt rooms.' });
    }
  }
  return { lines, cwd: lab.cwd, fs: fs ?? (await listFiles(lab)), exitCode: status, unlocked };
}

async function createEntry(lab, { dir, name, type }) {
  if (type !== 'dir' && type !== 'file') throw new HttpError(400, 'bad_type', 'Choose a file or a folder.');
  if (typeof dir !== 'string' || typeof name !== 'string') throw new HttpError(400, 'bad_path', 'Invalid path.');
  const folder = path.posix.normalize(dir);
  if (folder !== HOME && !folder.startsWith(`${HOME}/`)) throw new HttpError(400, 'bad_path', 'You can only create items in your home folder.');
  if (!NAME_PATTERN.test(name) || name === '.' || name === '..') {
    return { fs: await listFiles(lab), error: 'Use letters, numbers, dots, dashes or underscores only.' };
  }
  const target = `${folder}/${name}`;
  const make = type === 'dir' ? `mkdir -- ${quote(target)}` : `: > ${quote(target)}`;
  const script = `[ -d ${quote(folder)} ] || exit 3\n[ -e ${quote(target)} ] && exit 4\n${make}\n`;
  const result = await docker(['exec', '-i', lab.name, 'bash', '--noprofile', '--norc', '-s'], { input: script });
  if (result.code === 3) return { fs: await listFiles(lab), error: 'That folder no longer exists.' };
  if (result.code === 4) return { fs: await listFiles(lab), error: `"${name}" already exists here.` };
  if (result.code !== 0) throw await containerGone(lab, result);
  return { fs: await listFiles(lab), error: null };
}

async function verifyTask(lab, taskId) {
  const task = Object.values(labTasks).find((t) => t.id === taskId);
  if (!task) throw new HttpError(404, 'no_task', 'This task is not available.');
  return checkTask(task, await listFiles(lab));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    if (!(req.headers['content-type'] ?? '').startsWith('application/json')) {
      reject(new HttpError(415, 'json_required', 'Send JSON.'));
      return;
    }
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > MAX_BODY) {
        reject(new HttpError(413, 'too_large', 'Request is too large.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        const parsed = body ? JSON.parse(body) : {};
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('not an object');
        resolve(parsed);
      } catch {
        reject(new HttpError(400, 'bad_json', 'Invalid JSON.'));
      }
    });
    req.on('error', reject);
  });
}

function send(res, status, body) {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

const originAllowed = (origin) => LOCAL_ORIGIN.test(origin) || EXTRA_ORIGINS.includes(origin);
const hostAllowed = (host) => !!ACCESS_TOKEN || LOOPBACK.test(host);
const FRAME_ORIGINS = ['http://localhost:*', 'https://localhost:*', 'http://127.0.0.1:*', 'https://127.0.0.1:*', ...EXTRA_ORIGINS];

function accessAllowed(req) {
  if (!ACCESS_TOKEN) return true;
  const supplied = Buffer.from(String(req.headers['x-lab-access'] ?? ''));
  const expected = Buffer.from(ACCESS_TOKEN);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

async function handle(req, res) {
  const origin = req.headers.origin;
  const ownPage = origin === `http://${req.headers.host}` || origin === `https://${req.headers.host}`;
  if (origin && !ownPage && !originAllowed(origin)) return send(res, 403, { error: 'origin_not_allowed', message: 'Origin not allowed.' });
  // Blocks DNS rebinding: a website cannot reach this API through its own hostname.
  if (!hostAllowed(req.headers.host ?? '')) {
    return send(res, 403, { error: 'host_not_allowed', message: 'Host not allowed.' });
  }
  if (origin) {
    res.setHeader('access-control-allow-origin', origin);
    res.setHeader('vary', 'origin');
    res.setHeader('access-control-allow-methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('access-control-allow-headers', 'content-type,authorization,x-lab-access');
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const { pathname, searchParams } = new URL(req.url, 'http://lab.local');
  if (req.method === 'GET' && pathname === '/health') return send(res, 200, { ok: true, labs: labs.size, max: MAX_LABS });
  // The viewer holds no secrets. Its stream needs a key from an authorized request.
  if (desktop.serve(req, res, pathname)) return undefined;
  // Site uploads carry their own signature, like an S3 presigned URL.
  const upload = sites.handleUpload(req, res, pathname, searchParams);
  if (upload) return upload;
  if (!accessAllowed(req)) return send(res, 401, { error: 'access_denied', message: 'Access denied.' });
  if (await sites.handleApi(req, res, pathname)) return undefined;

  if (req.method === 'POST' && pathname === '/v1/labs') {
    return send(res, 201, await createLab(await readJson(req)));
  }
  if (req.method === 'POST' && pathname === '/v1/design/runs') {
    const engine = await docker(['version', '--format', '{{.Server.Version}}'], { timeoutMs: 8000 });
    if (engine.code !== 0) {
      throw new HttpError(503, 'docker_down', 'Docker is not running. Open Docker Desktop, wait until it is ready, then try again.');
    }
    const missing = await design.missingImages();
    if (missing.length) throw new HttpError(503, 'images_missing', 'The test bench is not set up. Run: npm run lab:build');
    return send(res, 202, design.submit(await readJson(req)));
  }
  const designMatch = pathname.match(/^\/v1\/design\/runs\/([a-f0-9]{24})$/);
  if (designMatch) {
    if (req.method === 'GET') return send(res, 200, design.state(req.headers.authorization, designMatch[1]));
    if (req.method === 'DELETE') return send(res, 200, design.cancel(req.headers.authorization, designMatch[1]));
    return send(res, 405, { error: 'method_not_allowed', message: 'Method not allowed.' });
  }

  const match = pathname.match(/^\/v1\/labs\/([a-f0-9]{24})(?:\/(commands|files|verify|desktop))?$/);
  if (!match) return send(res, 404, { error: 'not_found', message: 'Not found.' });
  const [, id, action] = match;
  const lab = findLab(req, id);

  if (req.method === 'DELETE' && !action) {
    await removeLab(lab);
    return send(res, 200, { ok: true });
  }
  if (action === 'desktop') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed', message: 'Method not allowed.' });
    return send(res, 200, await desktop.open(lab));
  }
  if (req.method === 'GET' && action === 'files') {
    return send(res, 200, { fs: await inOrder(lab, () => listFiles(lab)) });
  }
  if (req.method === 'POST' && action) {
    const body = await readJson(req);
    const result = await inOrder(lab, () => {
      if (action === 'commands') return runCommand(lab, body.command, body.hintsUsed);
      if (action === 'files') return createEntry(lab, body);
      return verifyTask(lab, body.taskId);
    });
    return send(res, 200, result);
  }
  return send(res, 405, { error: 'method_not_allowed', message: 'Method not allowed.' });
}

async function removeOrphans() {
  const listed = await docker(['ps', '-aq', '--filter', `label=${LABEL}`]);
  const known = await Promise.all(
    listed.stdout.split(/\s+/).filter(Boolean).map(async (containerId) => {
      const inspect = await docker(['inspect', '--format', '{{.Name}}', containerId]);
      return { containerId, name: inspect.stdout.trim().replace(/^\//, '') };
    }),
  );
  const active = new Set([...labs.values()].map((l) => l.name));
  await Promise.all(known.filter((c) => !active.has(c.name)).map((c) => docker(['rm', '-f', c.containerId])));
}

async function reap() {
  const now = Date.now();
  await Promise.all(
    [...labs.values()]
      .filter((l) => l.ready && (now >= l.expiresAt || now - l.lastUsed > IDLE_MS))
      .map(removeLab),
  );
}

async function shutdown() {
  server.close();
  sites.stop();
  await design.shutdown();
  await Promise.all([...labs.values()].map(removeLab));
  process.exit(0);
}

const server = createServer((req, res) => {
  handle(req, res).catch((error) => {
    if (error instanceof HttpError) return send(res, error.status, { error: error.code, message: error.message });
    console.error('[lab] unexpected error', error);
    return send(res, 500, { error: 'server_error', message: 'Something went wrong.' });
  });
});
server.on('upgrade', (req, socket) => {
  try {
    desktop.upgrade(req, socket);
  } catch (error) {
    console.error('[lab] desktop connection failed', error);
    socket.destroy();
  }
});

async function start() {
  if (!LOOPBACK.test(HOST) && !ACCESS_TOKEN) {
    console.error('[lab] Refusing to listen beyond localhost without LAB_ACCESS_TOKEN, because this API controls Docker.');
    process.exit(1);
  }
  const image = await docker(['image', 'inspect', IMAGE]).catch(() => null);
  if (!image) {
    console.error('[lab] Could not run Docker. Start Docker Desktop and try again.');
    process.exit(1);
  }
  if (image.code !== 0) {
    console.error(`[lab] Image ${IMAGE} not found. Build it with: npm run lab:build`);
    process.exit(1);
  }
  await removeOrphans();
  design = createDesignRunner({ docker, HttpError });
  await design.cleanup();
  desktop = createDesktopBridge({
    docker,
    HttpError,
    labs,
    hostAllowed,
    frameOrigins: () => FRAME_ORIGINS,
    removeLab,
  });
  if (!(await desktop.prepare())) console.warn('[lab] Desktop image not found. Run npm run lab:build to enable the desktop.');
  sites = createSitesService({ HttpError, readJson, send });
  sites.startPublic();
  setInterval(() => void reap().catch(() => {}), Math.min(30000, Math.max(1000, SESSION_SECONDS * 250))).unref();
  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
  server.listen(PORT, HOST, () => console.log(`[lab] Lab API ready on http://${HOST}:${PORT} (max ${MAX_LABS} labs)`));
}

void start();
