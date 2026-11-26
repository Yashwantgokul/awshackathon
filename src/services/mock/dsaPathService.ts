import { allExercises, dsaUnits, findLesson, findProblem, nodeForLesson, nodeForProblem } from '@/data/dsa';
import type { DsaPathService } from '@/services/contracts';
import type { DsaProgress, DsaReward, Exercise, ExerciseAnswer, ExerciseResult, PathNodeDef } from '@/types/dsa';
import {
  buildPath,
  dayKey,
  effectiveCrowns,
  emptyReward,
  FREEZE_GEMS,
  GEMS,
  HINT_COSTS,
  MAX_CROWNS,
  MAX_FREEZES,
  refillEnergy,
  spendEnergy,
  streakEventFor,
  weekKey,
  XP,
} from '@/utils/dsa-rules';

import { dsaStore } from './dsaProgressStore';
import { runCodeCheck } from './judgeService';

const MAX_SUBMISSIONS = 100;

const sameList = <T,>(a: readonly T[], b: readonly T[]) => a.length === b.length && a.every((item, index) => item === b[index]);

async function checkExercise(exercise: Exercise, answer: ExerciseAnswer): Promise<Omit<ExerciseResult, 'explanation'>> {
  if (exercise.type !== answer.type) return { correct: false };
  switch (exercise.type) {
    case 'concept':
      return { correct: true };
    case 'trace':
      return { correct: (answer as { choice: number }).choice === exercise.answer };
    case 'visual_sort':
      return { correct: sameList((answer as { order: number[] }).order, exercise.target) };
    case 'complexity': {
      const { time, space } = answer as { time: number; space: number };
      return { correct: time === exercise.time && space === exercise.space };
    }
    case 'fill_blank': {
      const text = (answer as { text: string }).text.trim();
      if (!text) return { correct: false, invalid: true, detail: 'Fill in the blank first.' };
      return runCodeCheck(exercise.code.replace('___', () => text), exercise.check);
    }
    case 'parsons':
      return runCodeCheck((answer as { lines: string[] }).lines.join('\n'), exercise.check);
    case 'spot_bug': {
      const { line, fix } = answer as { line: number; fix: string };
      if (line !== exercise.bugLine) return { correct: false, detail: 'That line is fine. Look for the one that gives a wrong result.' };
      const indent = exercise.lines[line].match(/^\s*/)?.[0] ?? '';
      const fixed = exercise.lines.map((text, index) => (index === line ? `${indent}${fix.trim()}` : text));
      return runCodeCheck(fixed.join('\n'), exercise.check);
    }
  }
}

/** Counts today's activity towards the streak and pays the daily gems. */
function touchStreak(progress: DsaProgress, now: number) {
  const { event, usedFreeze } = streakEventFor(progress, now);
  if (event === 'none') return { progress, event, gems: 0 };
  const gems = event === 'extend' ? GEMS.streakDay : 0;
  return {
    event,
    gems,
    progress: {
      ...progress,
      lastActiveDay: dayKey(now),
      freezeWeek: usedFreeze ? weekKey(now) : progress.freezeWeek,
      wallet: {
        ...progress.wallet,
        gems: progress.wallet.gems + gems,
        streakFreezes: progress.wallet.streakFreezes - (usedFreeze ? 1 : 0),
      },
    },
  };
}

function raiseCrown(progress: DsaProgress, node: PathNodeDef, now: number) {
  const saved = progress.nodes[node.id];
  const before = saved ? effectiveCrowns(saved.crowns, saved.lastPractisedAt, now) : 0;
  const crowns = Math.min(MAX_CROWNS, before + 1);
  return { crowns, gained: crowns - before, firstClear: !saved, nodes: { ...progress.nodes, [node.id]: { crowns, lastPractisedAt: now } } };
}

const unitBadge = (number: number) => `dsa-unit-${number}`;

export const mockDsaPathService: DsaPathService = {
  async getPath() {
    await dsaStore.hydrate();
    return buildPath(dsaUnits, dsaStore.get(), Date.now());
  },

  async getLesson(lessonId) {
    const lesson = findLesson(lessonId);
    if (!lesson) throw new Error('This lesson does not exist.');
    return lesson.exercises;
  },

  async submitExercise(id, answer) {
    const exercise = allExercises.get(id);
    if (!exercise) throw new Error('This exercise does not exist.');
    const result = await checkExercise(exercise, answer);
    return { ...result, explanation: exercise.explanation };
  },

  async finishLesson(lessonId) {
    const lesson = findLesson(lessonId);
    const node = nodeForLesson(lessonId);
    if (!lesson || !node) throw new Error('This lesson does not exist.');
    const now = Date.now();
    const reward = emptyReward(lesson.title);
    dsaStore.update((current) => {
      const crown = raiseCrown(current, node, now);
      const streak = touchStreak({ ...current, nodes: crown.nodes }, now);
      // Replaying a finished lesson is a review, which refills energy.
      const review = !crown.firstClear;
      reward.firstClear = crown.firstClear;
      reward.crowns = crown.crowns;
      reward.xp = crown.firstClear || crown.gained > 0 ? XP.lesson : 0;
      reward.gems = (crown.firstClear ? GEMS.lesson : 0) + streak.gems;
      reward.streakEvent = streak.event;
      reward.energyRefilled = review;
      const wallet = review ? refillEnergy(streak.progress.wallet, now) : streak.progress.wallet;
      return {
        ...streak.progress,
        wallet: { ...wallet, gems: wallet.gems + (crown.firstClear ? GEMS.lesson : 0) },
        xpEarned: current.xpEarned + reward.xp,
      };
    });
    return reward;
  },

  async chargeWrongAnswer() {
    dsaStore.update((p) => ({ ...p, wallet: spendEnergy(p.wallet, Date.now()) }));
  },

  async recordSubmission(problemId, language, verdict, isDaily) {
    const problem = findProblem(problemId);
    const node = nodeForProblem(problemId);
    if (!problem) throw new Error('This problem does not exist.');
    if (verdict.status === 'compile_error' || verdict.status === 'internal_error') return null;
    const now = Date.now();
    const accepted = verdict.status === 'accepted';
    let result: DsaReward | null = null;

    dsaStore.update((current) => {
      const attempts = (current.attempts[problemId] ?? 0) + 1;
      const base: DsaProgress = {
        ...current,
        attempts: { ...current.attempts, [problemId]: attempts },
        submissions: [
          { problemId, language, verdict: verdict.status, passed: verdict.passed, total: verdict.total, runtimeMs: verdict.runtimeMs, at: now },
          ...current.submissions,
        ].slice(0, MAX_SUBMISSIONS),
      };
      if (!accepted) return { ...base, wallet: spendEnergy(base.wallet, now) };

      const reward = emptyReward(problem.title);
      const firstSolve = !current.solved[problemId];
      const usedHints = (current.hints[problemId] ?? 0) > 0 || current.editorialPeeks.includes(problemId);
      const firstTry = attempts === 1;
      const solved = firstSolve
        ? { ...current.solved, [problemId]: { language, solvedAt: now, firstTry, usedHints } }
        : current.solved;
      if (firstSolve) {
        reward.xp += XP.problem;
        if (!usedHints) {
          reward.xp += XP.noHints;
          reward.bonuses.push('no_hints');
        }
        if (firstTry) {
          reward.xp += XP.firstTry;
          reward.bonuses.push('first_try');
        }
      }
      reward.firstClear = firstSolve;

      let nodes = current.nodes;
      let gems = 0;
      const badges = new Set(current.badges);
      if (node) {
        const isGroup = node.kind === 'checkpoint';
        const groupDone = !isGroup || (node.problemIds ?? []).every((id) => solved[id]);
        if (groupDone) {
          const crown = raiseCrown({ ...current, nodes }, node, now);
          nodes = crown.nodes;
          reward.crowns = crown.crowns;
          if (crown.firstClear && isGroup) {
            gems += GEMS.checkpoint;
            reward.bonuses.push('checkpoint');
            reward.unitCleared = problem.unit;
            badges.add(unitBadge(problem.unit));
          }
          if (crown.firstClear && node.kind === 'legendary') {
            gems += GEMS.legendary;
            reward.bonuses.push('legendary');
            badges.add('first-hard-problem');
          }
        }
      }

      const today = dayKey(now);
      const earnsDaily = isDaily && !current.dailyDone.includes(today);
      if (earnsDaily) {
        reward.xp += XP.daily;
        gems += GEMS.daily;
        reward.bonuses.push('daily');
      }

      const streak = touchStreak({ ...base, nodes, solved }, now);
      reward.streakEvent = streak.event;
      reward.gems = gems + streak.gems;
      reward.badges = [...badges].filter((id) => !current.badges.includes(id));
      result = reward;
      return {
        ...streak.progress,
        wallet: { ...streak.progress.wallet, gems: streak.progress.wallet.gems + gems },
        badges: [...badges],
        dailyDone: earnsDaily ? [...current.dailyDone, today].slice(-60) : current.dailyDone,
        xpEarned: current.xpEarned + reward.xp,
      };
    });
    return result;
  },

  async unlockHint(problemId) {
    const current = dsaStore.get();
    const level = current.hints[problemId] ?? 0;
    if (level >= HINT_COSTS.length) return false;
    const cost = HINT_COSTS[level];
    if (current.wallet.gems < cost) return false;
    dsaStore.update((p) => ({
      ...p,
      hints: { ...p.hints, [problemId]: level + 1 },
      wallet: { ...p.wallet, gems: p.wallet.gems - cost },
    }));
    return true;
  },

  async markEditorialRead(problemId) {
    dsaStore.update((p) => (p.solved[problemId] || p.editorialPeeks.includes(problemId) ? p : { ...p, editorialPeeks: [...p.editorialPeeks, problemId] }));
  },

  async buyStreakFreeze() {
    const { wallet } = dsaStore.get();
    if (wallet.gems < FREEZE_GEMS || wallet.streakFreezes >= MAX_FREEZES) return false;
    dsaStore.update((p) => ({ ...p, wallet: { ...p.wallet, gems: p.wallet.gems - FREEZE_GEMS, streakFreezes: p.wallet.streakFreezes + 1 } }));
    return true;
  },
};
