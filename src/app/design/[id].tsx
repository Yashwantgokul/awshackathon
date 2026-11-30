import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Toast, useToast } from '@/components/common/toast';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { DecisionPicker } from '@/components/design/decision-picker';
import { LiveFrame } from '@/components/design/live-frame';
import { BootSteps, CheckPanel, EventFeed, LiveLink, LivePulse, LiveSystem, TrafficControl, TruthStrip } from '@/components/design/live-panels';
import { designCost, isDecisionActive, liveScenario } from '@/data/design-scenarios';
import { designLabService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { DesignDecisions, DesignScenario, LiveState, LiveTicket, TrafficLevel } from '@/types/design';
import { formatCost } from '@/utils/design';

const MAX_POLL_FAILURES = 8;

export default function LiveDesignScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scenario = liveScenario(id ?? '');
  if (!scenario || scenario.status !== 'live') {
    return (
      <Screen>
        <ScreenHeader fallback="/design" />
        <EmptyState icon="layers" title="Coming soon" body="This scenario is not live yet." action="Back to the lab" onAction={() => router.replace('/design')} />
      </Screen>
    );
  }
  return <LiveLab key={scenario.id} scenario={scenario} />;
}

function LiveLab({ scenario }: { scenario: DesignScenario }) {
  const { state, actions } = useAppStore();
  const [ticket, setTicket] = useState<LiveTicket | null>(null);
  const [live, setLive] = useState<LiveState | null>(null);
  const [draft, setDraft] = useState<DesignDecisions | null>(null);
  const [busy, setBusy] = useState<null | 'start' | 'deploy' | 'traffic' | 'check'>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [frameKey, setFrameKey] = useState(0);
  const [tab, setTab] = useState<'live' | 'design' | 'check'>('live');
  const [hood, setHood] = useState(false);
  const [now, setNow] = useState(0);
  const { message, show } = useToast();
  const ticketRef = useRef<LiveTicket | null>(null);
  const recorded = useRef<number | null>(null);

  // Leaving the screen shuts the system down, so no servers keep running unattended.
  useEffect(
    () => () => {
      if (ticketRef.current) void designLabService.stop(ticketRef.current);
    },
    [],
  );

  const onState = useCallback(
    (next: LiveState) => {
      setLive(next);
      setNow(Date.now());
      setDraft((current) => current ?? next.decisions);
      const result = next.check.status === 'done' ? next.check.result : undefined;
      if (result && recorded.current !== result.at) {
        recorded.current = result.at;
        const firstPass = result.passed && !state.design.passed?.[scenario.id];
        actions.recordDesignCheck(result, { title: scenario.title, xp: scenario.xp, coins: scenario.coins });
        if (firstPass) show(`Goal met! +${scenario.xp} XP, +${scenario.coins} coins`);
      }
    },
    [actions, scenario, show, state.design.passed],
  );

  useEffect(() => {
    if (!ticket) return;
    let stopped = false;
    let failures = 0;
    const poll = async () => {
      try {
        const next = await designLabService.state(ticket);
        if (stopped) return;
        failures = 0;
        onState(next);
      } catch (e) {
        if (stopped) return;
        failures += 1;
        if (failures >= MAX_POLL_FAILURES) {
          setProblem(e instanceof Error ? e.message : 'Lost contact with your live system.');
          setLive((current) => (current ? { ...current, status: 'ended' } : current));
          ticketRef.current = null;
          setTicket(null);
        }
      }
    };
    const timer = setInterval(() => void poll(), designLabService.pollMs);
    void poll();
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [ticket, onState]);

  const run = async (kind: NonNullable<typeof busy>, task: () => Promise<LiveState | void>) => {
    setBusy(kind);
    setProblem(null);
    try {
      const next = await task();
      if (next) onState(next);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(null);
    }
  };

  const start = () =>
    run('start', async () => {
      const created = await designLabService.start(scenario.id, state.hunt.studentKey);
      ticketRef.current = created;
      setDraft(null);
      setLive(null);
      setTicket(created);
    });

  const stop = () => {
    const current = ticketRef.current;
    ticketRef.current = null;
    setTicket(null);
    setLive(null);
    setDraft(null);
    if (current) void designLabService.stop(current);
  };

  // ---- Before the system exists: the story.
  if (!ticket && !live) {
    return (
      <Screen>
        <ScreenHeader title={scenario.title} fallback="/design" right={<View style={{ width: 46 }} />} />
        <View style={styles.page}>
          <Story scenario={scenario} />
          {problem && <Problem text={problem} />}
          {!designLabService.available && (
            <View style={styles.warning}>
              <Icon name="info" size={18} color={colors.orangeDeep} />
              <Txt variant="small" style={{ flex: 1 }}>
                This lab runs real servers on AWS, so sign in with Google to use it.
              </Txt>
            </View>
          )}
          <Button label="Start my live system" icon="play" variant="accent" loading={busy === 'start'} disabled={!designLabService.available} onPress={() => void start()} />
          <Txt variant="small" color={colors.muted} align="center">
            Real servers start for you and stay up for about 25 minutes. Leaving this screen shuts them down.
          </Txt>
        </View>
      </Screen>
    );
  }

  // ---- Ended, failed or lost.
  if (!live || live.status === 'ended' || live.status === 'failed') {
    const starting = !live && !!ticket;
    return (
      <Screen>
        <ScreenHeader title={scenario.title} onBack={() => { stop(); goBack('/design'); }} right={<View style={{ width: 46 }} />} />
        <View style={styles.page}>
          {starting ? (
            <Txt variant="body" color={colors.muted}>
              Reaching the test bench…
            </Txt>
          ) : (
            <>
              <EmptyState
                icon="power"
                title={live?.status === 'failed' ? 'Your system could not start' : 'Your live system has stopped'}
                body={live?.error ?? problem ?? 'Systems stop after 25 minutes, or when nobody is watching them. Start a fresh one any time.'}
                action="Start again"
                onAction={() => {
                  stop();
                  void start();
                }}
              />
            </>
          )}
        </View>
      </Screen>
    );
  }

  // ---- Starting up.
  if (live.status === 'starting') {
    return (
      <Screen>
        <ScreenHeader title={scenario.title} onBack={() => { stop(); goBack('/design'); }} icon="close" right={<View style={{ width: 46 }} />} />
        <View style={styles.page}>
          <View style={{ gap: 4 }}>
            <Txt variant="h2">Starting your system</Txt>
            <Txt variant="small" color={colors.muted}>
              These are real containers on a private network, not a simulation. It takes about half a minute.
            </Txt>
          </View>
          <BootSteps steps={live.steps} />
          <Txt variant="small" color={colors.muted}>
            {scenario.role}
          </Txt>
        </View>
      </Screen>
    );
  }

  // ---- Live.
  const decisions = draft ?? live.decisions;
  const changed = JSON.stringify(decisions) !== JSON.stringify(live.decisions);
  const cost = designCost(scenario, decisions);
  const overBudget = cost > scenario.budgetPerHour;
  const checking = live.check.status === 'running';
  const updating = live.status === 'updating';
  const url = designLabService.liveUrl(live);
  const minutesLeft = Math.max(0, Math.round((live.expiresAt - now) / 60000));

  const changes = scenario.decisions.filter((d) => isDecisionActive(d, decisions) && decisions[d.id] !== live.decisions[d.id]).length;
  const deploy = () => void run('deploy', () => designLabService.apply(ticket!, decisions));
  const deployBar =
    changed || updating ? (
      <View style={styles.deployBar}>
        <View style={{ flex: 1 }}>
          <Txt variant="label">{updating ? 'Deploying to your live system…' : `${changes} ${changes === 1 ? 'change' : 'changes'} not deployed yet`}</Txt>
          <Txt variant="small" color={colors.muted}>
            {updating ? 'Same link, new design in a few seconds.' : 'Nothing changes on your live site until you deploy.'}
          </Txt>
        </View>
        <Button label={updating ? 'Deploying' : 'Deploy'} icon="refresh" variant="accent" size="md" loading={busy === 'deploy' || updating} disabled={updating || checking} onPress={deploy} />
      </View>
    ) : undefined;

  return (
    <Screen footer={deployBar}>
      <ScreenHeader title={scenario.title} onBack={() => { stop(); goBack('/design'); }} right={<View style={{ width: 46 }} />} />
      <View style={styles.page}>
        <View style={styles.statusRow}>
          <View style={[styles.badge, { backgroundColor: updating ? colors.yellowSoft : colors.greenSoft }]}>
            <View style={[styles.pulseDot, { backgroundColor: updating ? colors.orangeDeep : colors.green }]} />
            <Txt variant="kicker" color={updating ? '#8A6A12' : colors.green}>
              {updating ? 'DEPLOYING' : checking ? 'CHECK RUNNING' : 'LIVE'}
            </Txt>
          </View>
          <Txt variant="small" color={colors.muted} style={{ flex: 1 }}>
            Stops in about {minutesLeft} min
          </Txt>
          <Pressable accessibilityRole="button" accessibilityLabel="Stop my system" onPress={stop} style={styles.stop}>
            <Icon name="power" size={14} color={colors.red} />
            <Txt variant="label" color={colors.red} style={{ fontSize: 12 }}>
              Stop
            </Txt>
          </Pressable>
        </View>

        {problem && <Problem text={problem} />}

        <View style={styles.tabs} accessibilityRole="tablist">
          {([
            ['live', 'Live site'],
            ['design', 'Design'],
            ['check', 'Check'],
          ] as const).map(([key, label]) => (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === key }}
              onPress={() => setTab(key)}
              style={[styles.tab, tab === key && styles.tabOn]}>
              <Txt variant="label" color={tab === key ? colors.white : colors.ink}>
                {label}
              </Txt>
              {key === 'design' && changed && <View style={styles.dot} />}
            </Pressable>
          ))}
        </View>

        {tab === 'live' && (
          <>
            <Section title="Your site" note={scenario.siteHint}>
              <LiveLink url={url} />
              <View style={styles.frame}>
                <LiveFrame url={url} reloadKey={frameKey} />
              </View>
              <Pressable accessibilityRole="button" onPress={() => setFrameKey((k) => k + 1)} style={styles.reload}>
                <Icon name="refresh" size={14} color={colors.muted} />
                <Txt variant="small" color={colors.muted}>
                  Reload the site
                </Txt>
              </Pressable>
            </Section>

            <Section title="Right now">
              <LivePulse scenario={scenario} state={live} />
              <TruthStrip scenario={scenario} truth={live.truth} />
            </Section>

            <Section title="Crowd" note={checking ? 'The check controls the crowd until it finishes.' : `How many ${scenario.people.many} arrive each second.`}>
              <TrafficControl
                scenario={scenario}
                level={live.level}
                disabled={checking || busy === 'traffic'}
                onChange={(level: TrafficLevel) => void run('traffic', () => designLabService.traffic(ticket!, level))}
              />
            </Section>

            <Pressable accessibilityRole="button" accessibilityState={{ expanded: hood }} onPress={() => setHood((v) => !v)} style={styles.hood}>
              <Txt variant="label" style={{ flex: 1 }}>
                Under the hood: servers and events
              </Txt>
              <View style={{ transform: [{ rotate: hood ? '180deg' : '0deg' }] }}>
                <Icon name="chevronDown" size={16} color={colors.ink} strokeWidth={2.2} />
              </View>
            </Pressable>
            {hood && (
              <>
                <Section title="Your system" note="Every number is measured from the real containers.">
                  <LiveSystem state={live} people={scenario.people.many} />
                </Section>
                <Section title="What is happening">
                  <EventFeed events={live.events} />
                </Section>
              </>
            )}
          </>
        )}

        {tab === 'design' && (
          <>
            <View style={styles.costCard}>
              <View style={styles.between}>
                <Txt variant="label">Cost per hour</Txt>
                <Txt variant="label" color={overBudget ? colors.red : colors.ink}>
                  {formatCost(cost)} of {formatCost(scenario.budgetPerHour)}
                </Txt>
              </View>
              <ProgressBar ratio={Math.min(1, cost / scenario.budgetPerHour)} color={overBudget ? colors.red : colors.green} height={6} label="Budget used" />
              <Txt variant="small" color={overBudget ? colors.red : colors.muted}>
                {overBudget ? 'Over budget. Remove something you do not need.' : 'Change one thing at a time, then deploy. You will see what really helped.'}
              </Txt>
            </View>
            {scenario.decisions
              .filter((d) => isDecisionActive(d, decisions))
              .map((d) => (
                <DecisionPicker
                  key={d.id}
                  decision={d}
                  value={decisions[d.id]}
                  live={live.decisions[d.id]}
                  onChange={(option) => setDraft({ ...decisions, [d.id]: option })}
                />
              ))}
            {changed && !updating && (
              <Pressable onPress={() => setDraft(live.decisions)} style={styles.reload}>
                <Icon name="undo" size={14} color={colors.muted} />
                <Txt variant="small" color={colors.muted}>
                  Undo my changes
                </Txt>
              </Pressable>
            )}
          </>
        )}

        {tab === 'check' && (
          <>
            <View style={styles.goal}>
              <Icon name="target" size={18} color={colors.violetDeep} />
              <Txt variant="small" style={{ flex: 1 }}>
                <Txt variant="label">Goal: </Txt>
                {scenario.goal.text}
              </Txt>
            </View>
            <CheckPanel
              scenario={scenario}
              check={live.check}
              starting={busy === 'check'}
              now={now}
              disabled={checking || updating || changed}
              onRun={() => void run('check', () => designLabService.check(ticket!))}
            />
            {changed && (
              <Txt variant="small" color={colors.muted}>
                Deploy your changes first, so the check tests the design you chose.
              </Txt>
            )}
            {live.check.status === 'done' && live.check.result?.passed && <PeakBanner scenario={scenario} />}
          </>
        )}
      </View>
      <Toast message={message} />
    </Screen>
  );
}

function Story({ scenario }: { scenario: DesignScenario }) {
  const [more, setMore] = useState(false);
  const steps = ['Start it', 'Add a crowd', 'Fix the design', 'Run the check'];
  return (
    <View style={{ gap: space.md }}>
      <View style={styles.story}>
        <View style={styles.storyTop}>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt variant="kicker" color={colors.orangeSoft}>
              {scenario.org.toUpperCase()}
            </Txt>
            <Txt variant="h2" color={colors.white}>
              {scenario.moment}
            </Txt>
          </View>
          <Byte size={84} pose="point" mood="thinking" />
        </View>
      </View>

      <View style={styles.goal}>
        <Icon name="target" size={18} color={colors.violetDeep} />
        <Txt variant="small" style={{ flex: 1 }}>
          <Txt variant="label">Your goal: </Txt>
          {scenario.goal.text}
        </Txt>
      </View>

      <View style={styles.stepsRow}>
        {steps.map((step, i) => (
          <View key={step} style={styles.stepItem}>
            <View style={styles.howNum}>
              <Txt variant="label" color={colors.white} style={{ fontSize: 12 }}>
                {i + 1}
              </Txt>
            </View>
            <Txt variant="small" align="center" style={{ fontSize: 11.5 }}>
              {step}
            </Txt>
          </View>
        ))}
      </View>

      <Pressable accessibilityRole="button" accessibilityState={{ expanded: more }} onPress={() => setMore((v) => !v)} style={styles.hood}>
        <Txt variant="label" style={{ flex: 1 }}>
          The full story
        </Txt>
        <View style={{ transform: [{ rotate: more ? '180deg' : '0deg' }] }}>
          <Icon name="chevronDown" size={16} color={colors.ink} strokeWidth={2.2} />
        </View>
      </Pressable>
      {more && (
        <View style={{ gap: 8 }}>
          <Txt variant="body">{scenario.brief}</Txt>
          <View style={styles.role}>
            <Icon name="user" size={16} color={colors.ink} />
            <Txt variant="small" style={{ flex: 1 }}>
              {scenario.role}
            </Txt>
          </View>
        </View>
      )}
    </View>
  );
}

/** After a passing check: the way to the shareable "Survived the peak" card. */
function PeakBanner({ scenario }: { scenario: DesignScenario }) {
  const peak = scenario.traffic.find((t) => t.id === 'peak');
  return (
    <View style={styles.peak}>
      <View style={styles.storyTop}>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt variant="kicker" color="#7FD1A3">
            SURVIVED THE PEAK
          </Txt>
          <Txt variant="h3" color={colors.white}>
            You kept it running at {peak?.clock ?? 'peak time'}.
          </Txt>
          <Txt variant="small" color="#D8D7DE">
            Get a card with your real before-and-after numbers to share. Your system keeps running while you look.
          </Txt>
        </View>
        <Byte size={72} pose="wave" mood="happy" />
      </View>
      <Button
        label="Get my peak card"
        icon="trophy"
        variant="accent"
        size="md"
        onPress={() => router.push({ pathname: '/peak-card', params: { scenario: scenario.id } })}
      />
    </View>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ gap: 2 }}>
        <Txt variant="h3">{title}</Txt>
        {note && (
          <Txt variant="small" color={colors.muted}>
            {note}
          </Txt>
        )}
      </View>
      {children}
    </View>
  );
}

function Problem({ text }: { text: string }) {
  return (
    <View style={styles.problem}>
      <Icon name="info" size={18} color={colors.red} />
      <Txt variant="small" style={{ flex: 1 }}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', padding: 4, gap: 4, borderRadius: 16, backgroundColor: colors.surface },
  tab: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 },
  tabOn: { backgroundColor: colors.charcoal },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.orange },
  hood: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52, paddingHorizontal: 14, borderRadius: radii.md, backgroundColor: colors.surface },
  costCard: { gap: 8, padding: 14, borderRadius: radii.lg, backgroundColor: colors.surface },
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, paddingBottom: space.xxl, gap: space.xl },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  story: { gap: 10, padding: space.lg, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  role: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: radii.md, backgroundColor: colors.yellow },
  goal: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.lilacSoft },
  storyTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepsRow: { flexDirection: 'row', gap: 6, padding: 10, borderRadius: radii.md, backgroundColor: colors.surface },
  stepItem: { flex: 1, alignItems: 'center', gap: 4 },
  howNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  warning: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.peach },
  problem: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.redSoft },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radii.pill },
  pulseDot: { width: 7, height: 7, borderRadius: 4 },
  stop: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: radii.pill, backgroundColor: colors.redSoft },
  frame: { height: 400, borderRadius: radii.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.hairline, backgroundColor: colors.white },
  reload: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 },
  peak: { gap: 12, padding: space.lg, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  deployBar: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radii.lg, backgroundColor: colors.yellowSoft },
});
