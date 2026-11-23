/**
 * Service contracts. Screens depend on these interfaces only, so the mock
 * implementations in ./mock can later be swapped for AWS-backed clients
 * (API Gateway + Lambda + DynamoDB, EC2 lab sessions) without touching UI.
 */
import type { Course } from '@/types/course';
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
import type { DesignDecisions, DesignRunState, DesignRunTicket, DesignScenario } from '@/types/design';
import type { HuntCommandResult, HuntLevel, HuntSession } from '@/types/hunt';
import type { Lesson, Quiz } from '@/types/lesson';
import type { RcaCase, RcaResult, RcaRival, RcaSubmission } from '@/types/rca';
import type { RunnerLanguage, RunRequest, RunResult } from '@/types/code-runner';
import type { DeployedSite, DeployFile, DeployResult } from '@/types/web-lab';

/** Runs IDE code. Judge0 replaces the mock by changing src/services/index.ts only. */
export interface CodeRunnerService {
  readonly mode: 'practice' | 'cloud';
  languages(): Promise<RunnerLanguage[]>;
  run(request: RunRequest): Promise<RunResult>;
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

/** System Design Lab. Runs real infrastructure, so it has no simulated results. */
export interface DesignLabService {
  readonly available: boolean;
  listScenarios(): Promise<DesignScenario[]>;
  startRun(scenarioId: string, decisions: DesignDecisions, studentKey: string): Promise<DesignRunTicket>;
  getRun(ticket: DesignRunTicket): Promise<DesignRunState>;
  cancelRun(ticket: DesignRunTicket): Promise<void>;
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
  readonly isSimulated: boolean;
  createWorkspace(): FileSystem;
  launch(options: LaunchOptions): LaunchHandle;
  verifyTask(task: LabTask, fs: FileSystem): Promise<VerifyResult>;
  runCommand(input: string, fs: FileSystem, cwd: string): Promise<CommandResult>;
  createEntry(fs: FileSystem, dir: string, name: string, type: FsEntryType): Promise<{ fs: FileSystem; error: string | null }>;
  /** Starts the graphical desktop. Null means this lab has no real desktop. */
  openDesktop(): Promise<DesktopConnection | null>;
  /** Latest files, including changes made in the desktop. Null if unavailable. */
  refreshFiles(): Promise<FileSystem | null>;
  endSession(): Promise<void>;
}
