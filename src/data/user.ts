import { avatarPresets } from '@/avatar/render';
import type { ActivityItem, AppSettings, UserProfile } from '@/types/user';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

export const mockProfile: UserProfile = {
  name: '',
  school: '',
  grade: '',
  joined: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
  avatar: avatarPresets[0],
  bio: '',
};

/** Starting progress for the demo student. */
export const mockProgress = {
  xp: 450,
  coins: 120,
  streak: 5,
  completedLessons: ['lx-1-1', 'lx-1-2', 'lx-1-3', 'lx-2-1', 'lx-2-2'],
  unlockedAchievements: ['first-step', 'five-day-streak'],
  /** Minutes learned over the last seven days; the last entry is today (not started yet). */
  weeklyMinutes: [0, 18, 9, 26, 14, 22, 0],
  quizScores: { 'lx-2-2': 67 } as Record<string, number>,
};

export const mockActivity: ActivityItem[] = [
  {
    id: 'a1',
    kind: 'quiz',
    title: 'Listing with ls',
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
    title: 'Reading the prompt',
    detail: 'Lesson completed · +30 XP',
    at: now - DAY,
  },
  {
    id: 'a4',
    kind: 'lesson',
    title: 'What is a shell?',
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
