import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

import { achievements as allAchievements } from '@/data/achievements';
import { defaultSettings, mockActivity, mockProfile, mockProgress } from '@/data/user';
import { labSessionService, progressService } from '@/services';
import { findLessonContext, flatLessons } from '@/services/mock/courseService';
import type { FileSystem, LabSession } from '@/types/lab';
import type {
  ActivityItem,
  AppSettings,
  LanguageCode,
  LessonReward,
  UserProfile,
} from '@/types/user';

/**
 * Client-side app state. Lives for the app session only: there is no backend
 * yet, and a real build would hydrate this from the progress API.
 */
interface AppState {
  onboarded: boolean;
  language: LanguageCode;
  profile: UserProfile;
  xp: number;
  coins: number;
  streak: number;
  completed: string[];
  unlocked: string[];
  quizScores: Record<string, number>;
  /** Minutes learned over the last seven days; the last entry is today. */
  weeklyMinutes: number[];
  activity: ActivityItem[];
  settings: AppSettings;
  labOpened: boolean;
  /** True once the student has picked or built an avatar. */
  avatarSet: boolean;
  lab: LabSession;
  lastReward: LessonReward | null;
}

const idleLab = (): LabSession => ({
  status: 'idle',
  startedAt: null,
  lessonId: null,
  fs: labSessionService.createWorkspace(),
  cwd: '/home/student',
});

const initialState: AppState = {
  onboarded: false,
  language: 'en',
  profile: mockProfile,
  xp: mockProgress.xp,
  coins: mockProgress.coins,
  streak: mockProgress.streak,
  completed: mockProgress.completedLessons,
  unlocked: mockProgress.unlockedAchievements,
  quizScores: mockProgress.quizScores,
  weeklyMinutes: mockProgress.weeklyMinutes,
  activity: mockActivity,
  settings: defaultSettings,
  labOpened: false,
  avatarSet: false,
  lab: idleLab(),
  lastReward: null,
};

let activityId = 100;
const activity = (kind: ActivityItem['kind'], title: string, detail: string): ActivityItem => ({
  id: `act-${(activityId += 1)}`,
  kind,
  title,
  detail,
  at: Date.now(),
});

/** Returns state with any newly earned badges unlocked and logged. */
function withAchievements(state: AppState): { state: AppState; fresh: string[] } {
  const earned = progressService.earnedAchievements({
    completed: new Set(state.completed),
    streak: state.streak,
    labOpened: state.labOpened,
    perfectQuiz: Object.values(state.quizScores).some((s) => s === 100),
    xp: state.xp,
    coins: state.coins,
    avatarSet: state.avatarSet,
  });
  const fresh = earned.filter((id) => !state.unlocked.includes(id));
  if (!fresh.length) return { state, fresh };
  const logs = fresh.map((id) => {
    const badge = allAchievements.find((a) => a.id === id);
    return activity('achievement', badge?.title ?? id, 'Achievement unlocked');
  });
  return {
    state: { ...state, unlocked: [...state.unlocked, ...fresh], activity: [...logs, ...state.activity] },
    fresh,
  };
}

interface Actions {
  completeOnboarding: () => void;
  setLanguage: (code: LanguageCode) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  completeLesson: (lessonId: string, xp: number, score?: number) => LessonReward;
  startLab: (lessonId: string | null) => void;
  endLab: () => void;
  setLabFs: (fs: FileSystem) => void;
  setLabCwd: (cwd: string) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<{ state: AppState; actions: Actions } | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  // Mirror of the latest state so actions can return computed results.
  const ref = useRef(state);

  const commit = useCallback((next: AppState) => {
    ref.current = next;
    setState(next);
  }, []);
  const patch = useCallback(
    (fn: (s: AppState) => AppState) => commit(fn(ref.current)),
    [commit],
  );

  const actions = useMemo<Actions>(
    () => ({
      completeOnboarding: () => patch((s) => ({ ...s, onboarded: true })),
      setLanguage: (language) => patch((s) => ({ ...s, language })),
      updateProfile: (p) =>
        patch((s) => {
          const next = { ...s, profile: { ...s.profile, ...p }, avatarSet: s.avatarSet || !!p.avatar };
          return withAchievements(next).state;
        }),
      updateSettings: (p) => patch((s) => ({ ...s, settings: { ...s.settings, ...p } })),
      completeLesson: (lessonId, xp, score) => {
        const s = ref.current;
        const repeat = s.completed.includes(lessonId);
        const earnedXp = repeat ? 10 : xp;
        const ctx = findLessonContext(lessonId);
        const before = progressService.levelFor(s.xp);
        const after = progressService.levelFor(s.xp + earnedXp);
        const weekly = [...s.weeklyMinutes];
        const firstToday = weekly[weekly.length - 1] === 0;
        weekly[weekly.length - 1] += ctx?.summary.minutes ?? 5;
        const coins = repeat ? 2 : xp >= 50 ? 15 : xp >= 40 ? 10 : 5;
        const streak = firstToday ? s.streak + 1 : s.streak;
        const completedNext = repeat ? s.completed : [...s.completed, lessonId];
        const courseDone =
          !repeat && ctx && flatLessons(ctx.course).every((l) => completedNext.includes(l.id)) ? ctx.course.id : null;
        const rankBefore = progressService.rankFor(s.xp);
        const rankAfter = progressService.rankFor(s.xp + earnedXp);
        const moduleDone =
          !repeat && ctx?.module.lessons.every((l) => completedNext.includes(l.id)) ? ctx.module.id : null;
        const detail =
          score !== undefined
            ? `Quiz · ${score}% · +${earnedXp} XP`
            : `Lesson completed · +${earnedXp} XP`;
        const base: AppState = {
          ...s,
          xp: s.xp + earnedXp,
          coins: s.coins + coins,
          streak,
          completed: completedNext,
          quizScores:
            score !== undefined
              ? { ...s.quizScores, [lessonId]: Math.max(score, s.quizScores[lessonId] ?? 0) }
              : s.quizScores,
          weeklyMinutes: weekly,
          activity: [
            activity(score !== undefined ? 'quiz' : 'lesson', ctx?.summary.title ?? 'Lesson', detail),
            ...s.activity,
          ],
        };
        const { state: next, fresh } = withAchievements(base);
        const reward: LessonReward = {
          lessonId,
          xp: earnedXp,
          score: score ?? null,
          newAchievements: fresh,
          levelUp: after.index > before.index ? after.name : null,
          coins,
          streakUp: firstToday ? streak : null,
          moduleBadge: moduleDone,
          courseBadge: courseDone,
          rankUp: rankAfter.name !== rankBefore.name ? rankAfter.name : null,
        };
        commit({ ...next, lastReward: reward });
        return reward;
      },
      startLab: (lessonId) =>
        patch((s) => {
          const opening = s.lab.status === 'idle';
          const lab: LabSession = {
            ...s.lab,
            status: 'ready',
            lessonId: lessonId ?? s.lab.lessonId,
            startedAt: opening ? Date.now() : s.lab.startedAt,
          };
          const logged = opening
            ? [activity('lab', 'Virtual computer', 'Workspace session started'), ...s.activity]
            : s.activity;
          return withAchievements({ ...s, lab, labOpened: true, activity: logged }).state;
        }),
      endLab: () => patch((s) => ({ ...s, lab: idleLab() })),
      setLabFs: (fs) => patch((s) => ({ ...s, lab: { ...s.lab, fs } })),
      setLabCwd: (cwd) => patch((s) => ({ ...s, lab: { ...s.lab, cwd } })),
      resetDemo: () => commit({ ...initialState, onboarded: true, lab: idleLab() }),
    }),
    [commit, patch],
  );

  const value = useMemo(() => ({ state, actions }), [state, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}

/** Convenience selectors used across screens. */
export function useProgress() {
  const { state } = useAppStore();
  return useMemo(() => {
    const completed = new Set(state.completed);
    return {
      completed,
      xp: state.xp,
      coins: state.coins,
      streak: state.streak,
      level: progressService.levelFor(state.xp),
      rank: progressService.rankFor(state.xp),
      levelRatio: progressService.levelProgress(state.xp),
    };
  }, [state.completed, state.xp, state.coins, state.streak]);
}
