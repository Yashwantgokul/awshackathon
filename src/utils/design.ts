import { isDecisionActive } from '@/data/design-scenarios';
import type { DesignResult, DesignScenario } from '@/types/design';

export function formatMs(ms: number) {
  if (ms >= 1000) return `${(ms / 1000).toFixed(ms >= 10000 ? 0 : 1)} s`;
  return `${ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms`;
}

export const formatCost = (cost: number) => `$${cost.toFixed(3)}/h`;

function changedDecisions(scenario: DesignScenario, current: DesignResult, other: DesignResult) {
  return scenario.decisions.filter(
    (d) =>
      isDecisionActive(d, current.decisions) &&
      isDecisionActive(d, other.decisions) &&
      current.decisions[d.id] !== other.decisions[d.id],
  );
}

/** Explains this run against an earlier one, using only measured numbers. */
export function compareRuns(scenario: DesignScenario, current: DesignResult, previous: DesignResult[]) {
  const last = previous[0];
  if (!last) return null;
  const lastChanges = changedDecisions(scenario, current, last);
  if (!lastChanges.length) {
    return `Same design as your last run. p95 went from ${formatMs(last.p95Ms)} to ${formatMs(current.p95Ms)}, because real runs always vary a little.`;
  }
  const base = lastChanges.length === 1 ? last : previous.find((run) => changedDecisions(scenario, current, run).length === 1);
  if (!base) {
    return `You changed ${lastChanges.length} decisions at once, and p95 went from ${formatMs(last.p95Ms)} to ${formatMs(current.p95Ms)}. Change one at a time to see what each one does.`;
  }
  const [decision] = changedDecisions(scenario, current, base);
  const label = (id: string) => decision.options.find((o) => o.id === id)?.label ?? id;
  const verb = current.p95Ms < base.p95Ms ? 'cut' : 'raised';
  return `Changing ${decision.title.toLowerCase()} from ${label(base.decisions[decision.id])} to ${label(current.decisions[decision.id])} ${verb} p95 from ${formatMs(base.p95Ms)} to ${formatMs(current.p95Ms)}.`;
}

export function bestRun(runs: DesignResult[]) {
  return [...runs].sort((a, b) => Number(b.passed) - Number(a.passed) || a.p95Ms - b.p95Ms)[0] ?? null;
}
