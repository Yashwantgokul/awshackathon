/**
 * Completion certificates for lessons and courses, drawn as an SVG on the device. Nothing is sent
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
}

/** A4 landscape. */
export const CERTIFICATE_SIZE = { width: 1123, height: 794 };

/** The pass mark used on the quiz results screen. */
const QUIZ_PASS = 60;
const FONT = 'Segoe UI, Helvetica, Arial, sans-serif';

type Progress = { completed: readonly string[]; quizScores: Record<string, number> };

/** Finished, and for a quiz, passed: "Finish anyway" on a failed quiz earns no certificate. */
const earned = (lesson: LessonSummary, { completed, quizScores }: Progress) =>
  completed.includes(lesson.id) && (lesson.kind !== 'quiz' || (quizScores[lesson.id] ?? 0) >= QUIZ_PASS);

/** The certificate for one lesson or course, or null if it has not been earned. */
export function certificateFor(kind: CertificateKind, id: string, progress: Progress): Certificate | null {
  if (kind === 'lesson') {
    const found = findLessonContext(id);
    if (!found || !earned(found.summary, progress)) return null;
    return { kind, id, title: found.summary.title, detail: `in the course ${found.course.title}` };
  }
  const course = getCourseSync(id);
  const lessons = course ? flatLessons(course) : [];
  if (!course || !lessons.length || !lessons.every((l) => earned(l, progress))) return null;
  return { kind, id, title: course.title, detail: `all ${lessons.length} lessons` };
}

/** Every certificate the student has earned, finished courses first. */
export function earnedCertificates(progress: Progress): Certificate[] {
  const all = [
    ...courses.map((c) => certificateFor('course', c.id, progress)),
    ...courses.flatMap((c) => flatLessons(c).map((l) => certificateFor('lesson', l.id, progress))),
  ];
  return all.filter((c): c is Certificate => c !== null);
}

export const certificateFileName = (certificate: Certificate) => `uptime-${certificate.kind}-certificate-${certificate.id}`;

const clean = (text: string, max: number) => {
  const characters = Array.from(text.replace(/[\u0000-\u001F\u007F\uD800-\uDFFF￾￿]/gu, '').trim());
  return characters.length > max ? `${characters.slice(0, max - 1).join('')}…` : characters.join('');
};
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const line = (y: number, size: number, fill: string, text: string, extra = '') =>
  `<text x="561" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="${size}" fill="${fill}"${extra}>${escape(text)}</text>`;

export function renderCertificate(certificate: Certificate, studentName: string, issued: Date): string {
  const { width, height } = CERTIFICATE_SIZE;
  const name = clean(studentName, 34) || 'Uptime student';
  const date = issued.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF"/>` +
    `<rect x="24" y="24" width="1075" height="746" rx="28" fill="none" stroke="#7F7BDE" stroke-width="10"/>` +
    `<rect x="46" y="46" width="1031" height="702" rx="18" fill="none" stroke="#F29A5C" stroke-width="2"/>` +
    line(128, 40, '#F29A5C', 'uptime', ' font-weight="bold"') +
    line(196, 22, '#6C67CF', certificate.kind === 'course' ? 'CERTIFICATE OF COURSE COMPLETION' : 'CERTIFICATE OF COMPLETION', ' font-weight="bold" letter-spacing="4"') +
    line(266, 22, '#5F5E66', 'This certifies that') +
    line(342, 56, '#1E1E22', name, ' font-weight="bold"') +
    `<rect x="331" y="368" width="460" height="2" fill="#DCDAD6"/>` +
    line(420, 22, '#5F5E66', certificate.kind === 'course' ? 'has completed the course' : 'has completed the lesson') +
    line(486, 38, '#1E1E22', clean(certificate.title, 48), ' font-weight="bold"') +
    line(530, 22, '#5F5E66', clean(certificate.detail, 70)) +
    `<circle cx="561" cy="606" r="34" fill="#F29A5C"/>` +
    `<path d="M546 606l11 11 20-22" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
    line(682, 20, '#1E1E22', `Issued on ${date}`) +
    line(722, 15, '#9C9CA4', 'A record of learning in the Uptime app. Not an accredited qualification.') +
    `</svg>`
  );
}
