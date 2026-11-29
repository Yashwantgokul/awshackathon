import { avatarPresets } from '@/avatar/render';
import type { ActivityItem, AppSettings, UserProfile } from '@/types/user';

export const mockProfile: UserProfile = {
  name: '',
  school: '',
  grade: '',
  joined: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
  avatar: avatarPresets[0],
  bio: '',
};

/** A new account starts at zero. Everything below grows from what the student really does. */
export const mockProgress = {
  xp: 0,
  coins: 0,
  streak: 0,
  completedLessons: [] as string[],
  unlockedAchievements: [] as string[],
  /** Minutes learned over the last seven days; the last entry is today. */
  weeklyMinutes: [0, 0, 0, 0, 0, 0, 0],
  quizScores: {} as Record<string, number>,
};

export const mockActivity: ActivityItem[] = [];

export const defaultSettings: AppSettings = {
  reminders: true,
  achievementAlerts: true,
  weeklySummary: false,
  largeText: false,
  reduceMotion: false,
  simulateLabFailure: false,
};
