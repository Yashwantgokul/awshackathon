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
    // Only labs earn a lesson certificate. Reading lessons and quizzes lead to module badges and the course certificate.
    if (!found || found.summary.kind !== 'lab' || !earned(found.summary, progress)) return null;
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
    ...courses.flatMap((c) => flatLessons(c).filter((l) => l.kind === 'lab').map((l) => certificateFor('lesson', l.id, progress))),
  ];
  return all.filter((c): c is Certificate => c !== null);
}

export const certificateFileName = (certificate: Certificate) => `uptime-${certificate.kind}-certificate-${certificate.id}`;

const clean = (text: string, max: number) => {
  const characters = Array.from(text.replace(/[\u0000-\u001F\u007F\uD800-\uDFFF￾￿]/gu, '').trim());
  return characters.length > max ? `${characters.slice(0, max - 1).join('')}…` : characters.join('');
};
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SERIF = 'Georgia, Times New Roman, serif';

/** One line of text. `x` defaults to the middle of the page. */
const text = (y: number, size: number, fill: string, value: string, extra = '', x = 561) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="${size}" fill="${fill}"${extra}>${escape(value)}</text>`;

/** A rosette: a scalloped disc, so the seal looks stamped instead of drawn with a compass. */
const rosette = (cx: number, cy: number, outer: number, inner: number, teeth: number) => {
  const points: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const angle = (Math.PI * i) / teeth - Math.PI / 2;
    const radius = i % 2 === 0 ? outer : inner;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`);
  }
  return points.join(' ');
};

export function renderCertificate(certificate: Certificate, studentName: string, issued: Date): string {
  const { width, height } = CERTIFICATE_SIZE;
  const name = clean(studentName, 34) || 'Uptime student';
  const title = clean(certificate.title, 48);
  const date = issued.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const course = certificate.kind === 'course';
  const eyebrow = course ? 'CERTIFICATE OF COURSE COMPLETION' : 'CERTIFICATE OF COMPLETION';
  const eyebrowHalf = (eyebrow.length * (20 * 0.64 + 5)) / 2;
  const nameSize = name.length > 26 ? 46 : name.length > 18 ? 56 : 66;
  const titleSize = title.length > 36 ? 32 : 40;
  const mark = '#FFFFFF';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs>` +
    `<linearGradient id="rule" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F29A5C"/><stop offset="1" stop-color="#7F7BDE"/></linearGradient>` +
    `<linearGradient id="seal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7B27C"/><stop offset="1" stop-color="#EE8A43"/></linearGradient>` +
    `<clipPath id="page"><rect x="34" y="34" width="1055" height="726" rx="22"/></clipPath>` +
    `</defs>` +
    `<rect x="0" y="0" width="${width}" height="${height}" fill="#FFFCF7"/>` +
    // Soft colour in the corners, clipped to the frame.
    `<g clip-path="url(#page)">` +
    `<circle cx="34" cy="34" r="250" fill="#7F7BDE" fill-opacity="0.10"/>` +
    `<circle cx="34" cy="34" r="170" fill="#7F7BDE" fill-opacity="0.10"/>` +
    `<circle cx="1089" cy="760" r="250" fill="#F29A5C" fill-opacity="0.14"/>` +
    `<circle cx="1089" cy="760" r="170" fill="#F29A5C" fill-opacity="0.14"/>` +
    `</g>` +
    `<rect x="24" y="24" width="1075" height="746" rx="28" fill="none" stroke="#7F7BDE" stroke-width="10"/>` +
    `<rect x="46" y="46" width="1031" height="702" rx="18" fill="none" stroke="#F29A5C" stroke-width="2"/>` +
    // Wordmark with a terminal prompt tile.
    `<rect x="440" y="78" width="52" height="52" rx="14" fill="#F29A5C"/>` +
    `<path d="M454 95l11 8-11 8" fill="none" stroke="${mark}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="470" y="113" width="12" height="5" rx="2.5" fill="${mark}"/>` +
    `<text x="508" y="119" font-family="${FONT}" font-size="48" font-weight="bold" fill="#1E1E22">uptime</text>` +
    // Eyebrow flanked by rules.
    `<rect x="${(561 - eyebrowHalf - 78).toFixed(0)}" y="187" width="58" height="2" rx="1" fill="#C9C6F5"/>` +
    `<rect x="${(561 + eyebrowHalf + 20).toFixed(0)}" y="187" width="58" height="2" rx="1" fill="#C9C6F5"/>` +
    text(196, 20, '#6C67CF', eyebrow, ' font-weight="bold" letter-spacing="5"') +
    text(256, 22, '#5F5E66', 'This certifies that', ` font-style="italic"`) +
    `<text x="561" y="338" text-anchor="middle" font-family="${SERIF}" font-size="${nameSize}" font-weight="bold" font-style="italic" fill="#1E1E22">${escape(name)}</text>` +
    `<rect x="261" y="362" width="600" height="3" rx="1.5" fill="url(#rule)"/>` +
    text(414, 22, '#5F5E66', course ? 'has successfully completed the course' : 'has successfully completed the lesson') +
    `<text x="561" y="${titleSize > 32 ? 474 : 472}" text-anchor="middle" font-family="${FONT}" font-size="${titleSize}" font-weight="bold" fill="#5B57C9">${escape(title)}</text>` +
    text(516, 22, '#5F5E66', clean(certificate.detail, 70)) +
    // Seal.
    `<polygon points="${rosette(561, 636, 62, 55, 20)}" fill="url(#seal)"/>` +
    `<circle cx="561" cy="636" r="44" fill="none" stroke="${mark}" stroke-width="3" stroke-opacity="0.9"/>` +
    `<path d="M543 637l13 13 24-27" fill="none" stroke="${mark}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
    // Date and signature.
    text(652, 24, '#1E1E22', date, ' font-weight="bold"', 232) +
    `<rect x="112" y="664" width="240" height="2" fill="#DCDAD6"/>` +
    text(692, 13, '#9C9CA4', 'DATE ISSUED', ' font-weight="bold" letter-spacing="3"', 232) +
    `<text x="890" y="654" text-anchor="middle" font-family="${SERIF}" font-size="38" font-style="italic" fill="#6C67CF">Byte</text>` +
    `<rect x="770" y="664" width="240" height="2" fill="#DCDAD6"/>` +
    text(692, 13, '#9C9CA4', 'BYTE · YOUR LEARNING COMPANION', ' font-weight="bold" letter-spacing="2"', 890) +
    text(726, 15, '#9C9CA4', 'A record of learning in the Uptime app. Not an accredited qualification.') +
    `</svg>`
  );
}
