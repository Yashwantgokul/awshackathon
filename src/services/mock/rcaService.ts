import { rcaCases, type RcaCaseData } from '@/data/rca-cases';
import { RCA_POINTS } from '@/data/rca-tiers';
import type { RcaService } from '@/services/contracts';
import type {
  RcaBreakdown,
  RcaCase,
  RcaCauseVerdict,
  RcaDifficulty,
  RcaFixVerdict,
  RcaResult,
  RcaRival,
  RcaStanding,
  RcaSubmission,
} from '@/types/rca';

const CAUSE_BASE = 150;
const SYMPTOM_BASE = 60;
const SYMPTOM_EVIDENCE = 60;
const PARTIAL_FIX = 80;
const DECOY_PENALTY = 50;
const PASS_SCORE = 500;
const ELO_K = 16;
const COINS_BY_PLACE = [25, 15, 10, 5];
const BENCHMARK_SIZE = 200;

const RIVALS = [
  { id: 'cache', name: 'Cache', offset: -60 },
  { id: 'kernel', name: 'Kernel', offset: 15 },
  { id: 'packet', name: 'Packet', offset: 80 },
];

const DIFFICULTY_DROP: Record<RcaDifficulty, number> = { Easy: 0, Medium: 40, Hard: 90 };

/** Small stable hash, so a rival's score can't be re-rolled by replaying. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function publicCase({ key: _key, ...rest }: RcaCaseData): RcaCase {
  return rest;
}

export function rivalsFor(rating: number): RcaRival[] {
  return RIVALS.map((r) => ({ id: r.id, name: r.name, rating: Math.max(0, rating + r.offset) }));
}

function rivalScore(caseData: RcaCaseData, rival: RcaRival): number {
  const mean = 520 + (rival.rating - 1000) * 0.5 - DIFFICULTY_DROP[caseData.difficulty];
  const noise = (hash(`${caseData.id}:${rival.id}`) % 261) - 130;
  return Math.max(120, Math.min(940, Math.round(mean + noise)));
}

/**
 * Percentile against a fixed simulated group of 200 attempts per incident.
 * The result is labelled 'simulated' so it is never presented as real players.
 */
export function percentileFor(caseData: RcaCaseData, score: number): number {
  const center = 520 - DIFFICULTY_DROP[caseData.difficulty];
  let beaten = 0;
  for (let i = 0; i < BENCHMARK_SIZE; i += 1) {
    const spread = ['a', 'b', 'c'].reduce((sum, part) => sum + (hash(`${caseData.id}:bench:${i}:${part}`) % 1001) / 1000, 0);
    const simulated = Math.max(0, Math.min(1000, center + (spread / 3 - 0.5) * 1000));
    if (score > simulated) beaten += 1;
  }
  return Math.min(99, Math.floor((beaten / BENCHMARK_SIZE) * 100));
}

export function scoreSubmission(
  caseData: RcaCaseData,
  submission: Pick<RcaSubmission, 'causeId' | 'fixId' | 'pinned' | 'secondsUsed'>,
): { breakdown: RcaBreakdown; causeVerdict: RcaCauseVerdict; fixVerdict: RcaFixVerdict } {
  const { key, timeLimit } = caseData;
  const pinned = [...new Set(submission.pinned)];
  const coverage = pinned.filter((id) => key.keyEvidence.includes(id)).length / key.keyEvidence.length;
  const decoys = pinned.filter((id) => key.decoyEvidence.includes(id)).length;

  const causeVerdict: RcaCauseVerdict = !submission.causeId
    ? 'none'
    : submission.causeId === key.rootCause
      ? 'root'
      : key.symptomCauses.includes(submission.causeId)
        ? 'symptom'
        : 'wrong';
  const fixVerdict: RcaFixVerdict = !submission.fixId
    ? 'none'
    : submission.fixId === key.bestFix
      ? 'best'
      : key.partialFixes.includes(submission.fixId)
        ? 'partial'
        : 'wrong';

  // A correct answer without evidence is a lucky guess, so most of its points depend on proof.
  const cause =
    causeVerdict === 'root'
      ? CAUSE_BASE + Math.round((RCA_POINTS.cause - CAUSE_BASE) * coverage)
      : causeVerdict === 'symptom'
        ? SYMPTOM_BASE + Math.round(SYMPTOM_EVIDENCE * coverage)
        : 0;
  const evidence = Math.max(0, Math.round(RCA_POINTS.evidence * coverage) - decoys * DECOY_PENALTY);
  const fix = fixVerdict === 'best' ? RCA_POINTS.fix : fixVerdict === 'partial' ? PARTIAL_FIX : 0;
  // Speed only counts for a real diagnosis, so rushing a guess earns nothing.
  const left = Math.max(0, timeLimit - submission.secondsUsed);
  const speed = causeVerdict === 'root' && coverage > 0 ? Math.round((RCA_POINTS.speed * left) / timeLimit) : 0;

  return {
    breakdown: { cause, evidence, fix, speed, total: cause + evidence + fix + speed },
    causeVerdict,
    fixVerdict,
  };
}

/** Elo across the lobby: each rival is one win, draw or loss. */
function ratingChange(you: number, score: number, rivals: { rating: number; score: number }[]): number {
  const change = rivals.reduce((sum, rival) => {
    const actual = score > rival.score ? 1 : score === rival.score ? 0.5 : 0;
    const expected = 1 / (1 + 10 ** ((rival.rating - you) / 400));
    return sum + ELO_K * (actual - expected);
  }, 0);
  return Math.round(change);
}

export function gradeRound(caseData: RcaCaseData, submission: RcaSubmission): RcaResult {
  const { key } = caseData;
  const forfeited = !!submission.forfeited;
  const graded: Pick<RcaSubmission, 'causeId' | 'fixId' | 'pinned' | 'secondsUsed'> = forfeited
    ? { causeId: null, fixId: null, pinned: [], secondsUsed: caseData.timeLimit }
    : submission;
  const { breakdown, causeVerdict, fixVerdict } = scoreSubmission(caseData, graded);

  const rivals = rivalsFor(submission.rating).map((r) => ({ ...r, score: rivalScore(caseData, r) }));
  const standings: RcaStanding[] = [
    { id: 'you', name: 'You', score: breakdown.total, isYou: true },
    ...rivals.map((r) => ({ id: r.id, name: r.name, score: r.score, isYou: false })),
  ].sort((a, b) => b.score - a.score || Number(b.isYou) - Number(a.isYou));
  const placement = standings.findIndex((s) => s.isYou) + 1;

  const ratingDelta = submission.ranked ? ratingChange(submission.rating, breakdown.total, rivals) : 0;
  const ratingAfter = Math.max(0, submission.rating + ratingDelta);
  const passed = causeVerdict === 'root' && breakdown.total >= PASS_SCORE;
  const rewarded = submission.ranked && !forfeited;

  return {
    caseId: caseData.id,
    caseTitle: caseData.title,
    ranked: submission.ranked,
    forfeited,
    passed,
    breakdown,
    percentile: percentileFor(caseData, breakdown.total),
    percentilePool: 'simulated',
    causeVerdict,
    fixVerdict,
    correctCause: caseData.causes.find((c) => c.id === key.rootCause)?.label ?? '',
    correctFix: caseData.fixes.find((f) => f.id === key.bestFix)?.label ?? '',
    story: key.story,
    evidenceReview: caseData.evidence.map((e) => ({
      id: e.id,
      title: e.title,
      verdict: key.keyEvidence.includes(e.id) ? 'key' : key.decoyEvidence.includes(e.id) ? 'decoy' : 'context',
      pinned: graded.pinned.includes(e.id),
      note: key.notes[e.id] ?? '',
    })),
    standings,
    placement,
    ratingBefore: submission.rating,
    ratingAfter,
    ratingDelta: ratingAfter - submission.rating,
    xp: rewarded ? Math.round(breakdown.total / 10) : 0,
    coins: rewarded ? COINS_BY_PLACE[placement - 1] : 0,
    minutes: forfeited ? 0 : Math.max(1, Math.ceil(submission.secondsUsed / 60)),
  };
}

export const mockRcaService: RcaService = {
  listCases: () => Promise.resolve(rcaCases.map(publicCase)),
  getCase: (id) => {
    const found = rcaCases.find((c) => c.id === id);
    return Promise.resolve(found ? publicCase(found) : null);
  },
  getRivals: (rating) => Promise.resolve(rivalsFor(rating)),
  submit: async (submission) => {
    const found = rcaCases.find((c) => c.id === submission.caseId);
    if (!found) throw new Error('This incident is no longer available.');
    return gradeRound(found, submission);
  },
};
