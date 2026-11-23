import type { CourseService, DesignLabService, HuntService, LabSessionService, RcaService } from './contracts';
import { mockCourseService } from './mock/courseService';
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

export * as progressService from './mock/progressService';
