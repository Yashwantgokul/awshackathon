import type { CodeRunnerService, CourseService, DesignLabService, DsaPathService, HuntService, JudgeService, LabSessionService, RcaService, SiteDeployService } from './contracts';
import { cloudLabService } from './cloud/labService';
import { cloudCodeRunner, cloudJudgeService } from './cloud/codeService';
import { cloudDesignService } from './cloud/designService';
import { cloudHuntService } from './cloud/huntService';
import { cloudSiteService } from './cloud/siteService';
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

const SIGN_IN_NEEDED = 'Sign in with Google to use your virtual computer. You can do that from Settings.';

/** Guests have no virtual computer: nothing is simulated, so they are asked to sign in. */
const guestLabService: LabSessionService = {
  ...mockLabService,
  isSimulated: false,
  launch: ({ onStage }) => {
    onStage('preparing');
    return { done: Promise.reject(new Error(SIGN_IN_NEEDED)), cancel: () => {} };
  },
};

const active = (): LabSessionService =>
  LAB_API_URL ? dockerLabService : useCloudLab ? cloudLabService : guestLabService;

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
  get specs() {
    return active().specs;
  },
  createWorkspace: () => active().createWorkspace(),
  launch: (options) => active().launch(options),
  verifyTask: (task, fs) => active().verifyTask(task, fs),
  runCommand: (input, fs, cwd) => active().runCommand(input, fs, cwd),
  createEntry: (fs, dir, name, type) => active().createEntry(fs, dir, name, type),
  readFile: (path) => active().readFile(path),
  openTerminal: () => active().openTerminal(),
  openDesktop: () => active().openDesktop(),
  refreshFiles: () => active().refreshFiles(),
  endSession: () => active().endSession(),
};
export const rcaService: RcaService = mockRcaService;
const guestHuntService: HuntService = {
  ...mockHuntService,
  openLevel: () => Promise.reject(new Error('Sign in with Google to play Key Hunt. You can do that from Settings.')),
};
const activeHunt = (): HuntService => (LAB_API_URL ? dockerHuntService : useCloudLab ? cloudHuntService : guestHuntService);
export const huntService: HuntService = {
  listLevels: () => activeHunt().listLevels(),
  openLevel: (levelId, studentKey) => activeHunt().openLevel(levelId, studentKey),
  runCommand: (sessionId, input, hintsUsed) => activeHunt().runCommand(sessionId, input, hintsUsed),
  closeLevel: (sessionId) => activeHunt().closeLevel(sessionId),
};
const activeDesign = (): DesignLabService => (LAB_API_URL ? dockerDesignService : cloudDesignService);
export const designLabService: DesignLabService = {
  get available() {
    return LAB_API_URL ? dockerDesignService.available : useCloudLab;
  },
  get pollMs() {
    return activeDesign().pollMs;
  },
  listScenarios: () => activeDesign().listScenarios(),
  start: (scenarioId, studentKey, decisions) => activeDesign().start(scenarioId, studentKey, decisions),
  state: (ticket) => activeDesign().state(ticket),
  apply: (ticket, decisions) => activeDesign().apply(ticket, decisions),
  traffic: (ticket, level) => activeDesign().traffic(ticket, level),
  check: (ticket) => activeDesign().check(ticket),
  stop: (ticket) => activeDesign().stop(ticket),
  liveUrl: (state) => activeDesign().liveUrl(state),
};
// Signed-in students run code on the AWS sandbox; guests use the in-app practice runner.
const activeRunner = (): CodeRunnerService => (useCloudLab ? cloudCodeRunner : mockCodeRunner);
export const codeRunnerService: CodeRunnerService = {
  get mode() {
    return activeRunner().mode;
  },
  languages: () => activeRunner().languages(),
  needsPreparing: (languageId) => activeRunner().needsPreparing?.(languageId) ?? false,
  prepare: (languageId) => activeRunner().prepare?.(languageId) ?? Promise.resolve(true),
  run: (request) => activeRunner().run(request),
};
// Signed-in students publish to S3 + CloudFront; a local Lab API takes priority for development.
const activeSites = (): SiteDeployService => (LAB_API_URL ? dockerSiteService : cloudSiteService);
export const siteDeployService: SiteDeployService = {
  get available() {
    return LAB_API_URL ? dockerSiteService.available : useCloudLab && cloudSiteService.available;
  },
  deploy: (name, files, onStage) => activeSites().deploy(name, files, onStage),
  listSites: () => (LAB_API_URL || useCloudLab ? activeSites().listSites() : Promise.resolve([])),
  rollback: (id, version) => activeSites().rollback(id, version),
  unpublish: (id) => activeSites().unpublish(id),
};
export const dsaPathService: DsaPathService = mockDsaPathService;
// Signed in: the judge runs on the server, with hidden tests that never reach the phone.
const activeJudge = (): JudgeService => (useCloudLab ? cloudJudgeService : mockJudgeService);
export const judgeService: JudgeService = {
  get mode() {
    return activeJudge().mode;
  },
  run: (problemId, request) => activeJudge().run(problemId, request),
  submit: (problemId, request) => activeJudge().submit(problemId, request),
  complexity: (problemId, request) => activeJudge().complexity(problemId, request),
};

export * as progressService from './mock/progressService';
