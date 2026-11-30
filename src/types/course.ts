import type { BadgeArt, CourseArt } from '@/components/game/art';
import type { Tone } from '@/theme/tokens';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type CategoryId = 'linux' | 'servers' | 'design' | 'ops' | 'coding' | 'dsa';

export interface Category {
  id: CategoryId;
  title: string;
  short: string;
}

/** Which vector illustration a course uses. */
export type ArtKind = 'computer' | 'folders' | 'terminal' | 'docs' | 'globe' | 'keyboard' | 'dsa' | 'key' | 'incident' | 'architecture' | 'network' | 'database' | 'os';

export type LessonKind = 'read' | 'lab' | 'quiz';

export interface LessonSummary {
  id: string;
  title: string;
  minutes: number;
  kind: LessonKind;
}

export interface ModuleBadge {
  name: string;
  art: BadgeArt;
}

/** Golden badge for finishing every lesson in a course. */
export interface CourseBadge {
  name: string;
  art: CourseArt;
}

export interface CourseModule {
  id: string;
  title: string;
  /** Earned by finishing every lesson in the module. */
  badge: ModuleBadge;
  lessons: LessonSummary[];
}

export interface Course {
  id: string;
  title: string;
  kicker: string;
  description: string;
  category: CategoryId;
  difficulty: Difficulty;
  tone: Tone;
  art: ArtKind;
  outcomes: string[];
  badge: CourseBadge;
  modules: CourseModule[];
}

export type LessonState = 'completed' | 'current' | 'locked';
