import type { AvatarConfig } from '@/avatar/render';
import type { AchievementArt } from '@/components/game/art';
import type { Tone } from '@/theme/tokens';

/** The app is English only. */
export type LanguageCode = 'en';

export interface UserProfile {
  name: string;
  school: string;
  grade: string;
  joined: string;
  avatar: AvatarConfig;
  bio: string;
  /** Why they are learning, picked in onboarding. */
  goal?: string;
  /** Terminal experience, picked in onboarding. */
  experience?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  art: AchievementArt;
  tone: Tone;
}

export type ActivityKind = 'lesson' | 'achievement' | 'lab' | 'quiz' | 'rca';

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  title: string;
  detail: string;
  at: number;
}

export interface Level {
  name: string;
  index: number;
  min: number;
  next: number | null;
}

export interface AppSettings {
  reminders: boolean;
  achievementAlerts: boolean;
  weeklySummary: boolean;
  largeText: boolean;
  reduceMotion: boolean;
  /** Developer switch: make the next lab launch fail so the error UI can be reviewed. */
  simulateLabFailure: boolean;
}

/** Outcome handed to the completion screen after a lesson is finished. */
export interface LessonReward {
  lessonId: string;
  xp: number;
  score: number | null;
  newAchievements: string[];
  levelUp: string | null;
  coins: number;
  /** New streak length when this was the first lesson of the day. */
  streakUp: number | null;
  /** Module whose chapter badge was just earned. */
  moduleBadge: string | null;
  /** Course whose golden badge was just earned. */
  courseBadge: string | null;
  /** New rank name when this lesson crossed a rank threshold. */
  rankUp: string | null;
  /** Double XP was spent on this lesson. */
  boosted: boolean;
}
