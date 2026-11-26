/**
 * Frontend-only simulation of an Uptime virtual computer.
 * Nothing here touches the host machine or a network: the "terminal" is a
 * tiny interpreter over an in-memory file map. A real implementation would
 * provision a container on EC2 and stream it; the contract stays the same.
 */
import type { LabSessionService } from '@/services/contracts';
import { looksBinary, NOT_TEXT_MESSAGE } from '@/utils/text-file';
import type { CommandResult, FileSystem, FsEntry, FsEntryType, LabTask, LaunchStage, TerminalLineKind, VerifyResult } from '@/types/lab';

export const HOME = '/home/student';

export const labStages: LaunchStage[] = [
  { id: 'preparing', title: 'Preparing your workspace', detail: 'Reserving a fresh computer just for you' },
  { id: 'configuring', title: 'Setting up your learning environment', detail: 'Adding Files, Terminal and your lesson task' },
  { id: 'connecting', title: 'Connecting to your virtual computer', detail: 'Opening a secure preview session' },
  { id: 'ready', title: 'Workspace ready', detail: 'Everything is set. Have fun exploring!' },
];

/** Starter files have a little content; anything the student makes in the simulation is empty. */
const SAMPLE_FILES: Record<string, string> = {
  [`${HOME}/Documents/welcome.txt`]:
    'Welcome to Uptime!\n\nThis is your practice computer. Explore the folders, make new ones, and try the terminal.',
};

const NAME_PATTERN = /^[A-Za-z0-9._-]+$/;

export function normalise(path: string): string {
  const parts: string[] = [];
  for (const part of path.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return `/${parts.join('/')}`;
}

export function resolvePath(cwd: string, target: string): string {
  if (target === '~' || target === '') return HOME;
  if (target.startsWith('~/')) return normalise(`${HOME}/${target.slice(2)}`);
  if (target.startsWith('/')) return normalise(target);
  return normalise(`${cwd}/${target}`);
}

export function parentOf(path: string): string {
  return normalise(`${path}/..`);
}

export function displayPath(path: string): string {
  if (path === HOME) return '~';
  if (path.startsWith(`${HOME}/`)) return `~${path.slice(HOME.length)}`;
  return path;
}

export function listDir(fs: FileSystem, dir: string): FsEntry[] {
  const prefix = dir === '/' ? '/' : `${dir}/`;
  return Object.entries(fs)
    .filter(([p]) => p.startsWith(prefix) && p !== dir && !p.slice(prefix.length).includes('/'))
    .map(([p, type]) => ({ path: p, type, name: p.slice(prefix.length) }))
    .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1));
}

export function isValidName(name: string): boolean {
  return NAME_PATTERN.test(name) && name !== '.' && name !== '..';
}

/** Adds a folder; returns null if the name is invalid or already taken. */
export function addEntry(fs: FileSystem, dir: string, name: string, type: 'dir' | 'file') {
  const path = resolvePath(dir, name);
  if (!isValidName(name)) return { fs, error: 'Use letters, numbers, dots, dashes or underscores only.' };
  if (fs[path]) return { fs, error: `"${name}" already exists here.` };
  return { fs: { ...fs, [path]: type }, error: null };
}

function createWorkspace(): FileSystem {
  return {
    '/': 'dir',
    '/home': 'dir',
    [HOME]: 'dir',
    [`${HOME}/Documents`]: 'dir',
    [`${HOME}/Downloads`]: 'dir',
    [`${HOME}/Pictures`]: 'dir',
    [`${HOME}/Documents/welcome.txt`]: 'file',
    [`${HOME}/Downloads/lesson-notes.pdf`]: 'file',
    [`${HOME}/Pictures/wallpaper.jpg`]: 'file',
  };
}

const HELP = [
  'Commands you can try:',
  '  pwd            show the folder you are in',
  '  ls [folder]    list files and folders',
  '  cd <folder>    move into a folder (cd .. goes up)',
  '  mkdir <name>   create a folder',
  '  touch <name>   create an empty file',
  '  echo <text>    print some text',
  '  whoami         show your user name',
  '  clear          clear the screen',
];

const BLOCKED = new Set(['rm', 'sudo', 'mv', 'cp', 'chmod', 'chown', 'curl', 'wget', 'apt', 'kill', 'shutdown', 'reboot']);

function runCommandSync(input: string, fs: FileSystem, cwd: string): CommandResult {
  const out = (kind: TerminalLineKind, text: string) => ({ kind, text });
  const [command, ...args] = input.trim().split(/\s+/);
  const result: CommandResult = { lines: [], fs, cwd };
  if (!command) return result;

  switch (command) {
    case 'help':
      result.lines = HELP.map((t) => out('output', t));
      break;
    case 'pwd':
      result.lines = [out('output', cwd)];
      break;
    case 'whoami':
      result.lines = [out('output', 'student')];
      break;
    case 'echo':
      result.lines = [out('output', args.join(' '))];
      break;
    case 'clear':
      result.clear = true;
      break;
    case 'ls': {
      const target = resolvePath(cwd, args[0] ?? '.');
      if (fs[target] !== 'dir') {
        result.lines = [out('error', `ls: cannot access '${args[0]}': No such folder`)];
        break;
      }
      const entries = listDir(fs, target);
      result.lines = entries.length
        ? [out('output', entries.map((e) => (e.type === 'dir' ? `${e.name}/` : e.name)).join('   '))]
        : [out('system', '(this folder is empty)')];
      break;
    }
    case 'cd': {
      const target = resolvePath(cwd, args[0] ?? '~');
      if (fs[target] === 'dir') result.cwd = target;
      else if (fs[target] === 'file') result.lines = [out('error', `cd: ${args[0]}: Not a folder`)];
      else result.lines = [out('error', `cd: ${args[0]}: No such folder`)];
      break;
    }
    case 'mkdir':
    case 'touch': {
      if (!args.length) {
        result.lines = [out('error', `${command}: missing name. Try: ${command} ${command === 'mkdir' ? 'MyFolder' : 'notes.txt'}`)];
        break;
      }
      let next = fs;
      for (const name of args) {
        const path = resolvePath(cwd, name);
        const leaf = path.split('/').pop() ?? '';
        if (next[parentOf(path)] !== 'dir') {
          result.lines.push(out('error', `${command}: cannot create '${name}': No such folder`));
        } else if (!isValidName(leaf)) {
          result.lines.push(out('error', `${command}: '${name}' is not a valid name`));
        } else if (next[path]) {
          if (command === 'mkdir') result.lines.push(out('error', `mkdir: '${name}' already exists`));
        } else {
          next = { ...next, [path]: command === 'mkdir' ? 'dir' : 'file' };
        }
      }
      result.fs = next;
      break;
    }
    default:
      result.lines = BLOCKED.has(command)
        ? [out('error', `${command} is switched off in this practice terminal.`)]
        : [out('error', `${command}: command not found. Type help to see what you can try.`)];
  }
  return result;
}

/** Turns what exists at the task's path into the pass/fail message shown on the check screen. */
export function describeCheck(task: LabTask, exists: FsEntryType | null | undefined): VerifyResult {
  const want = task.check.kind === 'dirExists' ? 'dir' : 'file';
  const name = task.check.path.split('/').pop();
  if (exists === want) {
    return { passed: true, title: 'Task complete!', message: `We found "${name}" exactly where it should be.` };
  }
  if (exists) {
    return {
      passed: false,
      title: 'Almost there',
      message: `"${name}" exists, but it is a ${exists === 'dir' ? 'folder' : 'file'}. It should be a ${want === 'dir' ? 'folder' : 'file'}.`,
    };
  }
  return {
    passed: false,
    title: 'Not quite yet',
    message: `We could not find "${name}" in ${displayPath(parentOf(task.check.path))}. Check the spelling and the folder you created it in.`,
  };
}

const STAGE_DELAYS = [1300, 1500, 1400];

/** Compares a file list with a task's goal. Shared with the Docker Lab API. */
export function checkTask(task: LabTask, fs: FileSystem): VerifyResult {
  return describeCheck(task, fs[task.check.path]);
}

export const mockLabService: LabSessionService = {
  stages: labStages,
  sessionMinutes: 45,
  isSimulated: true,
  createWorkspace,
  runCommand: async (input, fs, cwd) => runCommandSync(input, fs, cwd),
  createEntry: async (fs, dir, name, type) => addEntry(fs, dir, name, type),
  readFile: async (path) => {
    if (looksBinary(path)) return { error: NOT_TEXT_MESSAGE };
    return { text: SAMPLE_FILES[path] ?? '', truncated: false };
  },
  openTerminal: async () => null,
  openDesktop: async () => null,
  refreshFiles: async () => null,
  endSession: async () => {},
  launch({ onStage, simulateFailure }) {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;
    const done = new Promise<null>((resolve, reject) => {
      let elapsed = 0;
      onStage('preparing');
      const sequence: ('configuring' | 'connecting' | 'ready')[] = ['configuring', 'connecting', 'ready'];
      sequence.forEach((stage, i) => {
        elapsed += STAGE_DELAYS[i];
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            if (simulateFailure && stage === 'connecting') {
              reject(new Error('We could not reach your virtual computer. Check your connection and try again.'));
              return;
            }
            onStage(stage);
            if (stage === 'ready') resolve(null);
          }, elapsed),
        );
      });
    });
    return {
      done,
      cancel: () => {
        cancelled = true;
        timers.forEach(clearTimeout);
      },
    };
  },
  verifyTask(task, fs) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(describeCheck(task, fs[task.check.path])), 1100);
    });
  },
};
