export type RunStatus = 'accepted' | 'compile_error' | 'runtime_error' | 'time_limit' | 'memory_limit' | 'internal_error';

export interface RunRequest {
  languageId: string;
  source: string;
  stdin?: string;
  /** Overrides the runner's default limit for the whole program. */
  timeLimitMs?: number;
}

export interface RunResult {
  status: RunStatus;
  stdout: string;
  stderr: string;
  compileOutput?: string;
  timeMs?: number;
  memoryKb?: number;
  /** True when the output is a labelled sample and the code did not really execute. */
  simulated?: boolean;
}

export interface RunnerLanguage {
  id: string;
  name: string;
  template: string;
}

export interface CodeSnippet {
  id: string;
  languageId: string;
  name: string;
  source: string;
  updatedAt: number;
}
