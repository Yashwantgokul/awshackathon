import type { CodeRunnerService, CourseService, DesignLabService, DsaPathService, HuntService, JudgeService, LabSessionService, RcaService, SiteDeployService } from './contracts';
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
 * Single switch-point for data sources. Replace these with AWS-backed
 * implementations (e.g. an API Gateway client) when the backend exists.
 */
export const courseService: CourseService = mockCourseService;
// Real Docker labs when a Lab API is configured, otherwise the on-device simulator.
export const labSessionService: LabSessionService = LAB_API_URL ? dockerLabService : mockLabService;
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
