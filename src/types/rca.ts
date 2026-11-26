/** Competitive RCA (root cause analysis) rounds. */
export type RcaDifficulty = 'Easy' | 'Medium' | 'Hard';

export type RcaEvidenceKind = 'alert' | 'logs' | 'metric' | 'deploy' | 'config' | 'command';

export interface RcaMetric {
  unit: string;
  from: string;
  to: string;
  values: number[];
  /** Index of the bar where something changed, drawn in the accent colour. */
  marker?: number;
}

export interface RcaEvidence {
  id: string;
  kind: RcaEvidenceKind;
  title: string;
  source: string;
  lines?: string[];
  metric?: RcaMetric;
}

export interface RcaChoice {
  id: string;
  label: string;
}

/** What the phone is allowed to see. It never contains the answer key. */
export interface RcaCase {
  id: string;
  title: string;
  service: string;
  difficulty: RcaDifficulty;
  /** Round length in seconds. */
  timeLimit: number;
  /** Most pieces of evidence a student can pin. */
  pinLimit: number;
  summary: string;
  impact: string;
  evidence: RcaEvidence[];
  causes: RcaChoice[];
  fixes: RcaChoice[];
}

export interface RcaAnswerKey {
  rootCause: string;
  /** True but shallow answers: they describe the symptom, not why it happened. */
  symptomCauses: string[];
  keyEvidence: string[];
  /** Misleading evidence. Pinning it costs points. */
  decoyEvidence: string[];
  bestFix: string;
  /** Fixes that help for now but leave the root cause in place. */
  partialFixes: string[];
  story: string;
  /** Why each piece of evidence did or did not matter. */
  notes: Record<string, string>;
}

export interface RcaRival {
  id: string;
  name: string;
  rating: number;
}

export interface RcaSubmission {
  caseId: string;
  causeId: string | null;
  fixId: string | null;
  pinned: string[];
  secondsUsed: number;
  /** Rating when the round started. */
  rating: number;
  /** Only a student's first attempt at a case is ranked. */
  ranked: boolean;
  forfeited?: boolean;
}

export type RcaCauseVerdict = 'root' | 'symptom' | 'wrong' | 'none';
export type RcaFixVerdict = 'best' | 'partial' | 'wrong' | 'none';
export type RcaEvidenceVerdict = 'key' | 'decoy' | 'context';

export interface RcaBreakdown {
  cause: number;
  evidence: number;
  fix: number;
  speed: number;
  total: number;
}

export interface RcaStanding {
  id: string;
  name: string;
  score: number;
  isYou: boolean;
}

export interface RcaEvidenceReview {
  id: string;
  title: string;
  verdict: RcaEvidenceVerdict;
  pinned: boolean;
  note: string;
}

export interface RcaResult {
  caseId: string;
  caseTitle: string;
  ranked: boolean;
  forfeited: boolean;
  /** Found the real root cause and scored at least half the points. */
  passed: boolean;
  breakdown: RcaBreakdown;
  /** Share of the comparison group this score beat, from 0 to 99. */
  percentile: number;
  /** Who the percentile compares against. Use 'players' only for real player data. */
  percentilePool: 'simulated' | 'players';
  causeVerdict: RcaCauseVerdict;
  fixVerdict: RcaFixVerdict;
  correctCause: string;
  correctFix: string;
  story: string;
  evidenceReview: RcaEvidenceReview[];
  standings: RcaStanding[];
  placement: number;
  ratingBefore: number;
  ratingAfter: number;
  ratingDelta: number;
  xp: number;
  coins: number;
  minutes: number;
}

/** A finished ranked round, kept in the student's progress. */
export interface RcaRecord {
  score: number;
  placement: number;
  ratingDelta: number;
}

export interface RcaProgress {
  rating: number;
  played: Record<string, RcaRecord>;
}
