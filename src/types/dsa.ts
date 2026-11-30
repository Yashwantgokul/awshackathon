import type { RunRequest } from '@/types/code-runner';

export type DsaLanguage = 'javascript' | 'python';
export type Difficulty = 'easy' | 'medium' | 'hard';

/** One picture in a concept animation or a "visualise example" playback. */
export interface VisualFrame {
  cells: string[];
  /** Cells being looked at right now. */
  active?: number[];
  /** Cells already finished. */
  done?: number[];
  note: string;
  /** A small key-value table, for hash maps and running totals. */
  table?: { label: string; value: string }[];
}

export interface CodeCheck {
  fn: string;
  tests: { args: unknown[]; expected: unknown }[];
  /** Compare a changed argument instead of the return value. */
  outArg?: number;
}

interface ExerciseBase {
  id: string;
  /** Shown after answering, right or wrong. */
  explanation: string;
}

export interface ConceptExercise extends ExerciseBase {
  type: 'concept';
  title: string;
  body: string;
  frames?: VisualFrame[];
  /** A small table to show, such as rows from a SQL lesson database. */
  table?: ResultTable;
}

/** Rows shown as a grid, with column names on top. */
export interface ResultTable {
  columns: string[];
  rows: (string | number | null)[][];
}

export interface TraceExercise extends ExerciseBase {
  type: 'trace';
  prompt: string;
  code: string;
  /** Each step highlights a 1-based line of code. */
  steps: { line: number; note: string }[];
  options: string[];
  answer: number;
}

export interface VisualSortExercise extends ExerciseBase {
  type: 'visual_sort';
  prompt: string;
  items: number[];
  target: number[];
}

export interface FillBlankExercise<C = CodeCheck> extends ExerciseBase {
  type: 'fill_blank';
  prompt: string;
  /** Contains ___ exactly once. */
  code: string;
  solution: string;
  check: C;
}

export interface ParsonsExercise<C = CodeCheck> extends ExerciseBase {
  type: 'parsons';
  prompt: string;
  /** In the correct order. The player shuffles them. */
  lines: string[];
  check: C;
}

export interface SpotBugExercise<C = CodeCheck> extends ExerciseBase {
  type: 'spot_bug';
  prompt: string;
  lines: string[];
  /** 0-based index of the wrong line. */
  bugLine: number;
  fix: string;
  check: C;
}

export interface ComplexityExercise extends ExerciseBase {
  type: 'complexity';
  prompt: string;
  code: string;
  timeOptions: string[];
  time: number;
  spaceOptions: string[];
  space: number;
}

/** `C` is how typed answers are checked: a JavaScript function for DSA, a query for SQL. */
export type Exercise<C = CodeCheck> =
  | ConceptExercise
  | TraceExercise
  | VisualSortExercise
  | FillBlankExercise<C>
  | ParsonsExercise<C>
  | SpotBugExercise<C>
  | ComplexityExercise;

export type ExerciseAnswer =
  | { type: 'concept' }
  | { type: 'trace'; choice: number }
  | { type: 'visual_sort'; order: number[] }
  | { type: 'fill_blank'; text: string }
  | { type: 'parsons'; lines: string[] }
  | { type: 'spot_bug'; line: number; fix: string }
  | { type: 'complexity'; time: number; space: number };

export interface ExerciseResult {
  correct: boolean;
  explanation: string;
  /** What went wrong when the student's code ran. */
  detail?: string;
  /** The code could not run, so this attempt is not counted as a wrong answer. */
  invalid?: boolean;
}

export interface DsaLesson<C = CodeCheck> {
  id: string;
  title: string;
  summary: string;
  exercises: Exercise<C>[];
}

export interface ProblemExample {
  args: unknown[];
  output: unknown;
  explanation?: string;
}

export type OutputCompare = 'exact' | 'sorted' | 'groups';

export interface JudgeCase {
  args: unknown[];
  expected: unknown;
}

export interface DsaProblem {
  id: string;
  title: string;
  difficulty: Difficulty;
  unit: number;
  tags: string[];
  statement: string;
  constraints: string[];
  examples: ProblemExample[];
  params: { name: string; type: 'int' | 'int[]' | 'string' | 'string[]' | 'int[][]' }[];
  fn: Record<DsaLanguage, string>;
  starter: Record<DsaLanguage, string>;
  reference: Record<DsaLanguage, string>;
  /** Compare a changed argument instead of the return value. */
  outArg?: number;
  compare?: OutputCompare;
  timeLimitMs: number;
  publicTests: JudgeCase[];
  hiddenTests: JudgeCase[];
  /** Builds large hidden inputs. Expected output comes from `solve`. */
  largeInputs?: () => unknown[][];
  solve: (...args: never[]) => unknown;
  /** A custom animation for "visualise example". Defaults to walking the input. */
  visualise?: (...args: never[]) => VisualFrame[];
  hints: [string, string, string];
  editorial: { approach: string; time: string; space: string; why: string };
}

export type NodeKind = 'lesson' | 'problem' | 'checkpoint' | 'legendary';
export type NodeStatus = 'locked' | 'available' | 'current' | 'done';

export interface PathNodeDef {
  id: string;
  kind: NodeKind;
  title: string;
  lessonId?: string;
  /** One for problem nodes, several for a checkpoint. */
  problemIds?: string[];
}

export interface UnitDef {
  id: string;
  number: number;
  title: string;
  ideas: string;
  checkpointExample: string;
  /** Units without content are visible but locked. */
  nodes: PathNodeDef[];
}

export interface PathNode extends PathNodeDef {
  status: NodeStatus;
  crowns: number;
  /** Crowns have faded, so a practice session would restore them. */
  fading: boolean;
}

export interface Unit extends Omit<UnitDef, 'nodes'> {
  nodes: PathNode[];
  open: boolean;
  hasContent: boolean;
  complete: boolean;
  doneCount: number;
  /** Total crowns against the maximum for the unit. */
  crowns: number;
  maxCrowns: number;
}

export interface DsaWallet {
  gems: number;
  energy: number;
  energyUpdatedAt: number;
  streakFreezes: number;
}

export interface NodeProgress {
  crowns: number;
  lastPractisedAt: number;
}

export interface DsaSubmission {
  problemId: string;
  language: DsaLanguage;
  verdict: VerdictStatus;
  passed: number;
  total: number;
  runtimeMs?: number;
  at: number;
}

export interface SolvedProblem {
  language: DsaLanguage;
  solvedAt: number;
  firstTry: boolean;
  usedHints: boolean;
}

export interface DsaProgress {
  nodes: Record<string, NodeProgress>;
  wallet: DsaWallet;
  solved: Record<string, SolvedProblem>;
  /** Scored submissions per problem. */
  attempts: Record<string, number>;
  /** Hint levels unlocked per problem, from 0 to 3. */
  hints: Record<string, number>;
  /** Editorials opened before solving. They count as using hints. */
  editorialPeeks: string[];
  submissions: DsaSubmission[];
  drafts: Record<string, string>;
  xpEarned: number;
  streak: number;
  lastActiveDay: string | null;
  /** The week a streak freeze was last used. */
  freezeWeek: string | null;
  dailyDone: string[];
  badges: string[];
}

export type StreakEvent = 'extend' | 'reset' | 'none';

export interface DsaReward {
  title: string;
  xp: number;
  gems: number;
  crowns: number;
  bonuses: ('no_hints' | 'first_try' | 'daily' | 'checkpoint' | 'legendary')[];
  streakEvent: StreakEvent;
  badges: string[];
  energyRefilled: boolean;
  /** The first time this node was finished. */
  firstClear: boolean;
  unitCleared: number | null;
}

export type TestStatus = 'passed' | 'wrong_answer' | 'runtime_error' | 'time_limit' | 'compile_error' | 'not_run' | 'ran';

export interface TestResult {
  id: string;
  scope: 'public' | 'custom';
  status: TestStatus;
  input: string;
  expected?: string;
  actual?: string;
  logs?: string;
  error?: string;
  runtimeMs?: number;
}

export type VerdictStatus = 'accepted' | 'wrong_answer' | 'time_limit' | 'runtime_error' | 'compile_error' | 'internal_error';

/** Hidden inputs never appear here, so the cloud judge can return this as it is. */
export interface Verdict {
  status: VerdictStatus;
  passed: number;
  total: number;
  firstFailure?: { category: 'wrong_answer' | 'time_limit' | 'runtime_error'; scope: 'public' | 'hidden' };
  runtimeMs?: number;
  memoryKb?: number;
  message?: string;
}

export interface JudgeRequest extends RunRequest {
  /** Student inputs, written as comma-separated JSON values. */
  customInputs?: string[];
}

export interface ComplexityPoint {
  size: number;
  studentMs: number;
  referenceMs: number;
}
