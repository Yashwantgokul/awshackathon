import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { achievements as allAchievements } from '@/data/achievements';
import { dailyQuests, QUEST_CHEST, shopItems, type ShopItemId } from '@/data/quests';
import { RCA_START_RATING } from '@/data/rca-tiers';
import { defaultSettings, mockActivity, mockProfile, mockProgress } from '@/data/user';
import { labSessionService, progressService } from '@/services';
import { findLessonContext, flatLessons } from '@/services/mock/courseService';
import { dsaStore } from '@/services/mock/dsaProgressStore';
import type { DesignProgress, LiveCheckResult } from '@/types/design';
import type { DsaReward } from '@/types/dsa';
import { streakEventFor } from '@/utils/dsa-rules';
import type { HuntClear, HuntProgress } from '@/types/hunt';
import type { FileSystem, LabSession } from '@/types/lab';
import type { RcaProgress, RcaResult } from '@/types/rca';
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
export interface AppState {
  /** Local calendar day (YYYY-MM-DD) the daily counters belong to. */
  day: string;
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
  /** Minutes learned per local day (YYYY-MM-DD), for the heatmap. Kept for about four months. */
  history: Record<string, number>;
  activity: ActivityItem[];
  settings: AppSettings;
  labOpened: boolean;
  /** True once the student has picked or built an avatar. */
  avatarSet: boolean;
  /** Today's counters, used by daily quests. */
  today: { lessons: number; xp: number; practice: number };
  claimedQuests: string[];
  inventory: Record<ShopItemId, number>;
  /** Competitive RCA rating and finished ranked rounds. */
  rca: RcaProgress;
  /** Kurinji Key Hunt progress. */
  hunt: HuntProgress;
  /** System Design Lab: graded checks, newest first, and scenarios passed. */
  design: DesignProgress;
  /** Sites this student has published at least once. */
  publishedSites: string[];
  /** Badges earned in DSA Quest. */
  dsaBadges: string[];
  lab: LabSession;
  lastReward: LessonReward | null;
}

/** Fields that are saved to the cloud. The live lab session and last reward stay on the device. */
const SNAPSHOT_KEYS = [
  'day',
  'onboarded',
  'language',
  'profile',
  'xp',
  'coins',
  'streak',
  'completed',
  'unlocked',
  'quizScores',
  'weeklyMinutes',
  'history',
  'activity',
  'settings',
  'labOpened',
  'avatarSet',
  'today',
  'claimedQuests',
  'inventory',
  'rca',
  'hunt',
  'design',
  'publishedSites',
  'dsaBadges',
] as const satisfies readonly (keyof AppState)[];

export type StateSnapshot = Pick<AppState, (typeof SNAPSHOT_KEYS)[number]>;

export function toSnapshot(state: AppState): StateSnapshot {
  const out: Record<string, unknown> = {};
  for (const key of SNAPSHOT_KEYS) out[key] = state[key];
  return out as unknown as StateSnapshot;
}

/** Older saves can repeat an activity id, which a list cannot draw. Repeats are given a new one. */
function uniqueActivity(items: ActivityItem[]): ActivityItem[] {
  const seen = new Set<string>();
  return items.map((item, i) => {
    const id = seen.has(item.id) ? `${item.id}-${i}` : item.id;
    seen.add(id);
    return id === item.id ? item : { ...item, id };
  });
}

/** Copies only known keys whose type matches the defaults, so a bad or old save can't break the app. */
function mergeSnapshot(base: AppState, raw: Record<string, unknown>): AppState {
  const next: Record<string, unknown> = { ...base };
  for (const key of SNAPSHOT_KEYS) {
    const value = raw[key];
    const fallback = base[key];
    if (value === undefined || value === null) continue;
    const sameKind =
      Array.isArray(fallback) === Array.isArray(value) && typeof fallback === typeof value;
    if (sameKind) next[key] = value;
  }
  next.activity = uniqueActivity(next.activity as ActivityItem[]);
  // Fills in any part an older or newer save leaves out.
  next.design = { ...base.design, ...(next.design as AppState['design']) };
  return next as unknown as AppState;
}

const idleLab = (): LabSession => ({
  status: 'idle',
  startedAt: null,
  lessonId: null,
  fs: labSessionService.createWorkspace(),
  cwd: '/home/student',
});

const STORAGE_KEY = 'educloud:progress:v1';

const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Adds minutes to today's entry and drops entries older than about four months. */
function bumpHistory(history: Record<string, number>, minutes: number): Record<string, number> {
  const today = dayKey();
  const next = { ...history, [today]: (history[today] ?? 0) + minutes };
  const cutoff = dayKey(new Date(Date.now() - 125 * 86400000));
  for (const key of Object.keys(next)) if (key < cutoff) delete next[key];
  return next;
}

/** Spreads the last seven days of demo minutes onto real dates, so a fresh install has a few filled squares. */
function seedHistory(weekly: number[]): Record<string, number> {
  const out: Record<string, number> = {};
  weekly.forEach((m, i) => {
    if (m > 0) out[dayKey(new Date(Date.now() - (weekly.length - 1 - i) * 86400000))] = m;
  });
  // Older demo weeks, a fixed pattern (not random) so the heatmap looks lived-in on first launch.
  for (let back = weekly.length; back < 9 * 7; back += 1) {
    const mix = (back * 37 + 11) % 10;
    if (mix < 4) continue;
    out[dayKey(new Date(Date.now() - back * 86400000))] = 6 + ((back * 13) % 34);
  }
  return out;
}

const daysBetween = (from: string, to: string) =>
  Math.round((new Date(`${to}T00:00:00`).getTime() - new Date(`${from}T00:00:00`).getTime()) / 86400000);

/**
 * Moves saved progress to today: resets daily quests, shifts the weekly chart,
 * and spends a streak freeze (or breaks the streak) if a day was missed.
 */
function rollDay(s: AppState): AppState {
  const today = dayKey();
  const gap = daysBetween(s.day, today);
  if (gap <= 0) return s;
  const weekly = [...s.weeklyMinutes.slice(Math.min(gap, 7)), ...Array(Math.min(gap, 7)).fill(0)];
  const learnedLastDay = s.weeklyMinutes[s.weeklyMinutes.length - 1] > 0;
  // Missed days: every day between the last active day and today, minus the last day itself if it had study.
  const missed = gap - 1 + (learnedLastDay ? 0 : 1);
  let { streak } = s;
  const inventory = { ...s.inventory };
  if (missed > 0 && streak > 0) {
    if (missed <= inventory.freeze) inventory.freeze -= missed;
    else streak = 0;
  }
  return { ...s, day: today, weeklyMinutes: weekly, streak, inventory, today: { lessons: 0, xp: 0, practice: 0 }, claimedQuests: [] };
}

const initialState: AppState = {
  day: dayKey(),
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
  history: seedHistory(mockProgress.weeklyMinutes),
  activity: mockActivity,
  settings: defaultSettings,
  labOpened: false,
  avatarSet: false,
  today: { lessons: 0, xp: 0, practice: 0 },
  claimedQuests: [],
  inventory: { freeze: 1, boost: 0, frame: 0 },
  rca: { rating: RCA_START_RATING, played: {} },
  hunt: { studentKey: Math.random().toString(36).slice(2, 12), cleared: {} },
  design: { passed: {}, checks: {}, runs: {} },
  publishedSites: [],
  dsaBadges: [],
  lab: idleLab(),
  lastReward: null,
};

const SITE_DEPLOY_XP = 100;

let activitySeq = 0;
/** Ids must stay unique across launches: activity is saved, so a bare counter would repeat after a restart. */
const activity = (kind: ActivityItem['kind'], title: string, detail: string): ActivityItem => ({
  id: `act-${Date.now().toString(36)}-${(activitySeq += 1)}-${Math.random().toString(36).slice(2, 6)}`,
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
    sitePublished: state.publishedSites.length > 0,
    dsaBadges: state.dsaBadges,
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
  /** Replaces local progress with a saved cloud snapshot and returns what the app now holds. */
  hydrate: (snapshot: Record<string, unknown>) => StateSnapshot;
  /** Wipes all local progress, used on sign-out so the next account starts clean. */
  clearLocal: () => void;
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
  /** Collects a finished quest's coins (or the chest, with id 'chest'). */
  claimQuest: (id: string) => void;
  /** Spends coins on a shop item. Returns false if it can't be bought. */
  buy: (id: ShopItemId) => boolean;
  /** Saves a ranked RCA round once. Practice replays change nothing. */
  recordRcaResult: (result: RcaResult) => void;
  /** Saves a cleared Key Hunt room once. Replays change nothing. */
  completeHuntLevel: (clear: HuntClear) => void;
  /** Saves a graded System Design check. Rewards are paid on a scenario's first pass only. */
  recordDesignCheck: (result: LiveCheckResult, reward: { title: string; xp: number; coins: number }) => void;
  /** Rewards the first publish of a site. Later deploys change nothing. */
  recordSiteDeploy: (siteId: string) => void;
  /** Applies a DSA Quest reward decided by the path service. */
  applyDsaReward: (reward: DsaReward) => void;
}

const StoreContext = createContext<{ state: AppState; actions: Actions; hydrated: boolean } | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  // Mirror of the latest state so actions can return computed results.
  const ref = useRef(state);
  const hydratedDsa = useRef(false);

  const commit = useCallback((next: AppState) => {
    ref.current = next;
    setState(next);
  }, []);
  const patch = useCallback(
    (fn: (s: AppState) => AppState) => commit(fn(ref.current)),
    [commit],
  );

  // DSA progress is saved on the device, so its XP and streak come back on launch.
  useEffect(() => {
    let active = true;
    void dsaStore.hydrate().then((saved) => {
      if (!active || hydratedDsa.current) return;
      hydratedDsa.current = true;
      patch((s) => {
        const lapsed = !!saved.lastActiveDay && streakEventFor(saved, Date.now()).event === 'reset';
        const streak = saved.lastActiveDay ? (lapsed ? 0 : saved.streak) : s.streak;
        return withAchievements({
          ...s,
          xp: s.xp + saved.xpEarned,
          streak,
          dsaBadges: saved.badges,
          inventory: { ...s.inventory, freeze: saved.wallet.streakFreezes },
        }).state;
      });
    });
    const stop = dsaStore.subscribe(() => {
      const freeze = dsaStore.get().wallet.streakFreezes;
      patch((s) => (s.inventory.freeze === freeze ? s : { ...s, inventory: { ...s.inventory, freeze } }));
    });
    return () => {
      active = false;
      stop();
    };
  }, [patch]);

  const actions = useMemo<Actions>(
    () => ({
      hydrate: (snapshot) => {
        const next = rollDay({ ...mergeSnapshot(ref.current, snapshot), lab: idleLab(), lastReward: null });
        commit(next);
        return toSnapshot(next);
      },
      clearLocal: () => commit({ ...initialState, lab: idleLab() }),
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
        const boosted = !repeat && s.inventory.boost > 0;
        const earnedXp = repeat ? 10 : boosted ? xp * 2 : xp;
        const ctx = findLessonContext(lessonId);
        const before = progressService.levelFor(s.xp);
        const after = progressService.levelFor(s.xp + earnedXp);
        const weekly = [...s.weeklyMinutes];
        const firstToday = weekly[weekly.length - 1] === 0;
        const mins = ctx?.summary.minutes ?? 5;
        weekly[weekly.length - 1] += mins;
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
          history: bumpHistory(s.history, mins),
          today: {
            lessons: s.today.lessons + (repeat ? 0 : 1),
            xp: s.today.xp + earnedXp,
            practice: s.today.practice + (!repeat && (score !== undefined || ctx?.summary.kind === 'lab') ? 1 : 0),
          },
          inventory: boosted ? { ...s.inventory, boost: s.inventory.boost - 1 } : s.inventory,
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
          boosted,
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
      endLab: () => {
        void labSessionService.endSession();
        patch((s) => ({ ...s, lab: idleLab() }));
      },
      setLabFs: (fs) => patch((s) => ({ ...s, lab: { ...s.lab, fs } })),
      setLabCwd: (cwd) => patch((s) => ({ ...s, lab: { ...s.lab, cwd } })),
      resetDemo: () => {
        void labSessionService.endSession();
        void dsaStore.reset();
        commit({ ...initialState, onboarded: true, lab: idleLab() });
      },
      applyDsaReward: (reward) => {
        const s = ref.current;
        const weekly = [...s.weeklyMinutes];
        const firstToday = weekly[weekly.length - 1] === 0;
        const mins = 5;
        weekly[weekly.length - 1] += mins;
        const streak = reward.streakEvent === 'reset' ? 1 : reward.streakEvent === 'extend' && firstToday ? s.streak + 1 : s.streak;
        const log = reward.xp > 0 ? [activity('lesson', `DSA Quest: ${reward.title}`, `+${reward.xp} XP`), ...s.activity] : s.activity;
        const { state: next } = withAchievements({
          ...s,
          xp: s.xp + reward.xp,
          streak,
          weeklyMinutes: weekly,
          history: bumpHistory(s.history, mins),
          dsaBadges: [...new Set([...s.dsaBadges, ...reward.badges])],
          today: { ...s.today, xp: s.today.xp + reward.xp, lessons: s.today.lessons + (reward.firstClear ? 1 : 0), practice: s.today.practice + 1 },
          activity: log,
        });
        commit(next);
        dsaStore.update((p) => (p.streak === streak ? p : { ...p, streak }));
      },
      recordDesignCheck: (result, reward) =>
        patch((s) => {
          const all = s.design.checks ?? {};
          const existing = all[result.scenarioId] ?? [];
          if (existing.some((c) => c.at === result.at)) return s;
          const checks = { ...all, [result.scenarioId]: [result, ...existing].slice(0, 10) };
          const passed = s.design.passed ?? {};
          if (!result.passed || passed[result.scenarioId]) return { ...s, design: { ...s.design, passed, checks } };
          const weekly = [...s.weeklyMinutes];
          const firstToday = weekly[weekly.length - 1] === 0;
          const mins = 5;
          weekly[weekly.length - 1] += mins;
          const next: AppState = {
            ...s,
            design: { ...s.design, checks, passed: { ...passed, [result.scenarioId]: true } },
            xp: s.xp + reward.xp,
            coins: s.coins + reward.coins,
            streak: firstToday ? s.streak + 1 : s.streak,
            weeklyMinutes: weekly,
            history: bumpHistory(s.history, mins),
            today: { ...s.today, xp: s.today.xp + reward.xp, practice: s.today.practice + 1 },
            activity: [activity('lab', `System Design: ${reward.title}`, `Check passed · +${reward.xp} XP`), ...s.activity],
          };
          return withAchievements(next).state;
        }),
      recordSiteDeploy: (siteId) =>
        patch((s) => {
          if (s.publishedSites.includes(siteId)) return s;
          const next: AppState = {
            ...s,
            publishedSites: [...s.publishedSites, siteId],
            xp: s.xp + SITE_DEPLOY_XP,
            today: { ...s.today, xp: s.today.xp + SITE_DEPLOY_XP, practice: s.today.practice + 1 },
            activity: [activity('lab', 'Website published', `${siteId} · +${SITE_DEPLOY_XP} XP`), ...s.activity],
          };
          return withAchievements(next).state;
        }),
      completeHuntLevel: (c) =>
        patch((s) => {
          if (s.hunt.cleared[c.levelId]) return s;
          const weekly = [...s.weeklyMinutes];
          const firstToday = weekly[weekly.length - 1] === 0;
          const mins = c.minutes;
          weekly[weekly.length - 1] += mins;
          const next: AppState = {
            ...s,
            hunt: { ...s.hunt, cleared: { ...s.hunt.cleared, [c.levelId]: { xp: c.xp, hintsUsed: c.hintsUsed } } },
            xp: s.xp + c.xp,
            coins: s.coins + c.coins,
            streak: firstToday ? s.streak + 1 : s.streak,
            weeklyMinutes: weekly,
            history: bumpHistory(s.history, mins),
            today: { ...s.today, xp: s.today.xp + c.xp, practice: s.today.practice + 1 },
            activity: [activity('lab', `Key Hunt: ${c.room}`, `Room cleared · +${c.xp} XP`), ...s.activity],
          };
          return withAchievements(next).state;
        }),
      recordRcaResult: (r) =>
        patch((s) => {
          if (!r.ranked || s.rca.played[r.caseId]) return s;
          const rca: RcaProgress = {
            rating: r.ratingAfter,
            played: {
              ...s.rca.played,
              [r.caseId]: { score: r.breakdown.total, placement: r.placement, ratingDelta: r.ratingDelta },
            },
          };
          if (r.forfeited) return { ...s, rca };
          const weekly = [...s.weeklyMinutes];
          const firstToday = weekly[weekly.length - 1] === 0;
          const mins = r.minutes;
          weekly[weekly.length - 1] += mins;
          const next: AppState = {
            ...s,
            rca,
            xp: s.xp + r.xp,
            coins: s.coins + r.coins,
            streak: firstToday ? s.streak + 1 : s.streak,
            weeklyMinutes: weekly,
            history: bumpHistory(s.history, mins),
            today: {
              ...s.today,
              xp: s.today.xp + r.xp,
              practice: s.today.practice + (r.passed ? 1 : 0),
            },
            activity: [
              activity('rca', r.caseTitle, `RCA round · #${r.placement} · ${r.breakdown.total} pts · +${r.xp} XP`),
              ...s.activity,
            ],
          };
          return withAchievements(next).state;
        }),
      claimQuest: (id) =>
        patch((s) => {
          if (s.claimedQuests.includes(id)) return s;
          const allDone = dailyQuests.every((q) => s.claimedQuests.includes(q.id));
          const quest = dailyQuests.find((q) => q.id === id);
          const reward = id === 'chest' ? (allDone ? QUEST_CHEST : 0) : quest && s.today[quest.metric] >= quest.goal ? quest.reward : 0;
          if (!reward) return s;
          const next = { ...s, coins: s.coins + reward, claimedQuests: [...s.claimedQuests, id] };
          return withAchievements(next).state;
        }),
      buy: (id) => {
        const s = ref.current;
        const item = shopItems.find((i) => i.id === id);
        if (!item || s.coins < item.price || s.inventory[id] >= item.max) return false;
        commit({ ...s, coins: s.coins - item.price, inventory: { ...s.inventory, [id]: s.inventory[id] + 1 } });
        if (id === 'freeze') dsaStore.update((p) => ({ ...p, wallet: { ...p.wallet, streakFreezes: p.wallet.streakFreezes + 1 } }));
        return true;
      },
    }),
    [commit, patch],
  );

  // Restore saved progress once, then roll it forward to today.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<AppState>;
        const activity = Array.isArray(saved.activity) ? uniqueActivity(saved.activity) : initialState.activity;
        const design = { ...initialState.design, ...saved.design };
        commit(rollDay({ ...initialState, ...saved, activity, design, lab: idleLab(), lastReward: null }));
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, [commit]);

  // Save after changes, skipping the live lab session and the one-off reward screen.
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      const { lab: _lab, lastReward: _reward, ...rest } = state;
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(rest)).catch(() => {});
    }, 400);
    return () => clearTimeout(timer);
  }, [state, hydrated]);

  const value = useMemo(() => ({ state, actions, hydrated }), [state, actions, hydrated]);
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
