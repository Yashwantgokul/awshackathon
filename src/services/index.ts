import { cloudLabService } from './cloud/labService';
import type { CourseService, LabSessionService } from './contracts';
import { mockCourseService } from './mock/courseService';
import { mockLabService } from './mock/labService';

/**
 * Single switch-point for data sources.
 *
 * The lab uses a real Fargate computer when someone is signed in, and the
 * on-device simulation otherwise (guest mode). `configureLab` is called from the
 * app whenever the sign-in state changes.
 */
export const courseService: CourseService = mockCourseService;

let useCloudLab = false;
export function configureLab(options: { cloud: boolean }) {
  useCloudLab = options.cloud;
}

const active = (): LabSessionService => (useCloudLab ? cloudLabService : mockLabService);

export const labSessionService: LabSessionService = {
  get stages() {
    return active().stages;
  },
  get sessionMinutes() {
    return active().sessionMinutes;
  },
  get isSimulated() {
    return active().isSimulated;
  },
  createWorkspace: () => active().createWorkspace(),
  launch: (options) => active().launch(options),
  loadFs: () => active().loadFs(),
  verifyTask: (task, fs) => active().verifyTask(task, fs),
  runCommand: (input, fs, cwd) => active().runCommand(input, fs, cwd),
  createEntry: (fs, dir, name, type) => active().createEntry(fs, dir, name, type),
  readFile: (path) => active().readFile(path),
  endSession: () => active().endSession(),
};

export * as progressService from './mock/progressService';
