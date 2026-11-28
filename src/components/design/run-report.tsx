import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { Coin, StatIcon } from '@/components/game/game-icon';
import { colors, radii, space } from '@/theme/tokens';
import type { DesignResult, DesignScenario } from '@/types/design';
import { compareRuns, formatCost, formatMs } from '@/utils/design';

function LatencyBar({ label, value, max, target }: { label: string; value: number; max: number; target?: number }) {
  const width = `${Math.max(1.5, Math.min(100, (value / max) * 100))}%` as const;
  const over = target !== undefined && value > target;
  return (
    <View style={{ gap: 4 }}>
      <View style={styles.between}>
        <Txt variant="label">{label}</Txt>
        <Txt variant="label" color={over ? colors.red : colors.ink}>
          {formatMs(value)}
        </Txt>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width, backgroundColor: target === undefined ? colors.lavender : over ? colors.red : colors.green }]} />
        {target !== undefined && <View style={[styles.targetLine, { left: `${Math.min(99, (target / max) * 100)}%` }]} />}
      </View>
    </View>
  );
}

function Check({ ok, title, detail }: { ok: boolean; title: string; detail: string }) {
  return (
    <View style={styles.check}>
      <View style={[styles.mark, { backgroundColor: ok ? colors.green : colors.red }]}>
        <Icon name={ok ? 'check' : 'close'} size={13} color={colors.white} strokeWidth={3} />
      </View>
      <Txt variant="bodyStrong" style={{ flex: 1 }}>
        {title}
      </Txt>
      <Txt variant="small" color={colors.muted}>
        {detail}
      </Txt>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Txt variant="h3" numberOfLines={1}>
        {value}
      </Txt>
      <Txt variant="small" color={colors.muted} style={{ fontSize: 11.5 }}>
        {label}
      </Txt>
    </View>
  );
}

type Props = {
  scenario: DesignScenario;
  result: DesignResult;
  previous: DesignResult[];
  rewarded: boolean;
};

/** Everything here was measured from the real run, except cost, which is an estimate. */
export function RunReport({ scenario, result: r, previous, rewarded }: Props) {
  const scale = Math.max(r.p99Ms, scenario.target.p95Ms * 1.25);
  const comparison = compareRuns(scenario, r, previous);
  const failedCount = [r.checks.latency, r.checks.errors, r.checks.budget, r.checks.backlog].filter((c) => c === false).length;

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Txt variant="kicker" color={colors.subtle}>
              MEASURED P95 LATENCY
            </Txt>
            <Txt variant="display" color={colors.white} style={{ fontSize: 38, lineHeight: 44 }}>
              {formatMs(r.p95Ms)}
            </Txt>
            <Txt variant="small" color={colors.subtle}>
              Target {formatMs(scenario.target.p95Ms)}
            </Txt>
          </View>
          <View style={[styles.verdict, { backgroundColor: r.passed ? colors.green : colors.red }]}>
            <Txt variant="label" color={colors.white}>
              {r.passed ? 'Target met' : 'Missed'}
            </Txt>
          </View>
        </View>
        <View style={styles.heroStory}>
          <Byte size={86} pose={r.passed ? 'cheer' : 'idle'} mood={r.passed ? 'excited' : failedCount > 1 ? 'surprised' : 'thinking'} />
          <Txt variant="body" color="#E7E6EE" style={{ flex: 1 }}>
            {r.advice}
          </Txt>
        </View>
      </View>

      {rewarded && (
        <View style={styles.rewards}>
          <View style={styles.reward}>
            <StatIcon name="xp" size={22} />
            <Txt variant="title">+{scenario.xp} XP</Txt>
          </View>
          <View style={styles.reward}>
            <Coin size={22} />
            <Txt variant="title">+{scenario.coins} coins</Txt>
          </View>
        </View>
      )}

      {comparison && (
        <View style={styles.compare}>
          <Txt variant="kicker" color={colors.violetDeep}>
            WHAT YOUR CHANGE DID
          </Txt>
          <Txt variant="bodyStrong">{comparison}</Txt>
        </View>
      )}

      <View style={styles.section}>
        <Txt variant="h3">Did it meet the goal?</Txt>
        <View style={styles.block}>
          <Check ok={r.checks.latency} title="Fast enough" detail={`${formatMs(r.p95Ms)} / ${formatMs(scenario.target.p95Ms)}`} />
          <Check ok={r.checks.errors} title="Few errors" detail={`${r.errorPct}% / ${scenario.target.errorPct}%`} />
          {r.checks.backlog !== null && (
            <Check ok={r.checks.backlog} title="Work kept up" detail={`${r.backlogPct}% / ${scenario.target.backlogPct}% left`} />
          )}
          <Check ok={r.checks.budget} title="Under budget" detail={`${formatCost(r.costPerHour)} / ${formatCost(scenario.budgetPerHour)}`} />
        </View>
      </View>

      <View style={styles.section}>
        <Txt variant="h3">Latency</Txt>
        <View style={styles.block}>
          <LatencyBar label="p50 (typical)" value={r.p50Ms} max={scale} />
          <LatencyBar label="p95 (your target)" value={r.p95Ms} max={scale} target={scenario.target.p95Ms} />
          <LatencyBar label="p99 (slowest)" value={r.p99Ms} max={scale} />
        </View>
      </View>

      <View style={styles.stats}>
        <Stat label={`of ${r.targetRate} req/s`} value={`${Math.round(r.requestsPerSecond)} req/s`} />
        <Stat label="Requests" value={r.requests.toLocaleString()} />
        <Stat label="Estimated cost" value={formatCost(r.costPerHour)} />
      </View>

      {(r.dbCpuPct !== null || r.appCpuPct !== null) && (
        <View style={styles.section}>
          <Txt variant="h3">Where the load went</Txt>
          <View style={styles.block}>
            {r.dbCpuPct !== null && (
              <View style={{ gap: 4 }}>
                <View style={styles.between}>
                  <Txt variant="label">Database CPU</Txt>
                  <Txt variant="label">{r.dbCpuPct}%</Txt>
                </View>
                <ProgressBar ratio={r.dbCpuPct / 100} color={r.dbCpuPct >= 75 ? colors.red : colors.green} track={colors.surfaceAlt} />
              </View>
            )}
            {r.appCpuPct !== null && (
              <View style={{ gap: 4 }}>
                <View style={styles.between}>
                  <Txt variant="label">App server CPU</Txt>
                  <Txt variant="label">{r.appCpuPct}%</Txt>
                </View>
                <ProgressBar ratio={r.appCpuPct / 100} color={r.appCpuPct >= 75 ? colors.red : colors.green} track={colors.surfaceAlt} />
              </View>
            )}
          </View>
        </View>
      )}

      <Txt variant="small" color={colors.muted}>
        Latency, errors and CPU were measured with k6 on small practice containers. Cost is an estimate from sample cloud prices.
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hero: { gap: 10, padding: space.lg, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  heroStory: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  verdict: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12 },
  rewards: { flexDirection: 'row', gap: 10 },
  reward: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: radii.md, backgroundColor: colors.yellowSoft },
  compare: { gap: 4, padding: 14, borderRadius: radii.md, backgroundColor: colors.lilacSoft },
  section: { gap: space.sm },
  block: { gap: 12, padding: 14, borderRadius: radii.lg, backgroundColor: colors.surface },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
  targetLine: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: colors.ink },
  stats: { flexDirection: 'row', gap: 6 },
  stat: { flex: 1, gap: 1, padding: 10, borderRadius: 14, backgroundColor: colors.surface },
});
