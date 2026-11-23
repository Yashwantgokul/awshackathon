/**
 * EduCloud lab session server. Runs inside one Fargate task per student session.
 *
 * - Every request needs the per-session token (x-session-token).
 * - Commands run as the unprivileged `student` user in a dash shell with a
 *   curated PATH (no network tools), in the student's home directory.
 * - The process exits on its own after MAX_MINUTES or IDLE_MINUTES, which stops
 *   the Fargate task, so a forgotten session can't keep billing.
 */
import { spawn } from 'node:child_process';
import { timingSafeEqual } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { lstat } from 'node:fs/promises';
import { join, normalize } from 'node:path';

const TOKEN = process.env.SESSION_TOKEN ?? '';
const PORT = Number(process.env.PORT ?? 8080);
const MAX_MS = Number(process.env.MAX_MINUTES ?? 30) * 60_000;
const IDLE_MS = Number(process.env.IDLE_MINUTES ?? 10) * 60_000;
const HOME = '/home/student';
const STUDENT = { uid: 1001, gid: 1001 };
const CMD_TIMEOUT_MS = 10_000;
const MAX_OUTPUT = 64 * 1024;
const MAX_COMMAND = 500;
const MAX_TREE = 2000;
const MARKER = '__EDUCLOUD_CWD__';

if (TOKEN.length < 32) {
  console.error('SESSION_TOKEN must be set and at least 32 characters');
  process.exit(1);
}

const startedAt = Date.now();
let lastActivity = Date.now();

setInterval(() => {
  const now = Date.now();
  if (now - startedAt > MAX_MS || now - lastActivity > IDLE_MS) {
    console.log('Session time is up, shutting down');
    process.exit(0);
  }
}, 15_000).unref();

const tokenBuf = Buffer.from(TOKEN);
function authorised(req) {
  const given = Buffer.from(String(req.headers['x-session-token'] ?? ''));
  return given.length === tokenBuf.length && timingSafeEqual(given, tokenBuf);
}

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 4096) {
        reject(new Error('Body too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}'));
      } catch {
        reject(new Error('Body must be JSON'));
      }
    });
    req.on('error', reject);
  });
}

function runCommand(command, cwd) {
  return new Promise((resolve) => {
    // `cd` happens inside the script so the final directory can be reported back.
    const script = `cd "$1" 2>/dev/null || cd "$HOME"; { eval "$2"; } 2>&1; code=$?; printf '\\n${MARKER}%s' "$(pwd)"; exit $code`;
    const child = spawn('/bin/dash', ['-c', script, 'sh', cwd, command], {
      ...STUDENT,
      cwd: HOME,
      env: { HOME, USER: 'student', LOGNAME: 'student', PATH: '/usr/local/labbin', PWD: HOME },
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    let out = '';
    let truncated = false;
    child.stdout.on('data', (c) => {
      if (out.length < MAX_OUTPUT) out += c.toString();
      else truncated = true;
    });
    const timer = setTimeout(() => child.kill('SIGKILL'), CMD_TIMEOUT_MS);
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      const at = out.lastIndexOf(`\n${MARKER}`);
      let text = at === -1 ? out : out.slice(0, at);
      const newCwd = at === -1 ? cwd : out.slice(at + 1 + MARKER.length).trim();
      if (signal === 'SIGKILL') text += '\n(stopped: the command took too long)';
      if (truncated) text += '\n(output cut off)';
      resolve({ output: text.replace(/\n$/, ''), cwd: newCwd.startsWith(HOME) ? newCwd : HOME, exitCode: code ?? 1 });
    });
  });
}

/** Same shape the app uses for its file map: absolute path -> 'dir' | 'file'. */
function tree() {
  const map = { '/': 'dir', '/home': 'dir', [HOME]: 'dir' };
  let count = 0;
  const walk = (dir, depth) => {
    if (depth > 6) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      // Hidden files stay out of the Files view, as `ls` hides them too.
      if (entry.name.startsWith('.')) continue;
      if (++count > MAX_TREE) return;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        map[path] = 'dir';
        walk(path, depth + 1);
      } else if (entry.isFile()) map[path] = 'file';
    }
  };
  walk(HOME, 0);
  return map;
}

async function kindOf(path) {
  const clean = normalize(path);
  if (clean !== HOME && !clean.startsWith(`${HOME}/`)) return null;
  try {
    const s = await lstat(clean);
    return s.isDirectory() ? 'dir' : s.isFile() ? 'file' : null;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  try {
    if (!authorised(req)) return send(res, 401, { message: 'Unauthorised' });
    lastActivity = Date.now();
    const url = new URL(req.url ?? '/', 'http://x');

    if (req.method === 'GET' && url.pathname === '/health') {
      return send(res, 200, { ok: true, uptimeMs: Date.now() - startedAt });
    }
    if (req.method === 'GET' && url.pathname === '/tree') {
      return send(res, 200, { fs: tree() });
    }
    if (req.method === 'POST' && url.pathname === '/exec') {
      const { command, cwd } = await readJson(req);
      if (typeof command !== 'string' || command.length > MAX_COMMAND) {
        return send(res, 400, { message: 'Command is missing or too long' });
      }
      const dir = typeof cwd === 'string' && normalize(cwd).startsWith(HOME) ? normalize(cwd) : HOME;
      return send(res, 200, await runCommand(command, dir));
    }
    if (req.method === 'POST' && url.pathname === '/verify') {
      const { path } = await readJson(req);
      if (typeof path !== 'string') return send(res, 400, { message: 'path is required' });
      return send(res, 200, { exists: await kindOf(path) });
    }
    if (req.method === 'POST' && url.pathname === '/shutdown') {
      send(res, 200, { ok: true });
      setTimeout(() => process.exit(0), 200);
      return;
    }
    return send(res, 404, { message: 'Not found' });
  } catch (error) {
    return send(res, 400, { message: error instanceof Error ? error.message : 'Bad request' });
  }
}).listen(PORT, () => console.log(`Lab server listening on ${PORT}`));
