import type { LanguageCode } from './user';

/** Kurinji Key Hunt: a story-driven Linux wargame. */
export type HuntText = Record<LanguageCode, string>;

/** What the phone is allowed to see about a room. It never contains the key. */
export interface HuntLevel {
  id: string;
  number: number;
  room: HuntText;
  story: HuntText;
  goal: HuntText;
  /** Commands this room teaches. */
  skills: string[];
  /** Commands offered as tappable chips. */
  chips: string[];
  xp: number;
  coins: number;
  hints: [HuntText, HuntText, HuntText];
}

export interface HuntSession {
  id: string;
  levelId: string;
  user: string;
  /** Current folder as shown in the prompt, for example ~/cabinet. */
  cwd: string;
  /** Whether commands run in a real Linux container or the on-device simulator. */
  sandbox: 'container' | 'simulated';
}

export type HuntLineKind = 'output' | 'error' | 'system';

export interface HuntLine {
  kind: HuntLineKind;
  text: string;
}

export interface HuntUnlock {
  xp: number;
  coins: number;
  solution: string[];
  learned: HuntText;
}

export interface HuntCommandResult {
  lines: HuntLine[];
  cwd: string;
  clear?: boolean;
  unlocked?: HuntUnlock;
}

export interface HuntRecord {
  xp: number;
  hintsUsed: number;
}

export interface HuntProgress {
  /** Makes every student's keys different. The backend will own this later. */
  studentKey: string;
  cleared: Record<string, HuntRecord>;
}

export interface HuntClear {
  levelId: string;
  room: string;
  xp: number;
  coins: number;
  hintsUsed: number;
  minutes: number;
}
