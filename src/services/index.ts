import type { CodeRunnerService, CourseService, DesignLabService, DsaPathService, HuntService, JudgeService, LabSessionService, RcaService, SiteDeployService } from './contracts';
import { cloudLabService } from './cloud/labService';
import { dockerSiteService } from './docker/siteService';
import { mockCodeRunner } from './mock/codeRunner';
import { mockCourseService } from './mock/courseService';
import { mockDsaPathService } from './mock/dsaPathService';
import { mockJudgeService } from './mock/judgeService';
import { LAB_API_URL } from './docker/client';
import { dockerDesignService } from './docker/designService';
import { dockerHuntService } from './docker/huntService';
import { dockerLabService } from './docker/labService';
import { mockHuntService } from './mock/huntService';
import { mockLabService } from './mock/labService';
import { mockRcaService } from './mock/rcaService';

/**
 * Single switch-point for data sources.
 *
 * The lab uses a real Fargate computer when someone is signed in, and the
 * on-device simulation otherwise (guest mode). `configureLab` is called from the
 * app whenever the sign-in state changes.
 */
export const courseService: CourseService = mockCourseService;

// A configured Lab API (Docker) wins. Otherwise a signed-in student gets a cloud
// Fargate computer, and guests get the on-device simulator.
let useCloudLab = false;
export function configureLab(options: { cloud: boolean }) {
  useCloudLab = options.cloud;
}

const active = (): LabSessionService =>
  LAB_API_URL ? dockerLabService : useCloudLab ? cloudLabService : mockLabService;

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
  verifyTask: (task, fs) => active().verifyTask(task, fs),
  runCommand: (input, fs, cwd) => active().runCommand(input, fs, cwd),
  createEntry: (fs, dir, name, type) => active().createEntry(fs, dir, name, type),
  readFile: (path) => active().readFile(path),
  openDesktop: () => active().openDesktop(),
  refreshFiles: () => active().refreshFiles(),
  endSession: () => active().endSession(),
};
export const rcaService: RcaService = mockRcaService;
export const huntService: HuntService = LAB_API_URL ? dockerHuntService : mockHuntService;
export const designLabService: DesignLabService = dockerDesignService;
// Swap for a Judge0 client behind API Gateway. No screen changes are needed.
export const codeRunnerService: CodeRunnerService = mockCodeRunner;
// Swap for the API Gateway deploy client when the AWS path exists.
export const siteDeployService: SiteDeployService = dockerSiteService;
export const dsaPathService: DsaPathService = mockDsaPathService;
// Swap for Judge0JudgeService. Hidden tests then stay on the server.
export const judgeService: JudgeService = mockJudgeService;

export * as progressService from './mock/progressService';
