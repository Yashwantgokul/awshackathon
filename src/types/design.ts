/** System Design Lab: real apps that keep running while students change their design. */
export type TrafficLevel = 'calm' | 'busy' | 'peak';
export type DesignDecisions = Record<string, string>;
export type LabSubject = 'cn' | 'dbms' | 'os';

export interface DesignOption {
  id: string;
  label: string;
  detail: string;
  /** Illustrative price in rupees per hour, for budgeting practice. */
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

export interface TrafficSetting {
  id: TrafficLevel;
  label: string;
  /** Story time for this level, for example "10:00 AM". */
  clock: string;
  /** New people arriving each second. */
  perSecond: number;
  detail: string;
}

export interface TruthMetric {
  id: string;
  label: string;
  /** The design passes only if this count stays at zero during the check. */
  mustBeZero?: boolean;
  unit?: 'count' | 'rupees';
}

export interface DesignScenario {
  id: string;
  subject?: LabSubject;
  title: string;
  /** The fictional organisation that runs the system. */
  org: string;
  tagline: string;
  /** What goes wrong, as a user feels it. */
  moment: string;
  brief: string;
  /** The student's job in the story. */
  role: string;
  difficulty: 'Starter' | 'Intermediate' | 'Advanced';
  status: 'live' | 'soon';
  xp: number;
  coins: number;
  people: { one: string; many: string };
  outcomes: { good: string; slow: string; failed: string };
  goal: { goodPct: number; text: string };
  traffic: TrafficSetting[];
  budgetPerHour: number;
  baseCostPerHour: number;
  decisions: DesignDecision[];
  /** Scenario-specific counts taken from the real database, such as seats sold twice. */
  truth: TruthMetric[];
  bootSteps: string[];
  /** What to try on the live site, shown above it. */
  siteHint?: string;
  lesson: string;
}

/** What the engine deploys for a set of choices. */
export interface LivePlan {
  apps: number;
  workers: number;
  cache: boolean;
  replica: boolean;
  /** Extra roles from the app image, such as a slow bank or file storage. */
  extras: string[];
  env: Record<string, string>;
  proxy: {
    waitingRoom?: boolean;
    rateLimitPerSecond?: number;
    streamPaths?: string[];
    uploadMb?: number;
    routes?: { path: string; target: string }[];
  };
}

export type LiveStatus = 'starting' | 'live' | 'updating' | 'ended' | 'failed';

export interface LiveStep {
  id: string;
  label: string;
  state: 'pending' | 'active' | 'done';
}

/** One second of real traffic, measured by the crowd. */
export interface LivePoint {
  t: number;
  arrivals: number;
  good: number;
  slow: number;
  failed: number;
  requests: number;
  ok: number;
  errors: number;
  timeouts: number;
  queued: number;
  limited: number;
  refreshes: number;
  /** Answers that were the load balancer's 500 page because no server was alive. */
  crashed: number;
  p50: number | null;
  p95: number | null;
}

export interface LiveComponent {
  id: string;
  kind: 'proxy' | 'app' | 'worker' | 'db' | 'replica' | 'cache' | 'extra';
  label: string;
  cpuPct: number | null;
  memMb: number | null;
  /** Memory the container may use before it is killed. */
  memLimitMb?: number;
  /** How many times it has crashed since it was deployed. */
  restarts?: number;
  state: 'starting' | 'running' | 'stopping' | 'crashed';
}

export interface LiveEvent {
  at: number;
  kind: 'info' | 'good' | 'bad' | 'deploy';
  text: string;
}

export interface LiveDbStats {
  active: number;
  lockWaits: number;
  queriesPerSec: number;
  rowsScannedPerSec: number;
  rowsIndexedPerSec: number;
}

export interface LiveCacheStats {
  keys: number;
  hitsPerSec: number;
  missesPerSec: number;
  hitRatePct: number | null;
  memoryMb: number;
}

export interface LiveCheckResult {
  at: number;
  scenarioId: string;
  decisions: DesignDecisions;
  good: number;
  slow: number;
  failed: number;
  total: number;
  goodPct: number;
  truth: Record<string, number> | null;
  costPerHour: number;
  passed: boolean;
  reasons: string[];
}

export interface LiveCheck {
  status: 'idle' | 'running' | 'done' | 'failed';
  phase?: 'warmup' | 'measuring' | 'finishing';
  startedAt?: number;
  seconds?: number;
  result?: LiveCheckResult;
  error?: string;
}

export interface LiveState {
  id: string;
  scenarioId: string;
  status: LiveStatus;
  /** Where the live app is served. Relative to the lab API, or a full URL in the cloud. */
  url: string;
  steps: LiveStep[];
  decisions: DesignDecisions;
  /** Choices being deployed right now. */
  pending: DesignDecisions | null;
  level: TrafficLevel;
  expiresAt: number;
  error?: string;
  traffic: { perSecond: number; inflight: number };
  series: LivePoint[];
  recent: { good: number; slow: number; failed: number };
  db: LiveDbStats | null;
  cache: LiveCacheStats | null;
  truth: Record<string, number> | null;
  components: LiveComponent[];
  events: LiveEvent[];
  check: LiveCheck;
}

export interface LiveTicket {
  id: string;
  token: string;
}

export interface DesignProgress {
  passed: Record<string, true>;
  /** Graded checks per scenario, newest first. */
  checks?: Record<string, LiveCheckResult[]>;
  /**
   * No longer used, but must stay: progress is synced between devices, and app builds from before
   * the live lab crash when the System Design Lab opens without it.
   */
  runs?: Record<string, unknown[]>;
}
