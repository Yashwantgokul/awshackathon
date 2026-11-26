/**
 * Sandboxed code runner. One invocation compiles and runs one program.
 *
 * It runs in a Lambda inside a VPC with no internet route and a role that can only write logs,
 * so a student's program has nothing to reach. It has no access to the lessons' hidden tests:
 * the judge sends it only the program and its input.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';

const MAX_OUTPUT = 64 * 1024;
const MAX_SOURCE = 200 * 1024;
const DEFAULT_LIMIT_MS = 5000;
const MAX_LIMIT_MS = 15000;
const PATH = '/usr/local/bin:/usr/bin:/bin:/var/lang/bin';

// The app's editors give students readLine() (JavaScript) and input() (Python). The judge's test
// harness also expects the in-app sandbox's `self.__educloudStdin` / `__educloudEmit` hooks.
const SHIM_JS = `const fs=require('fs');const data=fs.readFileSync(0,'utf8');globalThis.self=globalThis;
Object.defineProperty(globalThis,'__educloudStdin',{value:data});
Object.defineProperty(globalThis,'__educloudEmit',{value:(s)=>process.stdout.write(String(s)+'\\n')});
const lines=data.split('\\n');if(lines.length&&lines[lines.length-1]==='')lines.pop();let at=0;
globalThis.readLine=()=>at<lines.length?lines[at++]:null;globalThis.prompt=globalThis.readLine;
`;
const SHIM_PY = `import io, sys, types
_data = sys.stdin.read()
sys.stdin = io.StringIO(_data)
_js = types.ModuleType('js')
setattr(_js, '__educloudStdin', _data)
def _emit(s):
    sys.__stdout__.write(str(s) + '\\n')
    sys.__stdout__.flush()
setattr(_js, '__educloudEmit', _emit)
sys.modules['js'] = _js
`;

const LANGUAGES = {
  javascript: { file: 'main.js', extra: { 'uptime-shim.cjs': SHIM_JS }, run: ['/var/lang/bin/node', '--require', './uptime-shim.cjs', 'main.js'] },
  python: { file: 'main.py', extra: { 'sitecustomize.py': SHIM_PY }, env: { PYTHONPATH: '.' }, run: ['/usr/bin/python3', 'main.py'] },
  c: { file: 'main.c', compile: ['/usr/bin/gcc', '-O2', '-o', 'prog', 'main.c', '-lm'], run: ['./prog'] },
  cpp: { file: 'main.cpp', compile: ['/usr/bin/g++', '-O2', '-std=c++17', '-o', 'prog', 'main.cpp'], run: ['./prog'] },
  java: { file: 'Main.java', compile: ['/usr/bin/javac', '-J-Xmx256m', 'Main.java'], run: ['/usr/bin/java', '-Xmx256m', '-Xss4m', 'Main'] },
};

/** Runs a command with limits, returns captured output. Never throws. */
function exec(argv, { cwd, input = '', timeoutMs, env = {} }) {
  return new Promise((resolve) => {
    // ulimit stops runaway CPU, huge files and fork bombs. The process group is killed on timeout.
    const child = spawn('/bin/sh', ['-c', 'ulimit -f 16384 -u 512; exec "$@"', 'sh', ...argv], {
      cwd,
      env: { PATH, HOME: cwd, LANG: 'C.UTF-8', JAVA_TOOL_OPTIONS: '-XX:+UseSerialGC -XX:TieredStopAtLevel=1', ...env },
      detached: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let truncated = false;
    let timedOut = false;
    const started = process.hrtime.bigint();
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {}
    }, timeoutMs);
    const take = (which) => (chunk) => {
      const room = MAX_OUTPUT - stdout.length - stderr.length;
      if (room <= 0) {
        truncated = true;
        return;
      }
      const text = chunk.toString('utf8').slice(0, room);
      if (which === 'out') stdout += text;
      else stderr += text;
    };
    child.stdout.on('data', take('out'));
    child.stderr.on('data', take('err'));
    child.stdin.on('error', () => {});
    child.stdin.end(input);
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ code: 127, signal: null, stdout, stderr: `${stderr}${error.message}`, timedOut, truncated, ms: 0 });
    });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {}
      resolve({ code, signal, stdout, stderr, timedOut, truncated, ms: Number((process.hrtime.bigint() - started) / 1_000_000n) });
    });
  });
}

export const handler = async (event) => {
  const { languageId, source, stdin = '' } = event ?? {};
  const language = LANGUAGES[languageId];
  if (!language) return { status: 'internal_error', stdout: '', stderr: `${languageId} is not supported.` };
  if (typeof source !== 'string' || source.length > MAX_SOURCE) {
    return { status: 'internal_error', stdout: '', stderr: 'The program is missing or too large.' };
  }
  const limit = Math.min(Math.max(Number(event.timeLimitMs) || DEFAULT_LIMIT_MS, 500), MAX_LIMIT_MS);
  const dir = join('/tmp', `run-${randomBytes(6).toString('hex')}`);
  mkdirSync(dir, { recursive: true });
  try {
    writeFileSync(join(dir, language.file), source);
    for (const [name, content] of Object.entries(language.extra ?? {})) writeFileSync(join(dir, name), content);
    if (language.compile) {
      const built = await exec(language.compile, { cwd: dir, timeoutMs: 20000 });
      if (built.code !== 0) {
        const output = (built.stdout + built.stderr).replaceAll(dir, '.').slice(0, 8000);
        return { status: 'compile_error', stdout: '', stderr: output, compileOutput: output };
      }
    }
    const ran = await exec(language.run, { cwd: dir, input: stdin, timeoutMs: limit, env: language.env });
    const note = ran.truncated ? '\n(output cut off)' : '';
    const base = { stdout: ran.stdout + (ran.stdout && note), stderr: ran.stderr.replaceAll(dir, '.') + (!ran.stdout ? note : ''), timeMs: ran.ms };
    if (ran.timedOut) return { ...base, status: 'time_limit' };
    if (ran.code !== 0) {
      const killed = ran.signal === 'SIGKILL';
      return { ...base, status: killed ? 'memory_limit' : 'runtime_error', stderr: base.stderr || (killed ? 'The program used too much memory.' : `Exited with code ${ran.code}.`) };
    }
    return { ...base, status: 'accepted' };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
