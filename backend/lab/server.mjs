/**
 * EduCloud lab session server. Runs inside one Fargate task per student session.
 *
 * - Every request needs the per-session token (x-session-token).
 * - Commands run as the unprivileged `student` user in a real bash shell.
 * - /terminal-socket gives a full interactive terminal (a PTY) over a websocket. The shell
 *   runs in tmux, so it is still there after a dropped connection.
 * - /desktop/start launches the XFCE desktop; /desktop-socket relays its VNC stream.
 * - The process exits on its own after MAX_MINUTES or IDLE_MINUTES, which stops
 *   the Fargate task, so a forgotten session can't keep billing.
 */
import { spawn } from 'node:child_process';
import { connect } from 'node:net';
import pty from 'node-pty';
import { WebSocketServer } from 'ws';
import { timingSafeEqual } from 'node:crypto';
import { chmodSync, chownSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { lstat } from 'node:fs/promises';
import { join, normalize } from 'node:path';

const TOKEN = process.env.SESSION_TOKEN ?? '';
const PORT = Number(process.env.PORT ?? 8080);
const MAX_MS = Number(process.env.MAX_MINUTES ?? 30) * 60_000;
const IDLE_MS = Number(process.env.IDLE_MINUTES ?? 10) * 60_000;
const HOME = '/home/student';
const STUDENT = { uid: 1001, gid: 1001 };
const CMD_TIMEOUT_MS = 15_000;
const RFB_SOCKET = '/tmp/desktop/rfb.sock';
const STUDENT_ENV = { HOME, USER: 'student', LOGNAME: 'student', SHELL: '/bin/bash', LANG: 'C.UTF-8', TERM: 'xterm-256color', PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin' };
const MAX_OUTPUT = 64 * 1024;
const MAX_COMMAND = 500;
const MAX_TREE = 2000;
const MARKER = '__EDUCLOUD_CWD__';
const HUNT_ROOT = `${HOME}/.hunt`;
const HUNT_HOME = /^\/home\/student\/\.hunt\/[a-z0-9-]{1,40}$/;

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

function readJson(req, limit = 4096) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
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

function runCommand(command, cwd, home = HOME) {
  return new Promise((resolve) => {
    // `cd` happens inside the script so the final directory can be reported back.
    const script = `cd "$1" 2>/dev/null || cd "$HOME"; { eval "$2"; } 2>&1; code=$?; printf '\\n${MARKER}%s' "$(pwd)"; exit $code`;
    const child = spawn('/bin/bash', ['-c', script, 'sh', cwd, command], {
      ...STUDENT,
      cwd: HOME,
      env: { ...STUDENT_ENV, HOME: home, PWD: home },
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
      resolve({ output: text.replace(/\n$/, ''), cwd: newCwd === home || newCwd.startsWith(`${home}/`) ? newCwd : home, exitCode: code ?? 1 });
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

/** Builds one Key Hunt room under ~/.hunt/<room>, replacing any earlier room. */
function seedRoom({ room, files }) {
  if (typeof room !== 'string' || !/^[a-z0-9-]{1,40}$/.test(room) || typeof files !== 'object' || files === null) {
    return { ok: false, message: 'Invalid room.' };
  }
  const entries = Object.entries(files);
  if (entries.length > 400) return { ok: false, message: 'Room is too large.' };
  rmSync(HUNT_ROOT, { recursive: true, force: true });
  const base = join(HUNT_ROOT, room);
  mkdirSync(base, { recursive: true });
  const dirs = new Set([base]);
  for (const [relative, content] of entries) {
    const clean = normalize(relative);
    if (clean.startsWith('..') || clean.startsWith('/') || (content !== null && typeof content !== 'string')) continue;
    const target = join(base, clean);
    if (content === null) {
      mkdirSync(target, { recursive: true });
      dirs.add(target);
      continue;
    }
    mkdirSync(join(target, '..'), { recursive: true });
    writeFileSync(target, content.slice(0, 200_000));
  }
  // The student owns the room, but it is read-only so a stray rm cannot make it unsolvable.
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      chownSync(path, STUDENT.uid, STUDENT.gid);
      if (entry.isDirectory()) walk(path);
      else chmodSync(path, 0o444);
    }
  };
  chownSync(HUNT_ROOT, STUDENT.uid, STUDENT.gid);
  chownSync(base, STUDENT.uid, STUDENT.gid);
  walk(base);
  const lock = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) if (entry.isDirectory()) lock(join(dir, entry.name));
    chmodSync(dir, 0o555);
  };
  lock(base);
  return { ok: true, home: base };
}

function startDesktop() {
  return new Promise((resolve) => {
    const child = spawn('/usr/local/bin/start-desktop', [], { ...STUDENT, cwd: HOME, env: STUDENT_ENV, stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', (c) => (err += c.toString().slice(0, 400)));
    const timer = setTimeout(() => child.kill('SIGKILL'), 25_000);
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve(code === 0 ? { ok: true } : { ok: false, message: err || 'The desktop did not start' });
    });
  });
}

const server = createServer(async (req, res) => {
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
      const { command, cwd, home: room } = await readJson(req);
      if (typeof command !== 'string' || command.length > MAX_COMMAND) {
        return send(res, 400, { message: 'Command is missing or too long' });
      }
      // A Key Hunt room is its own home folder, so `cd` and `~` behave as the room expects.
      const home = typeof room === 'string' && HUNT_HOME.test(room) ? room : HOME;
      const clean = typeof cwd === 'string' ? normalize(cwd) : home;
      const dir = clean === home || clean.startsWith(`${home}/`) ? clean : home;
      return send(res, 200, await runCommand(command, dir, home));
    }
    if (req.method === 'POST' && url.pathname === '/verify') {
      const { path } = await readJson(req);
      if (typeof path !== 'string') return send(res, 400, { message: 'path is required' });
      return send(res, 200, { exists: await kindOf(path) });
    }
    if (req.method === 'POST' && url.pathname === '/hunt/seed') {
      return send(res, 200, seedRoom(await readJson(req, 512 * 1024)));
    }
    if (req.method === 'POST' && url.pathname === '/desktop/start') {
      return send(res, 200, await startDesktop());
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
});

// ---- Websockets: an interactive terminal and the desktop's VNC stream.
const sockets = new WebSocketServer({ noServer: true, maxPayload: 1024 * 1024 });

server.on('upgrade', (req, socket, head) => {
  if (!authorised(req)) {
    socket.end('HTTP/1.1 401 Unauthorized\r\n\r\n');
    return;
  }
  const { pathname } = new URL(req.url ?? '/', 'http://x');
  if (pathname !== '/terminal-socket' && pathname !== '/desktop-socket') {
    socket.end('HTTP/1.1 404 Not Found\r\n\r\n');
    return;
  }
  sockets.handleUpgrade(req, socket, head, (ws) => (pathname === '/terminal-socket' ? terminal(ws) : desktop(ws)));
});

function terminal(ws) {
  // Joins the lab's one tmux session, creating it the first time. A student who reconnects gets
  // back the same folder, variables and running programs. (-u keeps Tamil and other UTF-8 text.)
  const shell = pty.spawn('/usr/bin/tmux', ['-u', 'new-session', '-A', '-s', 'lab', '/bin/bash', '-l'], { name: 'xterm-256color', cols: 80, rows: 24, cwd: HOME, env: STUDENT_ENV, ...STUDENT });
  shell.onData((data) => ws.readyState === 1 && ws.send(data));
  shell.onExit(() => ws.close());
  ws.on('message', (data, isBinary) => {
    lastActivity = Date.now();
    const text = isBinary ? data.toString('utf8') : data.toString();
    // The client sends a size change as {"resize":[cols,rows]}; everything else is typing.
    if (text.startsWith('{"resize":')) {
      try {
        const [cols, rows] = JSON.parse(text).resize;
        if (cols > 0 && cols < 500 && rows > 0 && rows < 200) shell.resize(cols, rows);
      } catch {}
      return;
    }
    shell.write(text);
  });
  // Ends only this connection's tmux client. The session keeps running until the lab stops.
  ws.on('close', () => shell.kill());
  ws.on('error', () => shell.kill());
}

function desktop(ws) {
  const rfb = connect({ path: RFB_SOCKET });
  rfb.on('data', (chunk) => {
    lastActivity = Date.now();
    if (ws.readyState === 1) ws.send(chunk, { binary: true });
  });
  rfb.on('close', () => ws.close());
  rfb.on('error', () => ws.close());
  ws.on('message', (data) => {
    lastActivity = Date.now();
    rfb.write(data);
  });
  ws.on('close', () => rfb.destroy());
  ws.on('error', () => rfb.destroy());
}

server.listen(PORT, () => console.log(`Lab server listening on ${PORT}`));
