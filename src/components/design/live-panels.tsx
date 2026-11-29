import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { QrCode } from '@/components/web-lab/site-share';
import { colors, radii, space } from '@/theme/tokens';
import type { DesignScenario, LiveCheck, LiveComponent, LiveEvent, LiveState, LiveStep, TrafficLevel } from '@/types/design';
import { checkHeadline, formatCost, formatCount, formatMs, formatPerSecond, lastSeconds, outOf100 } from '@/utils/design';

const OUTCOME = { good: colors.green, slow: colors.yellow, failed: colors.red };

function load(pct: number | null) {
  if (pct == null) return colors.slate;
  if (pct >= 90) return colors.red;
  if (pct >= 60) return colors.orange;
  return colors.green;
}

/** Start-up progress, one line per real step. */
export function BootSteps({ steps }: { steps: LiveStep[] }) {
  return (
    <View style={styles.card}>
      {steps.map((step) => (
        <View key={step.id} style={styles.bootRow}>
          <View style={[styles.bootDot, step.state === 'done' && { backgroundColor: colors.green }]}>
            {step.state === 'done' ? (
              <Icon name="check" size={13} color={colors.white} strokeWidth={3} />
            ) : step.state === 'active' ? (
              <ActivityIndicator size="small" color={colors.ink} />
            ) : null}
          </View>
          <Txt variant={step.state === 'active' ? 'bodyStrong' : 'body'} color={step.state === 'pending' ? colors.subtle : colors.ink}>
            {step.label}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/** The live address, with copy, open and a QR code so anyone can join the crowd from a phone. */
export function LiveLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState(false);
  const copy = async () => {
    await Clipboard.setStringAsync(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.urlBar}>
        <View style={styles.liveDot} />
        <Txt variant="small" color={colors.ink} numberOfLines={1} style={{ flex: 1 }} selectable>
          {url}
        </Txt>
        <SmallButton label={copied ? 'Copied' : 'Copy'} onPress={() => void copy()} />
        <SmallButton label="QR" onPress={() => setQr((v) => !v)} />
        <SmallButton icon="externalLink" label="Open" onPress={() => void Linking.openURL(url)} />
      </View>
      {qr && (
        <View style={styles.qr}>
          <QrCode value={url} size={168} />
          <Txt variant="small" color={colors.muted} align="center">
            Scan to open your live site on another phone. Everyone who opens it uses the same servers.
          </Txt>
        </View>
      )}
    </View>
  );
}

function SmallButton({ label, icon, onPress }: { label: string; icon?: IconName; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.small, pressed && { opacity: 0.7 }]}>
      {icon && <Icon name={icon} size={13} color={colors.ink} />}
      <Txt variant="label" style={{ fontSize: 12 }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Calm, busy or peak: how many people arrive each second. */
export function TrafficControl({
  scenario,
  level,
  disabled,
  onChange,
}: {
  scenario: DesignScenario;
  level: TrafficLevel;
  disabled?: boolean;
  onChange: (level: TrafficLevel) => void;
}) {
  return (
    <View style={styles.levels} accessibilityRole="radiogroup" accessibilityLabel="Traffic">
      {scenario.traffic.map((t) => {
        const on = t.id === level;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: on, disabled }}
            accessibilityLabel={`${t.label}, ${t.clock}, ${t.perSecond} ${scenario.people.many} a second`}
            disabled={disabled}
            onPress={() => onChange(t.id)}
            style={[styles.level, on && (t.id === 'peak' ? styles.levelPeak : styles.levelOn), disabled && !on && { opacity: 0.5 }]}>
            <Txt variant="kicker" color={on ? '#E9E8F0' : colors.muted}>
              {t.clock.toUpperCase()}
            </Txt>
            <Txt variant="title" color={on ? colors.white : colors.ink} numberOfLines={1}>
              {t.label}
            </Txt>
            <Txt variant="small" color={on ? '#E9E8F0' : colors.muted} style={{ fontSize: 11.5 }}>
              {t.perSecond} {scenario.people.many}/s
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** What the crowd is experiencing right now: outcomes per second and the headline out of 100. */
export function LivePulse({ scenario, state }: { scenario: DesignScenario; state: LiveState }) {
  const share = outOf100(state.recent);
  const now = lastSeconds(state.series);
  const points = state.series.slice(-60);
  const tallest = Math.max(4, ...points.map((p) => p.good + p.slow + p.failed));
  const isDown = (p: (typeof points)[number]) => (p.crashed ?? 0) > 0 && (p.crashed ?? 0) >= p.ok;
  const siteDown = points.slice(-3).filter(isDown).length >= 2;
  const headline = siteDown
    ? 'Site is down: 500 errors'
    : !share
      ? `Waiting for the first ${scenario.people.many}…`
      : share.good >= 90
        ? 'Running smoothly'
        : share.failed >= 30
          ? 'People are giving up'
          : 'Struggling';
  return (
    <View style={styles.dark}>
      <View style={styles.between}>
        <Txt variant="kicker" color={colors.subtle}>
          LAST 15 SECONDS
        </Txt>
        <Txt variant="kicker" color={siteDown ? '#F59A90' : share ? (share.good >= 90 ? '#7BD3A1' : share.failed >= 30 ? '#F59A90' : colors.yellow) : colors.subtle}>
          {headline.toUpperCase()}
        </Txt>
      </View>
      {share ? (
        <Txt variant="h2" color={colors.white}>
          {share.good} of every 100 {scenario.people.many} {scenario.outcomes.good}.
        </Txt>
      ) : (
        <Txt variant="h2" color={colors.white}>
          {headline}
        </Txt>
      )}
      {share && (
        <View style={styles.shareBar} accessibilityLabel={`${share.good} good, ${share.slow} slow, ${share.failed} failed out of 100`}>
          <View style={{ flex: share.good, backgroundColor: OUTCOME.good }} />
          <View style={{ flex: share.slow, backgroundColor: OUTCOME.slow }} />
          <View style={{ flex: share.failed, backgroundColor: OUTCOME.failed }} />
        </View>
      )}
      <View style={styles.legend}>
        <Legend color={OUTCOME.good} label={scenario.outcomes.good} />
        <Legend color={OUTCOME.slow} label={scenario.outcomes.slow} />
        <Legend color={OUTCOME.failed} label={scenario.outcomes.failed} />
      </View>
      <View style={styles.bars} accessibilityLabel="Outcomes for each of the last 60 seconds">
        {points.map((p, i) => (
          // Bars are positional (oldest to newest), so the position is the key. Timestamps can repeat
          // if the machine's clock is adjusted. Seconds when the site was down are shaded.
          <View key={i} style={[styles.barCol, isDown(p) && styles.barDown]}>
            <View style={{ height: `${(p.failed / tallest) * 100}%`, backgroundColor: OUTCOME.failed }} />
            <View style={{ height: `${(p.slow / tallest) * 100}%`, backgroundColor: OUTCOME.slow }} />
            <View style={{ height: `${(p.good / tallest) * 100}%`, backgroundColor: OUTCOME.good }} />
          </View>
        ))}
      </View>
      <View style={styles.stats}>
        <Stat label="Requests" value={`${formatCount(now.requestsPerSec)}/s`} />
        <Stat label="Slowest 5%" value={formatMs(now.p95)} warn={(now.p95 ?? 0) > 3000} />
        <Stat label="Refreshes" value={`${now.refreshesPerSec}/s`} warn={now.refreshesPerSec > 0} />
        {now.crashedPerSec > 0 && <Stat label="500 errors" value={`${now.crashedPerSec}/s`} warn />}
        {now.queuedPerSec > 0 && <Stat label="In line" value={`${now.queuedPerSec}/s`} />}
        {now.limitedPerSec > 0 && <Stat label="Refused" value={`${now.limitedPerSec}/s`} />}
      </View>
    </View>
  );
}

/** Counts from the real database that matter more than speed, such as seats sold twice. */
export function TruthStrip({ scenario, truth }: { scenario: DesignScenario; truth: Record<string, number> | null }) {
  if (!scenario.truth.length) return null;
  return (
    <View style={styles.truthRow}>
      {scenario.truth.map((metric) => {
        const value = truth?.[metric.id];
        const broken = !!metric.mustBeZero && (value ?? 0) > 0;
        const holding = !!metric.mustBeZero && value === 0;
        const shown = value == null ? '–' : metric.unit === 'rupees' ? `₹${formatCount(value)}` : formatCount(value);
        return (
          <View
            key={metric.id}
            accessible
            accessibilityLabel={`${metric.label}: ${value == null ? 'not measured yet' : shown}`}
            style={[styles.truthTile, broken && { backgroundColor: colors.redSoft }, holding && { backgroundColor: colors.greenSoft }]}>
            <Txt variant="h3" color={broken ? colors.red : holding ? colors.green : colors.ink}>
              {shown}
            </Txt>
            <Txt variant="small" color={colors.muted} style={{ fontSize: 11 }} numberOfLines={2}>
              {metric.label}
              {metric.mustBeZero ? ' (must stay 0)' : ''}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Txt variant="small" color="#CFCED6" style={{ fontSize: 11.5 }} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <View style={styles.stat}>
      <Txt variant="title" color={warn ? '#F59A90' : colors.white}>
        {value}
      </Txt>
      <Txt variant="small" color={colors.subtle} style={{ fontSize: 10.5 }}>
        {label}
      </Txt>
    </View>
  );
}

const KIND_ICON: Record<LiveComponent['kind'], IconName> = { proxy: 'layers', app: 'cpu', worker: 'task', db: 'grid', replica: 'grid', cache: 'bolt', extra: 'cloud' };

/** The running system, top to bottom, with each part's real CPU use. */
export function LiveSystem({ state, people }: { state: LiveState; people: string }) {
  const tiers: LiveComponent['kind'][][] = [['proxy'], ['app', 'worker'], ['cache', 'extra'], ['db', 'replica']];
  const rows = tiers.map((kinds) => state.components.filter((c) => kinds.includes(c.kind))).filter((r) => r.length);
  const db = state.db;
  const cache = state.cache;
  return (
    <View style={styles.dark}>
      <View style={styles.crowdTile}>
        <Icon name="user" size={15} color={colors.ink} />
        <Txt variant="label" style={{ fontSize: 12 }}>
          {state.traffic.perSecond} {people} arriving each second
          {state.traffic.inflight > 20 ? ` · ${formatCount(state.traffic.inflight)} waiting for a page` : ''}
        </Txt>
      </View>
      {rows.map((row) => (
        <View key={row[0].id} style={{ alignItems: 'center' }}>
          <View style={styles.link} />
          <View style={styles.tierRow}>
            {row.map((c) => (
              <Tile key={c.id} c={c} />
            ))}
          </View>
        </View>
      ))}
      {(db || cache) && (
        <View style={styles.facts}>
          {db && <Fact label="Rows scanned" value={formatPerSecond(db.rowsScannedPerSec)} warn={db.rowsScannedPerSec > 500000} />}
          {db && <Fact label="Rows via index" value={formatPerSecond(db.rowsIndexedPerSec)} />}
          {db && <Fact label="DB queries" value={formatPerSecond(db.queriesPerSec)} />}
          {db && <Fact label="Waiting on locks" value={String(db.lockWaits)} warn={db.lockWaits > 0} />}
          {cache && <Fact label="Cache hits" value={cache.hitRatePct == null ? '–' : `${cache.hitRatePct}%`} warn={cache.hitRatePct != null && cache.hitRatePct < 50} />}
          {cache && <Fact label="Cached items" value={formatCount(cache.keys)} />}
        </View>
      )}
    </View>
  );
}

function Tile({ c }: { c: LiveComponent }) {
  const pct = c.cpuPct;
  const crashed = c.state === 'crashed';
  const memPct = c.memLimitMb && c.memMb != null ? Math.min(100, Math.round((c.memMb / c.memLimitMb) * 100)) : null;
  const status = crashed ? 'crashed' : pct == null ? 'starting' : `${pct}% CPU${memPct != null ? `, memory ${c.memMb} of ${c.memLimitMb} MB` : ''}`;
  return (
    <View
      style={[styles.tile, crashed && styles.tileCrashed, (c.state === 'stopping' || c.state === 'starting') && { opacity: 0.45 }]}
      accessible
      accessibilityLabel={`${c.label}, ${status}${c.restarts ? `, crashed ${c.restarts} times` : ''}${c.state === 'stopping' ? ', stopping' : ''}`}>
      <View style={styles.between}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 }}>
          <Icon name={KIND_ICON[c.kind]} size={13} color={colors.white} />
          <Txt variant="label" color={colors.white} style={{ fontSize: 12 }} numberOfLines={1}>
            {c.label}
          </Txt>
        </View>
        <Txt variant="label" color={crashed ? '#F59A90' : load(pct)} style={{ fontSize: 12 }}>
          {crashed ? 'CRASHED' : pct == null ? '…' : `${pct}%`}
        </Txt>
      </View>
      {crashed ? (
        <Txt variant="small" color="#F59A90" style={{ fontSize: 10.5 }}>
          Out of service · restarting
        </Txt>
      ) : (
        <View style={styles.cpuTrack}>
          <View style={[styles.cpuFill, { width: `${pct ?? 0}%`, backgroundColor: load(pct) }]} />
        </View>
      )}
      {!crashed && memPct != null && (
        <View style={{ gap: 3 }}>
          <View style={styles.cpuTrack}>
            <View style={[styles.cpuFill, { width: `${memPct}%`, backgroundColor: load(memPct) }]} />
          </View>
          <Txt variant="small" color={colors.subtle} style={{ fontSize: 10 }}>
            Memory {c.memMb} / {c.memLimitMb} MB
          </Txt>
        </View>
      )}
      {!!c.restarts && (
        <Txt variant="small" color="#F59A90" style={{ fontSize: 10 }}>
          Crashed {c.restarts} {c.restarts === 1 ? 'time' : 'times'}
        </Txt>
      )}
    </View>
  );
}

function Fact({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <View style={styles.fact}>
      <Txt variant="label" color={warn ? '#F59A90' : colors.white} style={{ fontSize: 12.5 }}>
        {value}
      </Txt>
      <Txt variant="small" color={colors.subtle} style={{ fontSize: 10.5 }}>
        {label}
      </Txt>
    </View>
  );
}

const EVENT_LOOK: Record<LiveEvent['kind'], { icon: IconName; color: string }> = {
  good: { icon: 'check', color: colors.green },
  bad: { icon: 'info', color: colors.red },
  info: { icon: 'clock', color: colors.violetDeep },
  deploy: { icon: 'refresh', color: colors.orangeDeep },
};

/** What just happened, in plain words. */
export function EventFeed({ events }: { events: LiveEvent[] }) {
  if (!events.length) return null;
  return (
    <View style={styles.card}>
      {events.slice(0, 7).map((e, i) => {
        const look = EVENT_LOOK[e.kind];
        return (
          <View key={`${i}-${e.at}`} style={styles.eventRow}>
            <Icon name={look.icon} size={15} color={look.color} />
            <Txt variant="small" style={{ flex: 1 }}>
              {e.text}
            </Txt>
            <Txt variant="small" color={colors.subtle} style={{ fontSize: 11 }}>
              {new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}

/** The graded check: peak traffic on a fixed window, then a verdict with reasons. */
export function CheckPanel({
  scenario,
  check,
  disabled,
  starting,
  now,
  onRun,
}: {
  scenario: DesignScenario;
  check: LiveCheck;
  disabled: boolean;
  starting: boolean;
  /** Time of the latest update, so progress moves without reading the clock while drawing. */
  now: number;
  onRun: () => void;
}) {
  const peak = scenario.traffic.find((t) => t.id === 'peak');
  if (check.status === 'running') {
    const elapsed = check.startedAt ? (now - check.startedAt) / 1000 : 0;
    const ratio = Math.min(1, elapsed / Math.max(1, check.seconds ?? 26));
    const phase = check.phase === 'warmup' ? 'Traffic is ramping up' : check.phase === 'measuring' ? 'Measuring every visit' : 'Waiting for the last visits to finish';
    return (
      <View style={[styles.card, { gap: 10 }]}>
        <View style={styles.between}>
          <Txt variant="h3">Check running</Txt>
          <ActivityIndicator color={colors.ink} />
        </View>
        <Txt variant="small" color={colors.muted}>
          {phase}. {peak?.perSecond} {scenario.people.many} a second, as at {peak?.clock}.
        </Txt>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${ratio * 100}%` }]} />
        </View>
      </View>
    );
  }
  const result = check.status === 'done' ? check.result : undefined;
  return (
    <View style={{ gap: 10 }}>
      {result && (
        <View style={[styles.card, { gap: 8, backgroundColor: result.passed ? colors.greenSoft : colors.redSoft }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name={result.passed ? 'check' : 'close'} size={18} color={result.passed ? colors.green : colors.red} strokeWidth={3} />
            <Txt variant="h3" color={result.passed ? colors.green : colors.red}>
              {result.passed ? 'Goal met' : 'Not yet'}
            </Txt>
          </View>
          <Txt variant="bodyStrong">{checkHeadline(scenario, result)}</Txt>
          <Txt variant="small" color={colors.muted}>
            {formatCount(result.total)} visits measured · {result.slow} slow · {result.failed} failed · {formatCost(result.costPerHour)}
          </Txt>
          {scenario.truth.map((metric) =>
            result.truth?.[metric.id] != null ? (
              <Txt key={metric.id} variant="small" color={metric.mustBeZero && result.truth[metric.id] > 0 ? colors.red : colors.muted}>
                {metric.label}: {metric.unit === 'rupees' ? `₹${formatCount(result.truth[metric.id])}` : formatCount(result.truth[metric.id])}
              </Txt>
            ) : null,
          )}
          {result.reasons.map((r) => (
            <Txt key={r} variant="small" color={colors.red}>
              • {r}
            </Txt>
          ))}
        </View>
      )}
      {check.status === 'failed' && (
        <Txt variant="small" color={colors.red}>
          {check.error}
        </Txt>
      )}
      <Button
        label={result ? 'Run the check again' : `Run the ${peak?.clock ?? 'peak'} check`}
        icon="target"
        variant="primary"
        loading={starting}
        disabled={disabled}
        onPress={onRun}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10, padding: space.lg, borderRadius: radii.lg, backgroundColor: colors.surface },
  dark: { gap: 10, padding: space.lg, borderRadius: radii.lg, backgroundColor: colors.charcoal },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  bootRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 30 },
  bootDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  urlBar: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 12, paddingRight: 6, paddingVertical: 6, borderRadius: radii.pill, backgroundColor: colors.surface },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.green },
  small: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radii.pill, backgroundColor: colors.white },
  qr: { alignItems: 'center', gap: 8, padding: space.lg, borderRadius: radii.lg, backgroundColor: colors.surface },
  levels: { flexDirection: 'row', gap: 8 },
  level: { flex: 1, gap: 2, padding: 10, borderRadius: radii.md, backgroundColor: colors.surface },
  levelOn: { backgroundColor: colors.violetDeep },
  levelPeak: { backgroundColor: colors.red },
  shareBar: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', backgroundColor: colors.slate },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
  swatch: { width: 8, height: 8, borderRadius: 2 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 64, gap: 1 },
  barCol: { flex: 1, height: '100%', justifyContent: 'flex-end', overflow: 'hidden', borderRadius: 1 },
  barDown: { backgroundColor: 'rgba(245,154,144,0.35)' },
  stats: { flexDirection: 'row', gap: 6 },
  stat: { flex: 1, padding: 8, borderRadius: 12, backgroundColor: colors.slate },
  crowdTile: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: colors.yellow },
  link: { width: 2, height: 10, backgroundColor: colors.slate },
  tierRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, alignSelf: 'stretch' },
  tile: { flexGrow: 1, flexBasis: '30%', minWidth: 104, maxWidth: 220, gap: 6, padding: 9, borderRadius: 12, backgroundColor: colors.slate },
  tileCrashed: { backgroundColor: '#5A2622', borderWidth: 1, borderColor: '#F59A90' },
  cpuTrack: { height: 5, borderRadius: 3, backgroundColor: colors.graphite, overflow: 'hidden' },
  cpuFill: { height: '100%', borderRadius: 3 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  fact: { flexGrow: 1, flexBasis: '30%', padding: 8, borderRadius: 12, backgroundColor: colors.graphite },
  truthRow: { flexDirection: 'row', gap: 8 },
  truthTile: { flex: 1, gap: 2, padding: 10, borderRadius: radii.md, backgroundColor: colors.surface },
  eventRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: colors.ink },
});
