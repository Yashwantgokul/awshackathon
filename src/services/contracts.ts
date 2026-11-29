/**
 * Service contracts. Screens depend on these interfaces only, so the mock
 * implementations in ./mock can later be swapped for AWS-backed clients
 * (API Gateway + Lambda + DynamoDB, Fargate lab sessions) without touching UI.
 */
import type { Course } from '@/types/course';
import type {
  ComplexityPoint,
  DsaLanguage,
  DsaReward,
  Exercise,
  ExerciseAnswer,
  ExerciseResult,
  JudgeRequest,
  TestResult,
  Unit,
  Verdict,
} from '@/types/dsa';
import type {
  CommandResult,
  DesktopConnection,
  FileSystem,
  FsEntryType,
  LabTask,
  LaunchStage,
  LaunchStageId,
  VerifyResult,
} from '@/types/lab';
import type { DesignDecisions, DesignScenario, LiveState, LiveTicket, TrafficLevel } from '@/types/design';
import type { HuntCommandResult, HuntLevel, HuntSession } from '@/types/hunt';
import type { Lesson, Quiz } from '@/types/lesson';
import type { RcaCase, RcaResult, RcaRival, RcaSubmission } from '@/types/rca';
import type { RunnerLanguage, RunRequest, RunResult } from '@/types/code-runner';
import type { DeployedSite, DeployFile, DeployResult } from '@/types/web-lab';

/** Runs IDE code. Judge0 replaces the mock by changing src/services/index.ts only. */
export interface CodeRunnerService {
  readonly mode: 'practice' | 'cloud';
  languages(): Promise<RunnerLanguage[]>;
  /** True when a language must load before its first run. */
  needsPreparing?(languageId: string): boolean;
  /** Loads a language ahead of a run. Resolves to false if it cannot load. */
  prepare?(languageId: string): Promise<boolean>;
  run(request: RunRequest): Promise<RunResult>;
}

/** DSA Quest path and rewards. In cloud mode the server awards everything. */
export interface DsaPathService {
  getPath(userId: string): Promise<Unit[]>;
  getLesson(lessonId: string): Promise<Exercise[]>;
  submitExercise(id: string, answer: ExerciseAnswer): Promise<ExerciseResult>;
  finishLesson(lessonId: string, mistakes: number): Promise<DsaReward>;
  /** A wrong answer on a lesson's scored final exercise costs one energy. */
  chargeWrongAnswer(): Promise<void>;
  /** Scores a Submit. A wrong answer costs one energy. */
  recordSubmission(problemId: string, language: DsaLanguage, verdict: Verdict, isDaily: boolean): Promise<DsaReward | null>;
  unlockHint(problemId: string): Promise<boolean>;
  markEditorialRead(problemId: string): Promise<void>;
  buyStreakFreeze(): Promise<boolean>;
}

/** Runs problems against tests. Judge0 replaces the mock in src/services/index.ts. */
export interface JudgeService {
  readonly mode: 'practice' | 'cloud';
  /** Public and custom tests. Free and unlimited. */
  run(problemId: string, request: JudgeRequest): Promise<TestResult[]>;
  /** Public and hidden tests. Hidden inputs are never returned. */
  submit(problemId: string, request: JudgeRequest): Promise<Verdict>;
  /** Runtime by input size. Empty until Judge0 is linked. */
  complexity(problemId: string, request: JudgeRequest): Promise<ComplexityPoint[]>;
}

export type DeployStage = 'upload' | 'check';

/** Publishes student websites. The AWS version keeps this same contract. */
export interface SiteDeployService {
  readonly available: boolean;
  deploy(siteName: string, files: DeployFile[], onStage: (stage: DeployStage) => void): Promise<DeployResult>;
  listSites(): Promise<DeployedSite[]>;
  rollback(siteId: string, version: number): Promise<DeployedSite>;
  unpublish(siteId: string): Promise<void>;
}

/**
 * Kurinji Key Hunt. Sessions hide the file system and keys from the screens,
 * so a real per-student Linux container can implement this later.
 */
export interface HuntService {
  listLevels(): Promise<HuntLevel[]>;
  openLevel(levelId: string, studentKey: string): Promise<HuntSession>;
  runCommand(sessionId: string, input: string, hintsUsed: number): Promise<HuntCommandResult>;
  closeLevel(sessionId: string): Promise<void>;
}

/**
 * System Design Lab. Each student's system really runs (servers, database, cache, load balancer)
 * at a live URL while a simulated crowd uses it, so it has no simulated results.
 */
export interface DesignLabService {
  readonly available: boolean;
  listScenarios(): Promise<DesignScenario[]>;
  /** Starts the student's live system, or resumes the one already running. */
  start(scenarioId: string, studentKey: string, decisions?: DesignDecisions): Promise<LiveTicket>;
  state(ticket: LiveTicket): Promise<LiveState>;
  /** Redeploys the running system with new choices. */
  apply(ticket: LiveTicket, decisions: DesignDecisions): Promise<LiveState>;
  traffic(ticket: LiveTicket, level: TrafficLevel): Promise<LiveState>;
  /** Runs the graded peak-traffic check. */
  check(ticket: LiveTicket): Promise<LiveState>;
  stop(ticket: LiveTicket): Promise<void>;
  /** The full address of the live site, to open or share. */
  liveUrl(state: LiveState): string;
  /** How often to refresh the live view. */
  readonly pollMs: number;
}

/** Competitive RCA rounds. Grading belongs on the server once the backend exists. */
export interface RcaService {
  listCases(): Promise<RcaCase[]>;
  getCase(id: string): Promise<RcaCase | null>;
  getRivals(rating: number): Promise<RcaRival[]>;
  submit(submission: RcaSubmission): Promise<RcaResult>;
}

export interface CourseService {
  listCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | null>;
  getLesson(id: string): Promise<Lesson | null>;
  getQuiz(id: string): Promise<Quiz | null>;
}

export interface LaunchOptions {
  onStage: (stage: LaunchStageId) => void;
  /** Development switch: reject partway through to exercise the error UI. */
  simulateFailure?: boolean;
  /** Identifies the student, so each one gets a single running computer. */
  studentKey?: string;
}

/** The real workspace after launch. Null means keep the local simulated one. */
export type LaunchedWorkspace = { fs: FileSystem; cwd: string } | null;

export interface LaunchHandle {
  /** Resolves when the workspace is ready; rejects on failure. */
  done: Promise<LaunchedWorkspace>;
  cancel: () => void;
}

export interface LabSessionService {
  readonly stages: LaunchStage[];
  readonly sessionMinutes: number;
  /** True for the on-device practice computer, false for a real cloud session. */
  readonly isSimulated: boolean;
  /** What the intro screen says about the computer. Falls back to the local Docker lab's wording. */
  readonly specs?: { system: string; connection: string; resources: string };
  createWorkspace(): FileSystem;
  launch(options: LaunchOptions): LaunchHandle;
  verifyTask(task: LabTask, fs: FileSystem): Promise<VerifyResult>;
  /** Never rejects: failures come back as error lines so the terminal can show them. */
  runCommand(input: string, fs: FileSystem, cwd: string): Promise<CommandResult>;
  /** Creates a folder or file from the Files app. */
  createEntry(fs: FileSystem, dir: string, name: string, type: FsEntryType): Promise<{ fs: FileSystem; error: string | null }>;
  /** Reads the start of a text file for the Files app's viewer. */
  readFile(path: string): Promise<{ text: string; truncated: boolean } | { error: string }>;
  /** Address of a live, full-featured terminal page. Null means this lab only has the basic command box. */
  openTerminal(): Promise<DesktopConnection | null>;
  /** Starts the graphical desktop. Null means this lab has no real desktop. */
  openDesktop(): Promise<DesktopConnection | null>;
  /** Latest files, including changes made in the desktop. Null if unavailable. */
  refreshFiles(): Promise<FileSystem | null>;
  /** Ends the session and frees its computer. Safe to call when nothing is running. */
  endSession(): Promise<void>;
}
