export type FsEntryType = 'dir' | 'file';

/** Simulated workspace file system: absolute path → entry type. */
export type FileSystem = Record<string, FsEntryType>;

export interface FsEntry {
  name: string;
  path: string;
  type: FsEntryType;
}

export type LabTaskCheck =
  | { kind: 'dirExists'; path: string }
  | { kind: 'fileExists'; path: string };

export interface LabTask {
  id: string;
  title: string;
  goal: string;
  instructions: string[];
  hint: string;
  check: LabTaskCheck;
  /** Optional stretch goal for students who want more. */
  secret?: string;
}

export type LaunchStageId = 'preparing' | 'configuring' | 'connecting' | 'ready';

export interface LaunchStage {
  id: LaunchStageId;
  title: string;
  detail: string;
}

export interface VerifyResult {
  passed: boolean;
  title: string;
  message: string;
}

export type TerminalLineKind = 'input' | 'output' | 'error' | 'system';

export interface TerminalLine {
  id: number;
  kind: TerminalLineKind;
  text: string;
  cwd?: string;
}

export interface CommandResult {
  lines: { kind: TerminalLineKind; text: string }[];
  fs: FileSystem;
  cwd: string;
  clear?: boolean;
}

/** Where the app loads the student's graphical desktop from. */
export interface DesktopConnection {
  url: string;
  origin: string;
}

export type LabSessionStatus = 'idle' | 'ready';

export interface LabSession {
  status: LabSessionStatus;
  startedAt: number | null;
  /** Lesson that sent the student into the lab, if any. */
  lessonId: string | null;
  fs: FileSystem;
  cwd: string;
}
