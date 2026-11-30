import type {
  DsaProgress,
  DsaReward,
  DsaWallet,
  NodeStatus,
  PathNode,
  PathNodeDef,
  StreakEvent,
  Unit,
  UnitDef,
} from '@/types/dsa';

/** Pure game rules, so the scoring Lambda can reuse them in cloud mode. */
export const MAX_ENERGY = 5;
export const ENERGY_REFILL_MS = 30 * 60 * 1000;
export const MAX_CROWNS = 5;
export const CROWN_DECAY_MS = 14 * 24 * 60 * 60 * 1000;
export const HINT_COSTS = [2, 3, 5] as const;
export const FREEZE_GEMS = 10;
export const MAX_FREEZES = 2;

export const XP = { lesson: 10, problem: 20, noHints: 5, firstTry: 5, daily: 15 } as const;
export const GEMS = { lesson: 1, streakDay: 2, daily: 5, checkpoint: 10, legendary: 15 } as const;

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export const dayKey = (now: number) => new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);
const dayNumber = (key: string) => Math.round(Date.parse(`${key}T00:00:00Z`) / DAY_MS);

/** Monday-based week, in IST, for the one-freeze-a-week rule. */
export function weekKey(now: number) {
  const day = dayNumber(dayKey(now));
  // Day 0 was a Thursday, so shifting by 3 makes weeks start on Monday.
  return `W${Math.floor((day + 3) / 7)}`;
}

export const newWallet = (now: number): DsaWallet => ({ gems: 20, energy: MAX_ENERGY, energyUpdatedAt: now, streakFreezes: 0 });

export const emptyProgress = (now: number): DsaProgress => ({
  nodes: {},
  wallet: newWallet(now),
  solved: {},
  attempts: {},
  hints: {},
  editorialPeeks: [],
  submissions: [],
  drafts: {},
  xpEarned: 0,
  streak: 0,
  lastActiveDay: null,
  freezeWeek: null,
  dailyDone: [],
  badges: [],
});

/** Energy is worked out on read, so nothing needs a running timer. */
export function readEnergy(wallet: DsaWallet, now: number) {
  if (wallet.energy >= MAX_ENERGY) return { energy: MAX_ENERGY, nextAt: null as number | null, anchor: now };
  const earned = Math.max(0, Math.floor((now - wallet.energyUpdatedAt) / ENERGY_REFILL_MS));
  const energy = Math.min(MAX_ENERGY, wallet.energy + earned);
  if (energy >= MAX_ENERGY) return { energy, nextAt: null as number | null, anchor: now };
  const anchor = wallet.energyUpdatedAt + earned * ENERGY_REFILL_MS;
  return { energy, nextAt: anchor + ENERGY_REFILL_MS, anchor };
}

export function spendEnergy(wallet: DsaWallet, now: number): DsaWallet {
  const { energy, anchor } = readEnergy(wallet, now);
  if (energy <= 0) return { ...wallet, energy: 0, energyUpdatedAt: anchor };
  return { ...wallet, energy: energy - 1, energyUpdatedAt: energy >= MAX_ENERGY ? now : anchor };
}

export const refillEnergy = (wallet: DsaWallet, now: number): DsaWallet => ({ ...wallet, energy: MAX_ENERGY, energyUpdatedAt: now });

export function effectiveCrowns(crowns: number, lastPractisedAt: number, now: number) {
  return Math.max(0, crowns - Math.floor(Math.max(0, now - lastPractisedAt) / CROWN_DECAY_MS));
}

/** Decides what today's activity does to the streak. */
export function streakEventFor(progress: Pick<DsaProgress, 'lastActiveDay' | 'freezeWeek' | 'wallet'>, now: number): {
  event: StreakEvent;
  usedFreeze: boolean;
} {
  const today = dayKey(now);
  if (progress.lastActiveDay === today) return { event: 'none', usedFreeze: false };
  if (!progress.lastActiveDay) return { event: 'extend', usedFreeze: false };
  const gap = dayNumber(today) - dayNumber(progress.lastActiveDay);
  if (gap <= 1) return { event: 'extend', usedFreeze: false };
  // One missed day can be covered, at most once a week.
  if (gap === 2 && progress.wallet.streakFreezes > 0 && progress.freezeWeek !== weekKey(now)) {
    return { event: 'extend', usedFreeze: true };
  }
  return { event: 'reset', usedFreeze: false };
}

/** Counts today's activity towards the streak and pays the daily gems. DSA and SQL Quest share it. */
export function touchStreak<P extends Pick<DsaProgress, 'lastActiveDay' | 'freezeWeek' | 'wallet'>>(progress: P, now: number) {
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

/** The daily problem depends only on the date, so everyone gets the same one. */
export function dailyProblemId(pool: string[], now: number) {
  return pool[dayNumber(dayKey(now)) % pool.length];
}

const isDone = (progress: Pick<DsaProgress, 'nodes'>, node: PathNodeDef) => !!progress.nodes[node.id];

function checkpointIndex(units: UnitDef[], progress: Pick<DsaProgress, 'nodes'>) {
  let highest = -1;
  units.forEach((unit, index) => {
    if (unit.nodes.some((node) => node.kind === 'checkpoint' && isDone(progress, node))) highest = index;
  });
  return highest;
}

/** Works out locks and crowns. Any checkpoint can be taken early to skip ahead. */
export function buildPath(units: UnitDef[], progress: Pick<DsaProgress, 'nodes'>, now: number): Unit[] {
  const highest = checkpointIndex(units, progress);
  return units.map((unit, index) => {
    const hasContent = unit.nodes.length > 0;
    const open = hasContent && index <= highest + 1;
    const passed = unit.nodes.some((node) => node.kind === 'checkpoint' && isDone(progress, node));
    let currentSet = false;
    const nodes: PathNode[] = unit.nodes.map((node) => {
      const saved = progress.nodes[node.id];
      const crowns = saved ? effectiveCrowns(saved.crowns, saved.lastPractisedAt, now) : 0;
      let status: NodeStatus;
      if (saved) status = 'done';
      else if (node.kind === 'checkpoint') status = open && !currentSet ? 'current' : 'available';
      else if (node.kind === 'legendary') status = passed ? 'available' : 'locked';
      else if (passed) status = 'available';
      else if (open && !currentSet) status = 'current';
      else status = 'locked';
      if (status === 'current') currentSet = true;
      return { ...node, status, crowns, fading: !!saved && crowns < saved.crowns };
    });
    const core = nodes.filter((node) => node.kind !== 'legendary');
    return {
      id: unit.id,
      number: unit.number,
      title: unit.title,
      ideas: unit.ideas,
      checkpointExample: unit.checkpointExample,
      nodes,
      open: open || passed,
      hasContent,
      complete: passed,
      doneCount: core.filter((node) => node.status === 'done').length,
      crowns: nodes.reduce((sum, node) => sum + node.crowns, 0),
      maxCrowns: nodes.length * MAX_CROWNS,
    };
  });
}

export function emptyReward(title: string): DsaReward {
  return {
    title,
    xp: 0,
    gems: 0,
    crowns: 0,
    bonuses: [],
    streakEvent: 'none',
    badges: [],
    energyRefilled: false,
    firstClear: false,
    unitCleared: null,
  };
}
