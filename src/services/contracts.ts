/**
 * Service contracts. Screens depend on these interfaces only, so the mock
 * implementations in ./mock can later be swapped for AWS-backed clients
 * (API Gateway + Lambda + DynamoDB, Fargate lab sessions) without touching UI.
 */
import type { Course } from '@/types/course';
import type {
  CommandResult,
  FileSystem,
  LabTask,
  LaunchStage,
  LaunchStageId,
  VerifyResult,
} from '@/types/lab';
import type { Lesson, Quiz } from '@/types/lesson';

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
}

export interface LaunchHandle {
  /** Resolves when the workspace is ready; rejects on failure. */
  done: Promise<void>;
  cancel: () => void;
}

export interface LabSessionService {
  readonly stages: LaunchStage[];
  readonly sessionMinutes: number;
  /** True for the on-device practice computer, false for a real cloud session. */
  readonly isSimulated: boolean;
  createWorkspace(): FileSystem;
  launch(options: LaunchOptions): LaunchHandle;
  /** The file map right after launch, when the service has one that differs from `createWorkspace`. */
  loadFs(): Promise<FileSystem | null>;
  verifyTask(task: LabTask, fs: FileSystem): Promise<VerifyResult>;
  /** Never rejects: failures come back as error lines so the terminal can show them. */
  runCommand(input: string, fs: FileSystem, cwd: string): Promise<CommandResult>;
  /** Creates a folder or file from the Files app. */
  createEntry(
    fs: FileSystem,
    dir: string,
    name: string,
    type: 'dir' | 'file',
  ): Promise<{ fs: FileSystem; error: string | null }>;
  /** Reads the start of a text file for the Files app's viewer. */
  readFile(path: string): Promise<{ text: string; truncated: boolean } | { error: string }>;
  /** Ends the session and frees its computer. Safe to call when nothing is running. */
  endSession(): Promise<void>;
}
