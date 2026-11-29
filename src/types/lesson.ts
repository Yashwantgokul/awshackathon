import type { LabTask } from './lab';

export type VisualKind = 'os' | 'desktop' | 'folders' | 'terminal' | 'document' | 'rename';

export type LessonBlock =
  | { type: 'text'; body: string }
  | { type: 'analogy'; title: string; body: string }
  | { type: 'steps'; title: string; items: string[] }
  | { type: 'tip'; body: string }
  | { type: 'command'; command: string; explain: string }
  | { type: 'visual'; visual: VisualKind; caption: string }
  /** A quick multiple choice question. The student answers before moving on. */
  | { type: 'exercise'; prompt: string; options: string[]; answer: number; explanation: string };

export interface LessonSection {
  heading: string;
  /** What the student asks to open this section. */
  ask?: string;
  blocks: LessonBlock[];
}

export interface Lesson {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  minutes: number;
  xp: number;
  sections: LessonSection[];
  task?: LabTask;
  quizId?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  lessonId: string;
  questions: QuizQuestion[];
}
