import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Avatar, EmptyState, LoadingBlocks } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { ByteTip } from '@/components/companion/byte-tip';
import { ChoiceList } from '@/components/rca/choice-list';
import { EvidenceCard } from '@/components/rca/evidence-card';
import { RoundResult } from '@/components/rca/round-result';
import { useResource } from '@/hooks/use-resource';
import { rcaService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { RcaCase, RcaResult } from '@/types/rca';

type Phase = 'brief' | 'investigate' | 'diagnose' | 'scoring' | 'result';

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export default function RcaRoundScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: incident, loading } = useResource(() => rcaService.getCase(id), [id]);

  if (loading && !incident) {
    return (
      <Screen>
        <ScreenHeader icon="close" fallback="/rca" />
        <View style={{ height: space.lg }} />
        <LoadingBlocks />
      </Screen>
    );
  }
  if (!incident) {
    return (
      <Screen>
        <ScreenHeader icon="close" fallback="/rca" />
        <EmptyState icon="search" title="Incident not found" body="This incident is not available right now." action="Back to arena" onAction={() => router.replace('/rca')} />
      </Screen>
    );
  }
  return <RcaRound key={incident.id} incident={incident} />;
}

function RcaRound({ incident }: { incident: RcaCase }) {
  const { state, actions } = useAppStore();
  const firstClue = incident.evidence[0].id;
  const [phase, setPhase] = useState<Phase>('brief');
  const [remaining, setRemaining] = useState(incident.timeLimit);
  const [openId, setOpenId] = useState<string | null>(firstClue);
  const [viewed, setViewed] = useState<string[]>([firstClue]);
  const [pinned, setPinned] = useState<string[]>([]);
  const [causeId, setCauseId] = useState<string | null>(null);
  const [fixId, setFixId] = useState<string | null>(null);
  const [result, setResult] = useState<RcaResult | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Fixed when the screen opens, so saving the result can't turn this round into a replay.
  const [ranked] = useState(() => !state.rca.played[incident.id]);
  const [startRating] = useState(state.rca.rating);
  const { data: rivals } = useResource(() => rcaService.getRivals(startRating), [startRating]);

  const startedAt = useRef(0);
  const finishing = useRef(false);
  const finishRef = useRef<() => void>(() => {});

  const running = phase === 'investigate' || phase === 'diagnose';
  // Blocks back gestures and hardware back during a round, then asks before leaving.
  const disablePrevention = usePreventRemove(running, () => setLeaving(true));

  const finish = async (forfeited = false) => {
    if (finishing.current) return;
    finishing.current = true;
    setSubmitError(null);
    setPhase('scoring');
    const elapsed = Math.ceil((Date.now() - startedAt.current) / 1000);
    try {
      const graded = await rcaService.submit({
        caseId: incident.id,
        causeId,
        fixId,
        pinned,
        secondsUsed: Math.min(incident.timeLimit, elapsed),
        rating: startRating,
        ranked,
        forfeited,
      });
      actions.recordRcaResult(graded);
      if (forfeited) return;
      setResult(graded);
      setPhase('result');
    } catch (e) {
      if (forfeited) return;
      finishing.current = false;
      setSubmitError(e instanceof Error ? e.message : 'Could not submit. Try again.');
      setPhase('diagnose');
    }
  };

  // The timer outlives renders, so it calls the latest version of finish through a ref.
  useEffect(() => {
    finishRef.current = () => {
      void finish();
    };
  });

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      const left = Math.max(0, Math.ceil(incident.timeLimit - elapsed));
      setRemaining(left);
      if (left === 0) finishRef.current();
    };
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [running, incident.timeLimit]);

  const start = () => {
    startedAt.current = Date.now();
    setRemaining(incident.timeLimit);
    setPhase('investigate');
  };

  const toggleClue = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
    setViewed((list) => (list.includes(id) ? list : [...list, id]));
  };

  const togglePin = (id: string) => {
    setPinned((list) => {
      if (list.includes(id)) return list.filter((p) => p !== id);
      return list.length >= incident.pinLimit ? list : [...list, id];
    });
  };

  const close = () => {
    if (running) setLeaving(true);
    else goBack('/rca');
  };

  const confirmLeave = async () => {
    setLeaving(false);
    disablePrevention();
    if (ranked) await finish(true);
    else finishing.current = true;
    goBack('/rca');
  };

  if (phase === 'scoring') {
    return (
      <Screen scroll={false}>
        <View style={styles.center}>
          <Byte size={120} pose="point" mood="thinking" talking />
          <ActivityIndicator color={colors.orange} />
          <Txt variant="title">Checking your evidence…</Txt>
        </View>
      </Screen>
    );
  }

  if (phase === 'result' && result) {
    return (
      <Screen footer={<Button label="Back to arena" iconRight="arrowRight" onPress={() => goBack('/rca')} />}>
        <ScreenHeader icon="close" fallback="/rca" title="Round report" right={<View style={{ width: 46 }} />} />
        <RoundResult result={result} />
      </Screen>
    );
  }

  if (phase === 'brief') {
    return (
      <Screen footer={<Button label={ranked ? 'Start ranked round' : 'Start practice'} icon="play" variant="accent" onPress={start} />}>
        <ScreenHeader icon="close" fallback="/rca" title={ranked ? 'Ranked round' : 'Practice replay'} right={<View style={{ width: 46 }} />} />
        <View style={styles.page}>
          <View style={styles.pager}>
            <View style={styles.pagerHead}>
              <View style={styles.pagerDot} />
              <Txt variant="kicker" color="#FFB4AB">
                INCIDENT · {incident.service.toUpperCase()}
              </Txt>
            </View>
            <Txt variant="h1" color={colors.white} style={{ fontSize: 24, lineHeight: 30 }}>
              {incident.title}
            </Txt>
            <Txt variant="body" color="#D8D7DE">
              {incident.summary}
            </Txt>
            <View style={styles.impact}>
              <Icon name="info" size={15} color={colors.ink} />
              <Txt variant="label" style={{ flexShrink: 1 }}>
                {incident.impact}
              </Txt>
            </View>
          </View>

          <View style={styles.facts}>
            <Fact label="Time" value={clock(incident.timeLimit)} />
            <Fact label="Clues" value={String(incident.evidence.length)} />
            <Fact label="Pins" value={`Up to ${incident.pinLimit}`} />
            <Fact label="Level" value={incident.difficulty} />
          </View>

          <View style={{ gap: space.sm }}>
            <Txt variant="h3">Your lobby</Txt>
            <View style={styles.lobby}>
              <View style={styles.player}>
                <Avatar name={state.profile.name} avatar={state.profile.avatar} size={32} />
                <Txt variant="bodyStrong" style={{ flex: 1 }}>
                  You
                </Txt>
                <Txt variant="label" color={colors.muted}>
                  {startRating}
                </Txt>
              </View>
              {rivals?.map((r) => (
                <View key={r.id} style={styles.player}>
                  <View style={styles.bot}>
                    <Icon name="cpu" size={17} color={colors.white} />
                  </View>
                  <Txt variant="bodyStrong" style={{ flex: 1 }}>
                    {r.name}
                  </Txt>
                  <View style={styles.botTag}>
                    <Txt variant="kicker" color={colors.muted}>
                      BOT
                    </Txt>
                  </View>
                  <Txt variant="label" color={colors.muted}>
                    {r.rating}
                  </Txt>
                </View>
              ))}
            </View>
          </View>

          <Txt variant="small" color={colors.muted}>
            {ranked
              ? 'The timer starts when you press Start. Leaving early counts as a forfeit.'
              : 'You have already played this incident, so this replay will not change your rating or rewards.'}
          </Txt>
        </View>
      </Screen>
    );
  }

  const urgent = remaining <= 30;
  const canSubmit = !!causeId && !!fixId && pinned.length > 0;

  return (
    <View style={{ flex: 1 }}>
      <Screen
        scroll={false}
        footer={
          phase === 'investigate' ? (
            <Button
              label={pinned.length ? `Diagnose with ${pinned.length} ${pinned.length === 1 ? 'clue' : 'clues'}` : 'Pin a clue to continue'}
              iconRight="arrowRight"
              disabled={!pinned.length}
              onPress={() => setPhase('diagnose')}
            />
          ) : (
            <>
              <Button label="Submit diagnosis" icon="check" variant="accent" disabled={!canSubmit} onPress={() => void finish()} />
              <Button label="Back to clues" variant="secondary" size="md" onPress={() => setPhase('investigate')} />
            </>
          )
        }>
        <ScreenHeader
          icon="close"
          onBack={close}
          title={phase === 'investigate' ? 'Investigate' : 'Diagnose'}
          right={
            <View
              accessibilityLabel={`${remaining} seconds left`}
              style={[styles.timer, urgent && { backgroundColor: colors.red }]}>
              <Icon name="clock" size={14} color={colors.white} />
              <Txt variant="label" color={colors.white} style={styles.timerText}>
                {clock(remaining)}
              </Txt>
            </View>
          }
        />
        <View style={styles.hud}>
          <ProgressBar ratio={remaining / incident.timeLimit} color={urgent ? colors.red : colors.orange} height={5} />
          <Txt variant="small" color={colors.muted}>
            {pinned.length} of {incident.pinLimit} pins used · {viewed.length} of {incident.evidence.length} clues read
          </Txt>
        </View>

        {phase === 'investigate' ? (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {incident.evidence.map((clue) => (
              <EvidenceCard
                key={clue.id}
                evidence={clue}
                open={openId === clue.id}
                viewed={viewed.includes(clue.id)}
                pinned={pinned.includes(clue.id)}
                pinsFull={pinned.length >= incident.pinLimit}
                onToggle={() => toggleClue(clue.id)}
                onPin={() => togglePin(clue.id)}
              />
            ))}
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.diagnose} showsVerticalScrollIndicator={false}>
            <View style={styles.proof}>
              <Txt variant="kicker" color={colors.muted}>
                YOUR PROOF
              </Txt>
              <View style={styles.proofChips}>
                {incident.evidence
                  .filter((clue) => pinned.includes(clue.id))
                  .map((clue) => (
                    <View key={clue.id} style={styles.proofChip}>
                      <Icon name="check" size={12} color={colors.ink} strokeWidth={3} />
                      <Txt variant="small" numberOfLines={1}>
                        {clue.title}
                      </Txt>
                    </View>
                  ))}
              </View>
            </View>
            <ByteTip tip={{ line: 'Pick the cause your proof supports, then the fix that stops it coming back. Do not guess: wrong proof costs points.', pose: 'point', mood: 'thinking' }} />
            {submitError && (
              <Txt variant="small" color={colors.red}>
                {submitError}
              </Txt>
            )}
            <ChoiceList title="What is the root cause?" hint="Look for why it broke, not only what broke." choices={incident.causes} selected={causeId} onSelect={setCauseId} />
            <ChoiceList title="What is the best fix?" hint="Choose the fix that stops it from coming back." choices={incident.fixes} selected={fixId} onSelect={setFixId} />
          </ScrollView>
        )}
      </Screen>

      <Modal visible={leaving} transparent animationType="fade" onRequestClose={() => setLeaving(false)}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setLeaving(false)} accessibilityLabel="Keep investigating" />
          <View style={styles.sheet}>
            <Txt variant="h2">{ranked ? 'Forfeit this round?' : 'Leave practice?'}</Txt>
            <Txt variant="body" color={colors.muted}>
              {ranked
                ? 'You have seen the clues, so leaving counts as a loss. You will score 0 and lose rating.'
                : 'This replay is not ranked, so nothing will change.'}
            </Txt>
            <View style={{ gap: space.sm, marginTop: space.sm }}>
              <Button label="Keep investigating" onPress={() => setLeaving(false)} />
              <Button label={ranked ? 'Forfeit round' : 'Leave'} variant="secondary" onPress={() => void confirmLeave()} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Txt variant="title" numberOfLines={1}>
        {value}
      </Txt>
      <Txt variant="small" color={colors.muted} style={{ fontSize: 11 }}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  pager: { padding: space.xl, gap: 10, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  pagerHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pagerDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.alert },
  impact: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: colors.orange,
  },
  facts: { flexDirection: 'row', gap: 6 },
  fact: { flex: 1, alignItems: 'center', gap: 1, paddingVertical: 10, paddingHorizontal: 2, borderRadius: 14, backgroundColor: colors.surface },
  lobby: { padding: 6, gap: 2, borderRadius: radii.lg, backgroundColor: colors.surface },
  player: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8 },
  bot: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.slate, alignItems: 'center', justifyContent: 'center' },
  botTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.surfaceAlt },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 18,
    backgroundColor: colors.charcoal,
  },
  timerText: { fontVariant: ['tabular-nums'] },
  hud: { paddingHorizontal: space.gutter, paddingTop: space.sm, paddingBottom: space.sm, gap: 6 },
  scroll: { paddingHorizontal: space.gutter, paddingBottom: space.lg, gap: space.sm },
  diagnose: { paddingHorizontal: space.gutter, paddingBottom: space.lg, gap: space.xl },
  proof: { padding: 12, gap: 8, borderRadius: radii.md, backgroundColor: colors.yellowSoft },
  proofChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  proofChip: { flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: '100%', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: colors.white },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(13,13,15,0.55)' },
  sheet: { padding: space.xl, paddingBottom: space.xxl, gap: space.sm, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: colors.white },
});
