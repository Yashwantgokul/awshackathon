import { courses } from '@/data/courses';
import { getLessonSections, labTasks, lessonQuizzes } from '@/data/lessons';
import { quizzes } from '@/data/quizzes';
import type { CourseService } from '@/services/contracts';
import type { Course, CourseModule, LessonSummary } from '@/types/course';
import type { Lesson } from '@/types/lesson';

const XP_BY_KIND: Record<LessonSummary['kind'], number> = { read: 30, quiz: 40, lab: 50 };

/** Synchronous lookups shared by the mock service and progress helpers. */
export function findLessonContext(
  lessonId: string,
): { course: Course; module: CourseModule; summary: LessonSummary; index: number } | null {
  for (const course of courses) {
    let index = 0;
    for (const module of course.modules) {
      for (const summary of module.lessons) {
        if (summary.id === lessonId) return { course, module, summary, index };
        index += 1;
      }
    }
  }
  return null;
}

export function flatLessons(course: Course): LessonSummary[] {
  return course.modules.flatMap((m) => m.lessons);
}

export function courseMinutes(course: Course): number {
  return flatLessons(course).reduce((sum, l) => sum + l.minutes, 0);
}

export function getCourseSync(id: string): Course | null {
  return courses.find((c) => c.id === id) ?? null;
}

export function buildLesson(lessonId: string): Lesson | null {
  const ctx = findLessonContext(lessonId);
  const sections = getLessonSections(lessonId);
  if (!ctx || !sections) return null;
  return {
    id: lessonId,
    courseId: ctx.course.id,
    moduleId: ctx.module.id,
    title: ctx.summary.title,
    minutes: ctx.summary.minutes,
    xp: XP_BY_KIND[ctx.summary.kind],
    sections,
    task: labTasks[lessonId],
    quizId: lessonQuizzes[lessonId],
  };
}

// The first request for a resource simulates network latency; repeats are
// served from cache so returning to a screen never flashes a loader.
const seen = new Set<string>();
function respond<T>(key: string, value: T): Promise<T> {
  if (seen.has(key)) return Promise.resolve(value);
  seen.add(key);
  return new Promise((resolve) => setTimeout(() => resolve(value), 220));
}

export const mockCourseService: CourseService = {
  listCourses: () => respond('courses', courses),
  getCourse: (id) => respond(`course:${id}`, getCourseSync(id)),
  getLesson: (id) => respond(`lesson:${id}`, buildLesson(id)),
  getQuiz: (id) => respond(`quiz:${id}`, quizzes.find((q) => q.id === id) ?? null),
};
