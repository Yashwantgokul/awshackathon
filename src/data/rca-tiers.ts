import type { RankName } from '@/components/game/art';

export const RCA_START_RATING = 1000;

/** Scoring weights. A round is worth 1000 points. */
export const RCA_POINTS = { cause: 400, evidence: 300, fix: 200, speed: 100 } as const;
export const RCA_MAX_SCORE = RCA_POINTS.cause + RCA_POINTS.evidence + RCA_POINTS.fix + RCA_POINTS.speed;

export interface RcaTier {
  name: RankName;
  min: number;
  next: number | null;
}

const TIERS: RcaTier[] = [
  { name: 'Bronze', min: 0, next: 1100 },
  { name: 'Silver', min: 1100, next: 1250 },
  { name: 'Gold', min: 1250, next: 1400 },
  { name: 'Platinum', min: 1400, next: 1600 },
  { name: 'Diamond', min: 1600, next: null },
];

export function rcaTierFor(rating: number): RcaTier {
  return [...TIERS].reverse().find((t) => rating >= t.min) ?? TIERS[0];
}

/** 0–1 progress through the current tier. */
export function rcaTierProgress(rating: number): number {
  const tier = rcaTierFor(rating);
  if (tier.next === null) return 1;
  // Bronze starts at 0 for safety, but its bar starts at the opening rating.
  const floor = tier.name === 'Bronze' ? Math.min(RCA_START_RATING - 100, rating) : tier.min;
  return (rating - floor) / (tier.next - floor);
}
