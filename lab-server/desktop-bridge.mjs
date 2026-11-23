/**
 * Streams a student's graphical desktop to the app. The container keeps
 * --network none: the picture travels through `docker exec`, so no port opens.
 */
import { spawn } from 'node:child_process';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const IMAGE = process.env.LAB_DESKTOP_IMAGE ?? 'educloud-desktop:1';
const MAX_DESKTOPS = Number(process.env.LAB_MAX_DESKTOPS ?? 2);
const ABANDONED_MS = 2 * 60 * 1000;
const RFB_SOCKET = '/tmp/desktop/rfb.sock';
const SOCKET_PATH = /^\/v1\/labs\/([a-f0-9]{24})\/desktop\/socket$/;
const KEY_PROTOCOL = /^key\.([a-f0-9]{64})$/;
const NOVNC_FILE = /^\/desktop\/novnc\/((?:core|vendor)\/[A-Za-z0-9_\-/]+(?:\.[A-Za-z0-9_-]+)*\.js)$/;
const SAFE_HOST = /^[A-Za-z0-9.:\-[\]]+$/;
const WEBSOCKET_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX_FRAME = 256 * 1024;
const RFB_KEY_EVENT = 4;
const RFB_POINTER_EVENT = 5;

const CLIENT_DIR = path.join(import.meta.dirname, 'desktop-client');
const CLIENT_FILES = {
  '/desktop/': ['desktop.html', 'text/html; charset=utf-8'],
  '/desktop/client.css': ['desktop.css', 'text/css; charset=utf-8'],
  '/desktop/client.js': ['desktop.js', 'text/javascript; charset=utf-8'],
};

function sameSecret(supplied, expected) {
  const a = Buffer.from(supplied ?? '');
  const b = Buffer.from(expected ?? '');
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

function encodeFrame(opcode, payload) {
  const length = payload.length;
  let header;
  if (length < 126) {
    header = Buffer.from([0x80 | opcode, length]);
  } else if (length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeUInt32BE(Math.floor(length / 2 ** 32), 2);
    header.writeUInt32BE(length >>> 0, 6);
  }
  return Buffer.concat([header, payload]);
}

/** Reads masked client frames. Returns false when the stream must be closed. */
function createFrameReader({ onData, onPing, onClose }) {
  let pending = Buffer.alloc(0);
  return (chunk) => {
    pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
    for (;;) {
      if (pending.length < 2) return true;
      const opcode = pending[0] & 0x0f;
      if ((pending[0] & 0x70) !== 0 || (pending[1] & 0x80) === 0) return false;
      let length = pending[1] & 0x7f;
      let offset = 2;
      if (length === 126) {
        if (pending.length < 4) return true;
        length = pending.readUInt16BE(2);
        offset = 4;
      } else if (length === 127) {
        if (pending.length < 10) return true;
        if (pending.readUInt32BE(2) !== 0) return false;
        length = pending.readUInt32BE(6);
        offset = 10;
      }
      if (length > MAX_FRAME) return false;
      if (pending.length < offset + 4 + length) return true;

      const mask = pending.subarray(offset, offset + 4);
      const payload = Buffer.from(pending.subarray(offset + 4, offset + 4 + length));
      for (let i = 0; i < payload.length; i += 1) payload[i] ^= mask[i % 4];
      pending = pending.subarray(offset + 4 + length);

      if (opcode === 0 || opcode === 2) onData(payload);
      else if (opcode === 8) {
        onClose();
        return true;
      } else if (opcode === 9) onPing(payload);
      else if (opcode !== 10) return false;
    }
  };
}

export function createDesktopBridge({ docker, HttpError, labs, hostAllowed, frameOrigins, removeLab }) {
  let novncDir = null;
  const fileCache = new Map();

  /** Copies the viewer out of the image once, so pages load without touching a lab. */
  async function prepare() {
    const inspected = await docker(['image', 'inspect', '--format', '{{.Id}}', IMAGE]);
    if (inspected.code !== 0) return false;
    const imageId = inspected.stdout.trim().replace(/^sha256:/, '').slice(0, 16);
    const target = path.join(os.tmpdir(), `educloud-novnc-${imageId}`);
    if (!existsSync(path.join(target, 'core', 'rfb.js'))) {
      const temp = `${target}-${randomBytes(4).toString('hex')}`;
      mkdirSync(temp, { recursive: true });
      const created = await docker(['create', '--network', 'none', '--label', 'educloud.lab=1', IMAGE]);
      if (created.code !== 0) return false;
      const containerId = created.stdout.trim();
      try {
        for (const folder of ['core', 'vendor']) {
          const copied = await docker(['cp', '-L', `${containerId}:/usr/share/novnc/${folder}`, path.join(temp, folder)], { timeoutMs: 60000 });
          if (copied.code !== 0) throw new Error(copied.stderr.trim());
        }
        renameSync(temp, target);
      } catch (error) {
        console.error(`[lab] could not prepare the desktop viewer: ${error.message.slice(0, 200)}`);
        rmSync(temp, { recursive: true, force: true });
        return false;
      } finally {
        await docker(['rm', '-f', containerId]);
      }
    }
    novncDir = target;
    return true;
  }

  function readCached(file) {
    if (!fileCache.has(file)) fileCache.set(file, readFileSync(file));
    return fileCache.get(file);
  }

  function pageHeaders(host) {
    const safeHost = SAFE_HOST.test(host ?? '') ? host : 'localhost';
    const policy = [
      "default-src 'none'",
      "script-src 'self'",
      "style-src 'self'",
      "img-src 'self' data: blob:",
      `connect-src 'self' ws://${safeHost} wss://${safeHost}`,
      "base-uri 'none'",
      "form-action 'none'",
      `frame-ancestors 'self' ${frameOrigins().join(' ')}`,
    ].join('; ');
    return { 'content-security-policy': policy, 'referrer-policy': 'no-referrer' };
  }

  /** Serves the viewer. Returns false for paths that are not part of it. */
  function serve(req, res, pathname) {
    if (!pathname.startsWith('/desktop/')) return false;
    if (req.method !== 'GET') {
      res.writeHead(405).end();
      return true;
    }
    const headers = { 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' };
    try {
      const client = CLIENT_FILES[pathname];
      if (client) {
        const body = readCached(path.join(CLIENT_DIR, client[0]));
        res.writeHead(200, { ...headers, ...pageHeaders(req.headers.host), 'content-type': client[1] });
        res.end(body);
        return true;
      }
      const match = pathname.match(NOVNC_FILE);
      if (match && novncDir && !match[1].includes('..')) {
        const file = path.resolve(novncDir, match[1]);
        if (file.startsWith(`${novncDir}${path.sep}`)) {
          const body = readCached(file);
          res.writeHead(200, { ...headers, 'content-type': 'text/javascript; charset=utf-8' });
          res.end(body);
          return true;
        }
      }
    } catch {
      // A missing file is answered below.
    }
    res.writeHead(404, { ...headers, 'content-type': 'text/plain' }).end('Not found');
    return true;
  }

  /** Starts the desktop if needed and returns the key its stream requires. */
  async function open(lab) {
    if (!lab.hasDesktop) {
      throw new HttpError(503, 'desktop_unavailable', 'The desktop is not set up. Run: npm run lab:build');
    }
    if (!lab.desktopOn) {
      const running = [...labs.values()].filter((l) => l.desktopOn);
      if (running.length >= MAX_DESKTOPS) {
        // A student who closed the app without ending must not hold a desktop for long.
        const abandoned = running.find((l) => !l.desktopStream && Date.now() - l.lastUsed > ABANDONED_MS);
        if (!abandoned) {
          throw new HttpError(503, 'desktops_full', 'All desktops are busy. Files and Terminal still work. Try again soon.');
        }
        void removeLab(abandoned);
      }
      lab.desktopOn = true;
    }
    lab.desktopStart ??= docker(['exec', lab.name, 'start-desktop'], { timeoutMs: 45000 }).finally(() => {
      lab.desktopStart = null;
    });
    const result = await lab.desktopStart;
    if (result.code !== 0) {
      lab.desktopOn = false;
      if (/no such container|is not running/i.test(result.stderr)) {
        void removeLab(lab);
        throw new HttpError(404, 'session_ended', 'This session has ended. Start a new one to continue.');
      }
      console.error(`[lab] desktop failed for ${lab.name}: ${result.stderr.trim().slice(0, 300)}`);
      throw new HttpError(502, 'desktop_failed', 'Your desktop did not start. Try again.');
    }
    lab.desktopKey ??= randomBytes(32).toString('hex');
    return { key: lab.desktopKey };
  }

  function close(lab) {
    lab.desktopStream?.close();
    lab.desktopStream = null;
  }

  function connectStream(lab, socket) {
    // Ending `docker exec` does not stop its process, so each stream is named for cleanup.
    const streamName = `stream-${randomBytes(8).toString('hex')}`;
    const child = spawn('docker', ['exec', '-i', lab.name, 'socat', '-lp', streamName, 'STDIO', `UNIX-CONNECT:${RFB_SOCKET}`], {
      windowsHide: true,
    });
    let closed = false;

    const stream = {
      close() {
        if (closed) return;
        closed = true;
        if (lab.desktopStream === stream) lab.desktopStream = null;
        if (socket.writable) socket.end(encodeFrame(8, Buffer.from([0x03, 0xe8])));
        child.stdin.end();
        void docker(['exec', lab.name, 'pkill', '-f', `socat -lp ${streamName} `], { timeoutMs: 5000 })
          .catch(() => {})
          .finally(() => child.kill('SIGKILL'));
      },
    };
    lab.desktopStream = stream;

    const read = createFrameReader({
      onData(payload) {
        if (closed || payload.length === 0) return;
        if (payload[0] === RFB_KEY_EVENT || payload[0] === RFB_POINTER_EVENT) lab.lastUsed = Date.now();
        if (!child.stdin.write(payload)) socket.pause();
      },
      onPing(payload) {
        if (!closed && socket.writable) socket.write(encodeFrame(10, payload));
      },
      onClose: () => stream.close(),
    });

    socket.on('data', (chunk) => {
      if (!closed && !read(chunk)) stream.close();
    });
    socket.on('drain', () => child.stdout.resume());
    // HTTP sockets stay half open after the viewer leaves, so 'close' alone can miss it.
    socket.on('end', () => stream.close());
    socket.on('close', () => stream.close());
    socket.on('error', () => stream.close());
    child.stdin.on('drain', () => socket.resume());
    child.stdin.on('error', () => stream.close());
    child.stdout.on('data', (chunk) => {
      if (!closed && socket.writable && !socket.write(encodeFrame(2, chunk))) child.stdout.pause();
    });
    child.stderr.resume();
    child.on('error', () => stream.close());
    child.on('close', () => stream.close());
  }

  /** Accepts the viewer's WebSocket after checking its page, lab and key. */
  function upgrade(req, socket) {
    socket.on('error', () => {});
    const refuse = (status) => socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);

    const { pathname } = new URL(req.url, 'http://lab.local');
    const match = pathname.match(SOCKET_PATH);
    if (!match) return refuse('404 Not Found');
    const host = req.headers.host ?? '';
    if (!hostAllowed(host) || !SAFE_HOST.test(host)) return refuse('403 Forbidden');
    // Only the viewer page served by this API may open the stream.
    const origin = req.headers.origin;
    if (origin !== `http://${host}` && origin !== `https://${host}`) return refuse('403 Forbidden');
    const clientKey = req.headers['sec-websocket-key'];
    if (req.headers['sec-websocket-version'] !== '13' || !clientKey) return refuse('400 Bad Request');

    const protocols = String(req.headers['sec-websocket-protocol'] ?? '').split(',').map((p) => p.trim());
    const key = protocols.map((p) => p.match(KEY_PROTOCOL)?.[1]).find(Boolean);
    const lab = labs.get(match[1]);
    const valid = !!lab && lab.ready && lab.desktopOn && Date.now() < lab.expiresAt && sameSecret(key, lab.desktopKey);
    if (!valid || !protocols.includes('binary')) return refuse('404 Not Found');

    // A student has one live view. A newer tab or reconnect replaces the old one.
    close(lab);
    lab.lastUsed = Date.now();
    const accept = createHash('sha1').update(`${clientKey}${WEBSOCKET_GUID}`).digest('base64');
    socket.setNoDelay(true);
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n' +
        `Sec-WebSocket-Accept: ${accept}\r\nSec-WebSocket-Protocol: binary\r\n\r\n`,
    );
    connectStream(lab, socket);
  }

  return { image: IMAGE, prepare, serve, open, close, upgrade, get available() { return !!novncDir; } };
}
