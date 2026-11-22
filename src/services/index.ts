import type { CourseService, LabSessionService, RcaService } from './contracts';
import { mockCourseService } from './mock/courseService';
import { mockLabService } from './mock/labService';
import { mockRcaService } from './mock/rcaService';

/**
 * Single switch-point for data sources. Replace these with AWS-backed
 * implementations (e.g. an API Gateway client) when the backend exists.
 */
export const courseService: CourseService = mockCourseService;
export const labSessionService: LabSessionService = mockLabService;
export const rcaService: RcaService = mockRcaService;

export * as progressService from './mock/progressService';
