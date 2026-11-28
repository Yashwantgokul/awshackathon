import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EmptyState, LoadingBlocks } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { ByteTip } from '@/components/companion/byte-tip';
import { Byte } from '@/components/companion/byte';
import { Architecture } from '@/components/design/architecture';
import { DecisionPicker } from '@/components/design/decision-picker';
import { RunProgress } from '@/components/design/run-progress';
import { RunReport } from '@/components/design/run-report';
import { defaultDecisions, designCost, isDecisionActive } from '@/data/design-scenarios';
import { useResource } from '@/hooks/use-resource';
import { designLabService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { DesignDecisions, DesignResult, DesignRunState, DesignRunTicket, DesignScenario } from '@/types/design';
import { formatCost, formatMs } from '@/utils/design';

type Phase = 'build' | 'running' | 'report';

const POLL_MS = 1000;
const MAX_POLL_FAILURES = 6;

export default function DesignBenchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: scenarios, loading } = useResource(() => designLabService.listScenarios(), []);
  const scenario = scenarios?.find((s) => s.id === id);

  if (loading && !scenarios) {
    return (
      <Screen>
        <ScreenHeader fallback="/design" />
        <View style={{ height: space.lg }} />
        <LoadingBlocks />
      </Screen>
    );
  }
  if (!scenario) {
    return (
      <Screen>
        <ScreenHeader fallback="/design" />
        <EmptyState icon="layers" title="Scenario not found" body="This scenario is not available right now." action="Back to the lab" onAction={() => router.replace('/design')} />
      </Screen>
    );
  }
  return <DesignBench key={scenario.id} scenario={scenario} />;
}

function DesignBench({ scenario }: { scenario: DesignScenario }) {
  const { state, actions } = useAppStore();
  const history = state.design.runs[scenario.id] ?? [];
  const [decisions, setDecisions] = useState<DesignDecisions>(() => history[0]?.decisions ?? defaultDecisions(scenario));
  const [phase, setPhase] = useState<Phase>('build');
  const [starting, setStarting] = useState(false);
  const [ticket, setTicket] = useState<DesignRunTicket | null>(null);
  const [run, setRun] = useState<DesignRunState | null>(null);
  const [report, setReport] = useState<DesignResult | null>(null);
  const [rewarded, setRewarded] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const activeTicket = useRef<DesignRunTicket | null>(null);

  // Leaving the screen stops the run, so no containers keep running unattended.
  useEffect(
    () => () => {
      if (activeTicket.current) void designLabService.cancelRun(activeTicket.current);
    },
    [],
  );

  const passedBefore = !!state.design.passed[scenario.id];

  useEffect(() => {
    if (!ticket) return;
    let stopped = false;
    let failures = 0;
    const finish = () => {
      stopped = true;
      activeTicket.current = null;
      setTicket(null);
    };
    const poll = async () => {
      try {
        const latest = await designLabService.getRun(ticket);
        if (stopped) return;
        failures = 0;
        setRun(latest);
        if (latest.status === 'done' && latest.result) {
          finish();
          setRewarded(latest.result.passed && !passedBefore);
          actions.recordDesignRun(latest.result, { title: scenario.title, xp: scenario.xp, coins: scenario.coins });
          setReport(latest.result);
          setPhase('report');
        } else if (latest.status === 'failed' || latest.status === 'cancelled') {
          finish();
          setProblem(latest.status === 'failed' ? (latest.error ?? 'The run failed. Try again.') : null);
          setPhase('build');
        }
      } catch (e) {
        if (stopped) return;
        failures += 1;
        if (failures >= MAX_POLL_FAILURES) {
          finish();
          setProblem(e instanceof Error ? e.message : 'Lost contact with the test bench.');
          setPhase('build');
        }
      }
    };
    const timer = setInterval(() => void poll(), POLL_MS);
    void poll();
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [ticket, actions, scenario, passedBefore]);

  const deploy = async () => {
    setStarting(true);
    setProblem(null);
    try {
      const created = await designLabService.startRun(scenario.id, decisions, state.hunt.studentKey);
      activeTicket.current = created;
      setRun(null);
      setTicket(created);
      setPhase('running');
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'Could not start the run.');
    } finally {
      setStarting(false);
    }
  };

  const cancel = () => {
    const current = activeTicket.current;
    activeTicket.current = null;
    setTicket(null);
    setPhase('build');
    if (current) void designLabService.cancelRun(current);
  };

  if (phase === 'running') {
    return (
      <Screen footer={<Button label="Cancel run" variant="secondary" onPress={cancel} />}>
        <ScreenHeader title={scenario.title} onBack={() => { cancel(); goBack('/design'); }} icon="close" right={<View style={{ width: 46 }} />} />
        <RunProgress run={run} scenario={scenario} />
      </Screen>
    );
  }

  if (phase === 'report' && report) {
    return (
      <Screen footer={<Button label="Change the design" icon="refresh" variant="accent" onPress={() => { setReport(null); setPhase('build'); }} />}>
        <ScreenHeader title="Load test report" fallback="/design" right={<View style={{ width: 46 }} />} />
        <RunReport scenario={scenario} result={report} previous={history.filter((r) => r.runId !== report.runId)} rewarded={rewarded} />
      </Screen>
    );
  }

  const cost = designCost(scenario, decisions);
  const overBudget = cost > scenario.budgetPerHour;

  return (
    <Screen
      footer={
        <>
          <View style={styles.costRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={styles.between}>
                <Txt variant="label">Estimated cost</Txt>
                <Txt variant="label" color={overBudget ? colors.red : colors.ink}>
                  {formatCost(cost)} / {formatCost(scenario.budgetPerHour)}
                </Txt>
              </View>
              <ProgressBar ratio={cost / scenario.budgetPerHour} color={overBudget ? colors.red : colors.green} height={6} label="Budget used" />
            </View>
          </View>
          <Button label="Deploy and load test" icon="play" variant="accent" loading={starting} disabled={!designLabService.available} onPress={() => void deploy()} />
        </>
      }>
      <ScreenHeader title={scenario.title} fallback="/design" right={<View style={{ width: 46 }} />} />
      <View style={styles.page}>
        <View style={styles.brief}>
          <View style={styles.briefTop}>
            <View style={{ flex: 1, gap: 4 }}>
              <Txt variant="kicker" color={colors.orangeSoft}>
                {scenario.difficulty.toUpperCase()} · {scenario.tagline.toUpperCase()}
              </Txt>
              <Txt variant="body" color="#E7E6EE">
                {scenario.brief}
              </Txt>
            </View>
            <Byte size={84} pose="point" mood="thinking" />
          </View>
          <View style={styles.targets}>
            <Target label="Traffic" value={`${scenario.load.rate}/s`} />
            <Target label="p95 under" value={formatMs(scenario.target.p95Ms)} />
            <Target label="Errors" value={`≤ ${scenario.target.errorPct}%`} />
            {scenario.target.backlogPct !== undefined && <Target label="Backlog" value={`≤ ${scenario.target.backlogPct}%`} />}
          </View>
          <Txt variant="small" color={colors.subtle}>
            {scenario.load.mix}
          </Txt>
        </View>

        {!designLabService.available && (
          <View style={styles.signIn}>
            <Icon name="info" size={18} color={colors.orangeDeep} />
            <Txt variant="small" style={{ flex: 1 }}>
              Deploying runs real infrastructure on AWS, so you need to sign in with Google first. You can still explore the choices below.
            </Txt>
          </View>
        )}

        {problem && (
          <View style={styles.problem}>
            <Icon name="info" size={18} color={colors.red} />
            <Txt variant="small" style={{ flex: 1 }}>
              {problem}
            </Txt>
          </View>
        )}

        <View style={{ gap: space.sm }}>
          <Txt variant="h3">What will be deployed</Txt>
          <Architecture scenario={scenario} decisions={decisions} />
        </View>

        {scenario.decisions
          .filter((decision) => isDecisionActive(decision, decisions))
          .map((decision) => (
            <DecisionPicker
              key={decision.id}
              decision={decision}
              value={decisions[decision.id]}
              onChange={(option) => setDecisions((current) => ({ ...current, [decision.id]: option }))}
            />
          ))}

        <ByteTip
          tip={{
            line: overBudget
              ? 'This design costs more than the budget. Try fewer servers, or drop something you do not need.'
              : 'Change one thing at a time, then run again. That is how you see what really moved the p95.',
            pose: overBudget ? 'point' : 'wave',
            mood: overBudget ? 'surprised' : 'happy',
          }}
        />

        {history.length > 0 && (
          <View style={{ gap: space.sm }}>
            <Txt variant="h3">Your runs</Txt>
            <View style={styles.history}>
              {history.slice(0, 5).map((r, i) => (
                <View key={r.runId} style={styles.historyRow}>
                  <View style={[styles.dot, { backgroundColor: r.passed ? colors.green : colors.red }]} />
                  <Txt variant="label" style={{ flex: 1 }}>
                    Run {history.length - i}
                  </Txt>
                  <Txt variant="small" color={colors.muted}>
                    p95 {formatMs(r.p95Ms)} · {r.errorPct}% errors
                  </Txt>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
}

function Target({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.target}>
      <Txt variant="title" color={colors.white} numberOfLines={1}>
        {value}
      </Txt>
      <Txt variant="small" color={colors.subtle} style={{ fontSize: 10.5 }} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.xl },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  brief: { gap: 10, padding: space.lg, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  briefTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  signIn: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.peach },
  targets: { flexDirection: 'row', gap: 6 },
  target: { flex: 1, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 2, borderRadius: 12, backgroundColor: colors.slate },
  problem: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.redSoft },
  costRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  history: { gap: 8, padding: 12, borderRadius: radii.md, backgroundColor: colors.surface },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5 },
});
