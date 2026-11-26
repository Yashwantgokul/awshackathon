import type { HuntLine } from '@/types/hunt';

/**
 * A small read-only Linux shell for Key Hunt. It only reads an in-memory file
 * map and never touches the device or network. A real container can replace
 * it behind HuntService without changing the screens.
 */
export type HuntNode = { dir: true } | { dir: false; content: string };
export type HuntFs = Map<string, HuntNode>;

export const HUNT_HOME = '/home/student';

const MAX_INPUT = 300;
const MAX_STAGES = 8;
const MAX_LINES = 120;
const KEY_PATTERN = /\b[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}\b/g;

const HELP = [
  'Commands you can use:',
  '  ls [-a] [-l]     list files',
  '  cd <folder>      change folder',
  '  pwd              show current folder',
  '  cat <file>       read a file',
  '  head / tail      first or last lines',
  '  grep <word>      keep matching lines',
  '  find <path>      search for files',
  '  sort  uniq  wc   order and count',
  '  cut  rev         slice or reverse text',
  '  unlock <key>     try a key on the door',
  '  clear            clean the screen',
  'Join commands with | for example:',
  '  cat note.txt | unlock',
];

class ShellError extends Error {}

export interface ShellResult {
  lines: HuntLine[];
  cwd: string;
  clear?: boolean;
  /** Text handed to the unlock command, checked by the service. */
  unlockInput?: string;
}

type Token = { text: string; quoted: boolean };

export function buildFs(files: Record<string, string>): HuntFs {
  const fs: HuntFs = new Map([
    ['/', { dir: true }],
    ['/home', { dir: true }],
    [HUNT_HOME, { dir: true }],
  ]);
  for (const [relative, content] of Object.entries(files)) {
    const parts = relative.split('/');
    let path = HUNT_HOME;
    parts.slice(0, -1).forEach((part) => {
      path = `${path}/${part}`;
      fs.set(path, { dir: true });
    });
    fs.set(`${path}/${parts[parts.length - 1]}`, { dir: false, content });
  }
  return fs;
}

export function displayCwd(path: string): string {
  if (path === HUNT_HOME) return '~';
  return path.startsWith(`${HUNT_HOME}/`) ? `~${path.slice(HUNT_HOME.length)}` : path;
}

/** Distinct key-shaped values in a piece of text. */
export function findKeys(text: string): string[] {
  return [...new Set(text.toUpperCase().match(KEY_PATTERN) ?? [])];
}

function normalise(path: string): string {
  const parts: string[] = [];
  for (const part of path.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return `/${parts.join('/')}`;
}

function resolve(cwd: string, target: string): string {
  if (target === '~') return HUNT_HOME;
  if (target.startsWith('~/')) return normalise(`${HUNT_HOME}/${target.slice(2)}`);
  return target.startsWith('/') ? normalise(target) : normalise(`${cwd}/${target}`);
}

function children(fs: HuntFs, dir: string): string[] {
  const prefix = dir === '/' ? '/' : `${dir}/`;
  return [...fs.keys()]
    .filter((p) => p !== dir && p.startsWith(prefix) && !p.slice(prefix.length).includes('/'))
    .map((p) => p.slice(prefix.length))
    .sort();
}

function globRegex(pattern: string): RegExp {
  const source = pattern
    .replace(/\*+/g, '*')
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]');
  return new RegExp(`^${source}$`);
}

function parse(input: string): Token[][] {
  const stages: Token[][] = [[]];
  let current = '';
  let started = false;
  let quoted = false;
  let quote: string | null = null;
  const flush = () => {
    if (started) stages[stages.length - 1].push({ text: current, quoted });
    current = '';
    started = false;
    quoted = false;
  };
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      started = true;
      quoted = true;
    } else if (ch === '\\' && i + 1 < input.length) {
      i += 1;
      current += input[i];
      started = true;
      quoted = true;
    } else if (/\s/.test(ch)) {
      flush();
    } else if (ch === '|') {
      flush();
      stages.push([]);
    } else if (ch === '>' || ch === '<') {
      throw new ShellError('This room is read-only, so > and < are switched off.');
    } else if (';&$`()'.includes(ch)) {
      throw new ShellError(`This practice shell supports pipes (|), but not ${ch}`);
    } else {
      current += ch;
      started = true;
    }
  }
  if (quote) throw new ShellError(`Missing closing ${quote}`);
  flush();
  if (stages.some((stage) => stage.length === 0)) throw new ShellError('A command is missing next to |');
  if (stages.length > MAX_STAGES) throw new ShellError(`Use at most ${MAX_STAGES} commands in one line.`);
  return stages;
}

function expand(fs: HuntFs, cwd: string, tokens: Token[]): string[] {
  return tokens.flatMap((token) => {
    if (token.quoted || !/[*?]/.test(token.text)) return [token.text];
    const slash = token.text.lastIndexOf('/');
    const dirPart = slash >= 0 ? token.text.slice(0, slash + 1) : '';
    const namePart = token.text.slice(slash + 1);
    const dir = resolve(cwd, dirPart || '.');
    if (!fs.get(dir)?.dir) return [token.text];
    const regex = globRegex(namePart);
    const matches = children(fs, dir)
      .filter((name) => (namePart.startsWith('.') || !name.startsWith('.')) && regex.test(name))
      .map((name) => `${dirPart}${name}`);
    return matches.length ? matches : [token.text];
  });
}

function takeFlags(args: string[], allowed: string, command: string) {
  const flags = new Set<string>();
  const rest: string[] = [];
  args.forEach((arg) => {
    if (arg.startsWith('-') && arg.length > 1) {
      for (const letter of arg.slice(1)) {
        if (!allowed.includes(letter)) throw new ShellError(`${command}: unknown option -${letter}`);
        flags.add(letter);
      }
    } else {
      rest.push(arg);
    }
  });
  return { flags, rest };
}

function fileLines(fs: HuntFs, cwd: string, name: string, command: string): string[] {
  const node = fs.get(resolve(cwd, name));
  if (!node) throw new ShellError(`${command}: ${name}: No such file or directory`);
  if (node.dir) throw new ShellError(`${command}: ${name}: Is a directory`);
  const lines = node.content.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

function inputLines(fs: HuntFs, cwd: string, files: string[], stdin: string[] | null, command: string): string[] {
  if (files.length) return files.flatMap((file) => fileLines(fs, cwd, file, command));
  if (stdin) return stdin;
  throw new ShellError(`${command}: give me a file to read. Try: ${command} note.txt`);
}

function ls(fs: HuntFs, cwd: string, args: string[], piped: boolean): string[] {
  const { flags, rest } = takeFlags(args, 'al1', 'ls');
  const targets = rest.length ? rest : ['.'];
  const row = (name: string, path: string) => {
    const node = fs.get(path);
    const isDir = !node || node.dir;
    const shown = isDir && !piped && name !== '.' && name !== '..' ? `${name}/` : name;
    if (!flags.has('l')) return shown;
    const size = node && !node.dir ? node.content.length : 4096;
    return `${isDir ? 'd' : '-'}rw-r--r-- keeper ${String(size).padStart(6)} ${shown}`;
  };
  return targets.flatMap((target) => {
    const path = resolve(cwd, target);
    const node = fs.get(path);
    if (!node) throw new ShellError(`ls: cannot access '${target}': No such file or directory`);
    if (!node.dir) return [row(target, path)];
    const names = children(fs, path).filter((name) => flags.has('a') || !name.startsWith('.'));
    const listed = names.map((name) => row(name, path === '/' ? `/${name}` : `${path}/${name}`));
    const dots = flags.has('a') ? [row('.', path), row('..', normalise(`${path}/..`))] : [];
    const body = [...dots, ...listed];
    return targets.length > 1 ? [`${target}:`, ...body] : body;
  });
}

function headTail(fs: HuntFs, cwd: string, args: string[], stdin: string[] | null, command: 'head' | 'tail') {
  let count = 10;
  const files: string[] = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '-n') {
      i += 1;
      count = Number(args[i]);
    } else if (/^-n\d+$/.test(arg)) {
      count = Number(arg.slice(2));
    } else if (/^-\d+$/.test(arg)) {
      count = Number(arg.slice(1));
    } else if (arg.startsWith('-')) {
      throw new ShellError(`${command}: unknown option ${arg}`);
    } else {
      files.push(arg);
    }
  }
  if (!Number.isInteger(count) || count < 0) throw new ShellError(`${command}: use a number, like -n 5`);
  const lines = inputLines(fs, cwd, files, stdin, command);
  if (command === 'head') return lines.slice(0, count);
  return count === 0 ? [] : lines.slice(-count);
}

function walkFiles(fs: HuntFs, path: string, shown: string): { path: string; shown: string }[] {
  const node = fs.get(path);
  if (!node) return [];
  if (!node.dir) return [{ path, shown }];
  return children(fs, path).flatMap((name) => walkFiles(fs, `${path}/${name}`, `${shown}/${name}`));
}

function grep(fs: HuntFs, cwd: string, args: string[], stdin: string[] | null): string[] {
  const { flags, rest } = takeFlags(args, 'ivcnrR', 'grep');
  const [rawPattern, ...files] = rest;
  if (rawPattern === undefined) throw new ShellError('grep: what should I search for? Try: grep word file.txt');
  const ignoreCase = flags.has('i');
  let needle = ignoreCase ? rawPattern.toLowerCase() : rawPattern;
  const atStart = needle.startsWith('^');
  if (atStart) needle = needle.slice(1);
  const atEnd = needle.endsWith('$');
  if (atEnd) needle = needle.slice(0, -1);
  const matches = (line: string) => {
    const hay = ignoreCase ? line.toLowerCase() : line;
    const hit = atStart && atEnd ? hay === needle : atStart ? hay.startsWith(needle) : atEnd ? hay.endsWith(needle) : hay.includes(needle);
    return flags.has('v') ? !hit : hit;
  };
  const recursive = flags.has('r') || flags.has('R');
  let sources: { label: string | null; lines: string[] }[];
  if (recursive) {
    const targets = files.length ? files : ['.'];
    sources = targets.flatMap((target) => {
      const path = resolve(cwd, target);
      if (!fs.has(path)) throw new ShellError(`grep: ${target}: No such file or directory`);
      return walkFiles(fs, path, target).map((file) => ({ label: file.shown, lines: fileLines(fs, cwd, file.path, 'grep') }));
    });
  } else if (files.length) {
    sources = files.map((file) => ({ label: files.length > 1 ? file : null, lines: fileLines(fs, cwd, file, 'grep') }));
  } else if (stdin) {
    sources = [{ label: null, lines: stdin }];
  } else {
    throw new ShellError('grep: which file? Try: grep word file.txt');
  }
  return sources.flatMap(({ label, lines }) => {
    const prefix = label ? `${label}:` : '';
    if (flags.has('c')) return [`${prefix}${lines.filter(matches).length}`];
    return lines.flatMap((line, i) => (matches(line) ? [`${prefix}${flags.has('n') ? `${i + 1}:` : ''}${line}`] : []));
  });
}

function find(fs: HuntFs, cwd: string, args: string[]): string[] {
  const roots: string[] = [];
  let i = 0;
  while (i < args.length && !args[i].startsWith('-')) {
    roots.push(args[i]);
    i += 1;
  }
  let name: RegExp | null = null;
  let type: string | null = null;
  while (i < args.length) {
    const option = args[i];
    const value = args[i + 1];
    if ((option === '-name' || option === '-iname') && value !== undefined) {
      name = option === '-iname' ? new RegExp(globRegex(value).source, 'i') : globRegex(value);
    } else if (option === '-type' && (value === 'f' || value === 'd')) {
      type = value;
    } else {
      throw new ShellError(`find: could not read "${option}". Put patterns in quotes: find . -name "*.txt"`);
    }
    i += 2;
  }
  const out: string[] = [];
  const walk = (path: string, shown: string) => {
    const node = fs.get(path);
    if (!node) return;
    const base = shown.split('/').filter(Boolean).pop() ?? shown;
    const typeOk = !type || (type === 'd') === node.dir;
    if (typeOk && (!name || name.test(base))) out.push(shown);
    if (node.dir) children(fs, path).forEach((child) => walk(path === '/' ? `/${child}` : `${path}/${child}`, `${shown.replace(/\/$/, '')}/${child}`));
  };
  (roots.length ? roots : ['.']).forEach((root) => {
    const path = resolve(cwd, root);
    if (!fs.has(path)) throw new ShellError(`find: '${root}': No such file or directory`);
    walk(path, root);
  });
  return out;
}

function sortLines(fs: HuntFs, cwd: string, args: string[], stdin: string[] | null): string[] {
  const { flags, rest } = takeFlags(args, 'nru', 'sort');
  const text = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  const value = (line: string) => Number.parseFloat(line.trim()) || 0;
  const lines = [...inputLines(fs, cwd, rest, stdin, 'sort')].sort((a, b) =>
    flags.has('n') ? value(a) - value(b) || text(a, b) : text(a, b),
  );
  if (flags.has('r')) lines.reverse();
  return flags.has('u') ? [...new Set(lines)] : lines;
}

function uniq(fs: HuntFs, cwd: string, args: string[], stdin: string[] | null): string[] {
  const { flags, rest } = takeFlags(args, 'c', 'uniq');
  const groups: { line: string; count: number }[] = [];
  inputLines(fs, cwd, rest, stdin, 'uniq').forEach((line) => {
    const last = groups[groups.length - 1];
    if (last?.line === line) last.count += 1;
    else groups.push({ line, count: 1 });
  });
  return groups.map((g) => (flags.has('c') ? `${String(g.count).padStart(7)} ${g.line}` : g.line));
}

function wc(fs: HuntFs, cwd: string, args: string[], stdin: string[] | null): string[] {
  const { flags, rest } = takeFlags(args, 'lwc', 'wc');
  const lines = inputLines(fs, cwd, rest, stdin, 'wc');
  const counts = {
    l: lines.length,
    w: lines.reduce((sum, line) => sum + line.split(/\s+/).filter(Boolean).length, 0),
    c: lines.reduce((sum, line) => sum + line.length + 1, 0),
  };
  const wanted = (['l', 'w', 'c'] as const).filter((f) => !flags.size || flags.has(f));
  return [[...wanted.map((f) => counts[f]), ...(rest.length === 1 ? [rest[0]] : [])].join(' ')];
}

function cut(fs: HuntFs, cwd: string, args: string[], stdin: string[] | null): string[] {
  let delimiter = '\t';
  let fieldText: string | null = null;
  const files: string[] = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '-d') {
      i += 1;
      delimiter = args[i] ?? '';
    } else if (arg.startsWith('-d')) {
      delimiter = arg.slice(2);
    } else if (arg === '-f') {
      i += 1;
      fieldText = args[i] ?? '';
    } else if (arg.startsWith('-f')) {
      fieldText = arg.slice(2);
    } else if (arg.startsWith('-')) {
      throw new ShellError(`cut: unknown option ${arg}`);
    } else {
      files.push(arg);
    }
  }
  if (delimiter.length !== 1) throw new ShellError('cut: use one separator character, like -d:');
  const fields = (fieldText ?? '').split(',').map(Number);
  if (!fieldText || fields.some((f) => !Number.isInteger(f) || f < 1)) {
    throw new ShellError('cut: say which field to keep. Try: cut -d: -f2');
  }
  return inputLines(fs, cwd, files, stdin, 'cut').map((line) => {
    if (!line.includes(delimiter)) return line;
    const parts = line.split(delimiter);
    return fields.flatMap((f) => (parts[f - 1] === undefined ? [] : [parts[f - 1]])).join(delimiter);
  });
}

function runStage(fs: HuntFs, cwd: string, name: string, args: string[], stdin: string[] | null, piped: boolean): string[] {
  switch (name) {
    case 'help':
      return HELP;
    case 'pwd':
      return [cwd];
    case 'whoami':
      return ['student'];
    case 'echo':
      return [args.join(' ')];
    case 'ls':
      return ls(fs, cwd, args, piped);
    case 'cat':
      return inputLines(fs, cwd, args, stdin, 'cat');
    case 'head':
    case 'tail':
      return headTail(fs, cwd, args, stdin, name);
    case 'grep':
      return grep(fs, cwd, args, stdin);
    case 'find':
      return find(fs, cwd, args);
    case 'sort':
      return sortLines(fs, cwd, args, stdin);
    case 'uniq':
      return uniq(fs, cwd, args, stdin);
    case 'wc':
      return wc(fs, cwd, args, stdin);
    case 'cut':
      return cut(fs, cwd, args, stdin);
    case 'rev':
      return inputLines(fs, cwd, args, stdin, 'rev').map((line) => [...line].reverse().join(''));
    default:
      throw new ShellError(`${name}: command not found. Type help to see what you can use.`);
  }
}

export function runLine(fs: HuntFs, cwd: string, raw: string): ShellResult {
  const input = raw.trim();
  if (!input) return { lines: [], cwd };
  const fail = (text: string): ShellResult => ({ lines: [{ kind: 'error', text }], cwd });
  if (input.length > MAX_INPUT) return fail('That command is too long.');

  try {
    const stages = parse(input);
    let stdin: string[] | null = null;
    for (let i = 0; i < stages.length; i += 1) {
      const [command, ...rest] = stages[i];
      const name = command.text;
      const args = expand(fs, cwd, rest);
      const last = i === stages.length - 1;

      if (name === 'unlock') {
        if (!last) return fail('unlock must be the last command in the line.');
        return { lines: [], cwd, unlockInput: args.length ? args.join(' ') : (stdin ?? []).join('\n') };
      }
      if (name === 'clear') return { lines: [], cwd, clear: true };
      if (name === 'cd') {
        const target = resolve(cwd, args[0] ?? '~');
        const node = fs.get(target);
        if (!node) return fail(`cd: ${args[0]}: No such file or directory`);
        if (!node.dir) return fail(`cd: ${args[0]}: Not a directory`);
        if (stages.length > 1) {
          stdin = [];
          continue;
        }
        return { lines: [], cwd: target };
      }
      stdin = runStage(fs, cwd, name, args, stdin, !last);
    }

    const out = stdin ?? [];
    const lines: HuntLine[] = out.slice(0, MAX_LINES).map((text) => ({ kind: 'output', text }));
    if (out.length > MAX_LINES) {
      lines.push({ kind: 'system', text: `… ${out.length - MAX_LINES} more lines. Narrow it down with grep, head or tail.` });
    }
    return { lines, cwd };
  } catch (error) {
    if (error instanceof ShellError) return fail(error.message);
    throw error;
  }
}
