import { allSqlExercises, findSqlLesson, findSqlProblem, sqlNodeForLesson, sqlNodeForProblem, sqlUnits } from '@/data/sql';
import type { DsaReward, ExerciseAnswer, ExerciseResult, PathNodeDef } from '@/types/dsa';
import type { SqlExercise, SqlProgress, SqlVerdict } from '@/types/sql';
import { buildPath, dayKey, effectiveCrowns, emptyReward, GEMS, HINT_COSTS, MAX_CROWNS, refillEnergy, spendEnergy, touchStreak, XP } from '@/utils/dsa-rules';

import { dsaStore } from './dsaProgressStore';
import { runSqlCheck } from './sqlJudge';
import { sqlStore } from './sqlProgressStore';

const MAX_SUBMISSIONS = 100;

const sameList = <T,>(a: readonly T[], b: readonly T[]) => a.length === b.length && a.every((item, index) => item === b[index]);

async function checkExercise(exercise: SqlExercise, answer: ExerciseAnswer): Promise<Omit<ExerciseResult, 'explanation'>> {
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
      return runSqlCheck(exercise.code.replace('___', () => text), exercise.check);
    }
    case 'parsons':
      return runSqlCheck((answer as { lines: string[] }).lines.join('\n'), exercise.check);
    case 'spot_bug': {
      const { line, fix } = answer as { line: number; fix: string };
      if (line !== exercise.bugLine) return { correct: false, detail: 'That line is fine. Look for the one that gives the wrong result.' };
      const fixed = exercise.lines.map((text, index) => (index === line ? fix.trim() : text));
      return runSqlCheck(fixed.join('\n'), exercise.check);
    }
  }
}

function raiseCrown(progress: SqlProgress, node: PathNodeDef, now: number) {
  const saved = progress.nodes[node.id];
  const before = saved ? effectiveCrowns(saved.crowns, saved.lastPractisedAt, now) : 0;
  const crowns = Math.min(MAX_CROWNS, before + 1);
  return { crowns, gained: crowns - before, firstClear: !saved, nodes: { ...progress.nodes, [node.id]: { crowns, lastPractisedAt: now } } };
}

/** Streak, daily gems and energy live in the shared wallet, so both quests count towards one streak. */
function payWallet(now: number, gems: number, refill: boolean) {
  let event: DsaReward['streakEvent'] = 'none';
  let streakGems = 0;
  dsaStore.update((current) => {
    const streak = touchStreak(current, now);
    event = streak.event;
    streakGems = streak.gems;
    const wallet = refill ? refillEnergy(streak.progress.wallet, now) : streak.progress.wallet;
    return { ...streak.progress, wallet: { ...wallet, gems: wallet.gems + gems } };
  });
  return { event, gems: gems + streakGems };
}

const unitBadge = (number: number) => `sql-unit-${number}`;

export const sqlPathService = {
  async getPath() {
    await sqlStore.hydrate();
    return buildPath(sqlUnits, sqlStore.get(), Date.now());
  },

  async submitExercise(id: string, answer: ExerciseAnswer): Promise<ExerciseResult> {
    const exercise = allSqlExercises.get(id);
    if (!exercise) throw new Error('This exercise does not exist.');
    const result = await checkExercise(exercise, answer);
    return { ...result, explanation: exercise.explanation };
  },

  async finishLesson(lessonId: string): Promise<DsaReward> {
    const lesson = findSqlLesson(lessonId);
    const node = sqlNodeForLesson(lessonId);
    if (!lesson || !node) throw new Error('This lesson does not exist.');
    await Promise.all([sqlStore.hydrate(), dsaStore.hydrate()]);
    const now = Date.now();
    const reward = emptyReward(lesson.title);
    const crown = raiseCrown(sqlStore.get(), node, now);
    reward.firstClear = crown.firstClear;
    reward.crowns = crown.crowns;
    reward.xp = crown.firstClear || crown.gained > 0 ? XP.lesson : 0;
    // Replaying a finished lesson is a review, which refills energy.
    reward.energyRefilled = !crown.firstClear;
    const paid = payWallet(now, crown.firstClear ? GEMS.lesson : 0, reward.energyRefilled);
    reward.gems = paid.gems;
    reward.streakEvent = paid.event;
    sqlStore.update((current) => ({ ...current, nodes: crown.nodes, xpEarned: current.xpEarned + reward.xp }));
    return reward;
  },

  async chargeWrongAnswer() {
    dsaStore.update((p) => ({ ...p, wallet: spendEnergy(p.wallet, Date.now()) }));
  },

  async recordSubmission(problemId: string, verdict: SqlVerdict, isDaily: boolean): Promise<DsaReward | null> {
    const problem = findSqlProblem(problemId);
    const node = sqlNodeForProblem(problemId);
    if (!problem) throw new Error('This problem does not exist.');
    if (verdict.status === 'compile_error' || verdict.status === 'internal_error') return null;
    await Promise.all([sqlStore.hydrate(), dsaStore.hydrate()]);
    const now = Date.now();
    const current = sqlStore.get();
    const attempts = (current.attempts[problemId] ?? 0) + 1;
    const submissions = [{ problemId, verdict: verdict.status, passed: verdict.passed, total: verdict.total, runtimeMs: verdict.runtimeMs, at: now }, ...current.submissions].slice(0, MAX_SUBMISSIONS);

    if (verdict.status !== 'accepted') {
      sqlStore.update((p) => ({ ...p, attempts: { ...p.attempts, [problemId]: attempts }, submissions }));
      dsaStore.update((p) => ({ ...p, wallet: spendEnergy(p.wallet, now) }));
      return null;
    }

    const reward = emptyReward(problem.title);
    const firstSolve = !current.solved[problemId];
    const usedHints = (current.hints[problemId] ?? 0) > 0 || current.editorialPeeks.includes(problemId);
    const firstTry = attempts === 1;
    const solved = firstSolve ? { ...current.solved, [problemId]: { solvedAt: now, firstTry, usedHints } } : current.solved;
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
        const crown = raiseCrown(current, node, now);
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
          badges.add('sql-legendary');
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

    const paid = payWallet(now, gems, false);
    reward.gems = paid.gems;
    reward.streakEvent = paid.event;
    reward.badges = [...badges].filter((id) => !current.badges.includes(id));
    sqlStore.update((p) => ({
      ...p,
      nodes,
      solved,
      attempts: { ...p.attempts, [problemId]: attempts },
      submissions,
      badges: [...badges],
      dailyDone: earnsDaily ? [...p.dailyDone, today].slice(-60) : p.dailyDone,
      xpEarned: p.xpEarned + reward.xp,
    }));
    return reward;
  },

  async unlockHint(problemId: string) {
    const level = sqlStore.get().hints[problemId] ?? 0;
    if (level >= HINT_COSTS.length) return false;
    const cost = HINT_COSTS[level];
    if (dsaStore.get().wallet.gems < cost) return false;
    dsaStore.update((p) => ({ ...p, wallet: { ...p.wallet, gems: p.wallet.gems - cost } }));
    sqlStore.update((p) => ({ ...p, hints: { ...p.hints, [problemId]: level + 1 } }));
    return true;
  },

  async markEditorialRead(problemId: string) {
    sqlStore.update((p) => (p.solved[problemId] || p.editorialPeeks.includes(problemId) ? p : { ...p, editorialPeeks: [...p.editorialPeeks, problemId] }));
  },
};
