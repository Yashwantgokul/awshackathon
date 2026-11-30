/**
 * Completion certificates for labs and courses, drawn as an SVG on the device. Nothing is sent
 * anywhere, so they work without signing in.
 *
 * A certificate is a record of learning in this app, and says so on its face.
 */
import { courses } from '@/data/courses';
import { findLessonContext, flatLessons, getCourseSync } from '@/services/mock/courseService';
import type { LessonSummary } from '@/types/course';

export type CertificateKind = 'lesson' | 'course';

export interface Certificate {
  kind: CertificateKind;
  id: string;
  /** The lesson or course the student finished. */
  title: string;
  /** The line under it: the course it belongs to, or how many lessons it has. */
  detail: string;
  /** The course this belongs to, so the certificate can show that course's icon. */
  courseId: string;
}

/** A4 landscape. */
export const CERTIFICATE_SIZE = { width: 1123, height: 794 };

/** The pass mark used on the quiz results screen. */
const QUIZ_PASS = 60;

type Progress = { completed: readonly string[]; quizScores: Record<string, number> };

/** Finished, and for a quiz, passed: "Finish anyway" on a failed quiz earns no certificate. */
const earned = (lesson: LessonSummary, { completed, quizScores }: Progress) =>
  completed.includes(lesson.id) && (lesson.kind !== 'quiz' || (quizScores[lesson.id] ?? 0) >= QUIZ_PASS);

/** The certificate for one lesson or course, or null if it has not been earned. */
export function certificateFor(kind: CertificateKind, id: string, progress: Progress): Certificate | null {
  if (kind === 'lesson') {
    const found = findLessonContext(id);
    // Only labs earn a lesson certificate. Reading lessons and quizzes lead to module badges and the course certificate.
    if (!found || found.summary.kind !== 'lab' || !earned(found.summary, progress)) return null;
    return { kind, id, title: found.summary.title, detail: `in the course ${found.course.title}`, courseId: found.course.id };
  }
  const course = getCourseSync(id);
  const lessons = course ? flatLessons(course) : [];
  if (!course || !lessons.length || !lessons.every((l) => earned(l, progress))) return null;
  return { kind, id, title: course.title, detail: `all ${lessons.length} lessons`, courseId: course.id };
}

/** Every certificate the student has earned, finished courses first. */
export function earnedCertificates(progress: Progress): Certificate[] {
  const all = [
    ...courses.map((c) => certificateFor('course', c.id, progress)),
    ...courses.flatMap((c) => flatLessons(c).filter((l) => l.kind === 'lab').map((l) => certificateFor('lesson', l.id, progress))),
  ];
  return all.filter((c): c is Certificate => c !== null);
}

export const certificateFileName = (certificate: Certificate) => `uptime-${certificate.kind}-certificate-${certificate.id}`;
