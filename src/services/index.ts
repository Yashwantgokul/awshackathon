import type { CourseService, LabSessionService } from './contracts';
import { mockCourseService } from './mock/courseService';
import { mockLabService } from './mock/labService';

/**
 * Single switch-point for data sources. Replace these with AWS-backed
 * implementations (e.g. an API Gateway client) when the backend exists.
 */
export const courseService: CourseService = mockCourseService;
export const labSessionService: LabSessionService = mockLabService;

export * as progressService from './mock/progressService';
