import { huntLevels, type HuntBuildContext, type HuntLevelData } from '@/data/hunt-levels';
import type { HuntService } from '@/services/contracts';
import type { HuntLevel, HuntLine, HuntUnlock } from '@/types/hunt';

import { buildFs, displayCwd, findKeys, HUNT_HOME, runLine, type HuntFs } from './huntShell';

const KEY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const HINT_COST = 0.15;
const MIN_XP_SHARE = 0.55;

type LiveSession = { level: HuntLevelData; key: string; fs: HuntFs; cwd: string };

const sessions = new Map<string, LiveSession>();
let nextSession = 0;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** The same student always gets the same key for a room; different students do not. */
export function createRoom(level: HuntLevelData, studentKey: string) {
  const random = seededRandom(hash(`${studentKey}:${level.id}`));
  const makeKey = () => {
    const part = () => Array.from({ length: 4 }, () => KEY_ALPHABET[Math.floor(random() * KEY_ALPHABET.length)]).join('');
    return `${part()}-${part()}`;
  };
  const key = makeKey();
  const used = new Set([key]);
  const ctx: HuntBuildContext = {
    key,
    decoy: () => {
      let value = makeKey();
      while (used.has(value)) value = makeKey();
      used.add(value);
      return value;
    },
    int: (min, max) => min + Math.floor(random() * (max - min + 1)),
    pick: (list) => list[Math.floor(random() * list.length)],
    shuffle: (list) => {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
  return { key, files: level.build(ctx) };
}

export function huntReward(level: HuntLevel, hintsUsed: number) {
  const share = Math.max(MIN_XP_SHARE, 1 - HINT_COST * hintsUsed);
  return { xp: Math.round(level.xp * share), coins: level.coins };
}

/** Decides whether text sent to unlock opens the door. Shared with the Docker Lab API. */
export function judgeUnlock(
  level: HuntLevelData,
  key: string,
  text: string,
  hintsUsed: number,
): { lines: HuntLine[]; unlocked?: HuntUnlock } {
  const keys = findKeys(text);
  if (keys.length === 0) {
    return { lines: [{ kind: 'error', text: 'unlock: no key found. A key looks like AB2C-D3EF.' }] };
  }
  if (keys.length > 1) {
    return { lines: [{ kind: 'error', text: `unlock: got ${keys.length} different keys. Filter until only one is left.` }] };
  }
  if (keys[0] !== key) return { lines: [{ kind: 'error', text: 'unlock: that key does not fit this door.' }] };
  return {
    lines: [{ kind: 'system', text: 'The lock clicks open!' }],
    unlocked: { ...huntReward(level, hintsUsed), solution: level.solution, learned: level.learned },
  };
}

function publicLevel({ solution: _solution, learned: _learned, build: _build, ...level }: HuntLevelData): HuntLevel {
  return level;
}

export const mockHuntService: HuntService = {
  listLevels: async () => huntLevels.map(publicLevel),
  openLevel: async (levelId, studentKey) => {
    const level = huntLevels.find((l) => l.id === levelId);
    if (!level) throw new Error('This room is not available.');
    const { key, files } = createRoom(level, studentKey);
    nextSession += 1;
    const id = `hunt-${nextSession}`;
    sessions.set(id, { level, key, fs: buildFs(files), cwd: HUNT_HOME });
    return { id, levelId, user: 'student', cwd: displayCwd(HUNT_HOME), sandbox: 'simulated' };
  },
  runCommand: async (sessionId, input, hintsUsed) => {
    const session = sessions.get(sessionId);
    if (!session) throw new Error('This session has ended. Reopen the room to continue.');
    const result = runLine(session.fs, session.cwd, input);
    session.cwd = result.cwd;
    const cwd = displayCwd(result.cwd);

    if (result.unlockInput === undefined) return { lines: result.lines, cwd, clear: result.clear };

    return { ...judgeUnlock(session.level, session.key, result.unlockInput, hintsUsed), cwd };
  },
  closeLevel: async (sessionId) => {
    sessions.delete(sessionId);
  },
};
