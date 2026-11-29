import type { DesignScenario, LiveCheckResult, LivePoint, LiveState } from '@/types/design';

export function formatMs(ms: number | null | undefined) {
  if (ms == null) return '–';
  if (ms >= 1000) return `${(ms / 1000).toFixed(ms >= 10000 ? 0 : 1)} s`;
  return `${Math.round(ms)} ms`;
}

export const formatCost = (cost: number) => `₹${Number.isInteger(cost) ? cost : cost.toFixed(1)}/h`;

/** Indian digit grouping, for example 12,34,567. */
export const formatCount = (n: number) => Math.round(n).toLocaleString('en-IN');

export function formatPerSecond(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M/s`;
  if (n >= 10_000) return `${Math.round(n / 1000)}k/s`;
  return `${formatCount(n)}/s`;
}

/** Of the last people to finish, how many out of 100 had each outcome. */
export function outOf100(recent: LiveState['recent']) {
  const total = recent.good + recent.slow + recent.failed;
  if (!total) return null;
  const good = Math.round((recent.good / total) * 100);
  const failed = Math.round((recent.failed / total) * 100);
  return { total, good, failed, slow: Math.max(0, 100 - good - failed) };
}

/** Sums the last few seconds of measurements. */
export function lastSeconds(series: LivePoint[], seconds = 5) {
  const window = series.slice(-seconds);
  const sum = (key: keyof LivePoint) => window.reduce((n, p) => n + (Number(p[key]) || 0), 0);
  const p95s = window.map((p) => p.p95).filter((v): v is number => v != null);
  const n = Math.max(1, window.length);
  return {
    requestsPerSec: Math.round(sum('requests') / n),
    arrivalsPerSec: Math.round(sum('arrivals') / n),
    refreshesPerSec: Math.round(sum('refreshes') / n),
    queuedPerSec: Math.round(sum('queued') / n),
    limitedPerSec: Math.round(sum('limited') / n),
    crashedPerSec: Math.round(sum('crashed') / n),
    errorsPerSec: Math.round((sum('errors') + sum('timeouts')) / n),
    p95: p95s.length ? Math.max(...p95s) : null,
  };
}

export function bestCheck(checks: LiveCheckResult[]) {
  return [...checks].sort((a, b) => Number(b.passed) - Number(a.passed) || b.goodPct - a.goodPct || a.costPerHour - b.costPerHour)[0] ?? null;
}

/** "92 of every 100 students saw their result within 5 s." */
export function checkHeadline(scenario: DesignScenario, result: LiveCheckResult) {
  return `${Math.round(result.goodPct)} of every 100 ${scenario.people.many} ${scenario.outcomes.good}.`;
}
