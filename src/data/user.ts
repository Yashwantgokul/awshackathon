import { avatarPresets } from '@/avatar/render';
import type { ActivityItem, AppSettings, UserProfile } from '@/types/user';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

export const mockProfile: UserProfile = {
  name: 'Ravi Kumar',
  school: 'Government Higher Secondary School',
  grade: 'Class 10',
  joined: 'June 2025',
  avatar: avatarPresets[0],
  bio: 'Learning computers so I can build things one day.',
};

/** Starting progress for the demo student. */
export const mockProgress = {
  xp: 450,
  coins: 120,
  streak: 5,
  completedLessons: ['mfc-1-1', 'mfc-1-2', 'mfc-1-3', 'web-1-1', 'web-1-2', 'kb-1-1'],
  unlockedAchievements: ['first-step', 'five-day-streak'],
  /** Minutes learned over the last seven days; the last entry is today (not started yet). */
  weeklyMinutes: [0, 18, 9, 26, 14, 22, 0],
  quizScores: { 'mfc-1-3': 67 } as Record<string, number>,
};

export const mockActivity: ActivityItem[] = [
  {
    id: 'a1',
    kind: 'quiz',
    title: 'Getting familiar with files',
    detail: 'Quiz · 2 of 3 correct',
    at: now - 3 * 60 * 60 * 1000,
  },
  {
    id: 'a2',
    kind: 'achievement',
    title: 'Five-Day Streak',
    detail: 'Achievement unlocked',
    at: now - 5 * 60 * 60 * 1000,
  },
  {
    id: 'a3',
    kind: 'lesson',
    title: 'Understanding the desktop',
    detail: 'Lesson completed · +30 XP',
    at: now - DAY,
  },
  {
    id: 'a4',
    kind: 'lesson',
    title: 'Spotting scams',
    detail: 'Lesson completed · +30 XP',
    at: now - 2 * DAY,
  },
];

export const defaultSettings: AppSettings = {
  reminders: true,
  achievementAlerts: true,
  weeklySummary: false,
  largeText: false,
  reduceMotion: false,
  simulateLabFailure: false,
};
