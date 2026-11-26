/** System Design Lab: real deployments measured with k6 load tests. */
export type DesignStageId = 'queued' | 'provisioning' | 'seeding' | 'deploying' | 'loadtest' | 'analysis' | 'teardown';
export type DesignRunStatus = 'queued' | 'running' | 'done' | 'failed' | 'cancelled';
export type DesignDecisions = Record<string, string>;
export type DesignBottleneck = 'database' | 'app' | 'waiting' | 'backlog' | 'budget' | 'none';

export interface DesignOption {
  id: string;
  label: string;
  detail: string;
  costPerHour: number;
}

export interface DesignDecision {
  id: string;
  title: string;
  help: string;
  options: DesignOption[];
  /** Only applies when another decision has this value. */
  onlyWhen?: { decision: string; option: string };
}

export interface DesignScenario {
  id: string;
  title: string;
  tagline: string;
  brief: string;
  difficulty: 'Starter' | 'Intermediate' | 'Advanced';
  xp: number;
  coins: number;
  load: { rate: number; seconds: number; mix: string };
  target: { p95Ms: number; errorPct: number; backlogPct?: number };
  budgetPerHour: number;
  /** Load balancer and primary database, which every design includes. */
  baseCostPerHour: number;
  decisions: DesignDecision[];
  hints: Record<Exclude<DesignBottleneck, 'none'>, string>;
  lesson: string;
}

export interface DesignChecks {
  latency: boolean;
  errors: boolean;
  budget: boolean;
  backlog: boolean | null;
}

export interface DesignResult {
  runId: string;
  scenarioId: string;
  decisions: DesignDecisions;
  finishedAt: number;
  passed: boolean;
  checks: DesignChecks;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  requestsPerSecond: number;
  targetRate: number;
  requests: number;
  errorPct: number;
  dropped: number;
  costPerHour: number;
  dbCpuPct: number | null;
  appCpuPct: number | null;
  backlogPct: number | null;
  bottleneck: DesignBottleneck;
  advice: string;
}

export interface DesignRunState {
  id: string;
  status: DesignRunStatus;
  stage: DesignStageId;
  queuePosition: number;
  error?: string;
  result?: DesignResult;
}

export interface DesignRunTicket {
  id: string;
  token: string;
}

export interface DesignProgress {
  runs: Record<string, DesignResult[]>;
  passed: Record<string, true>;
}
