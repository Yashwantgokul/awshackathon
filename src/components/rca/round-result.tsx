import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/common/bits';
import { Icon, type IconName } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { Coin, RankCrest, StatIcon } from '@/components/game/game-icon';
import { RCA_MAX_SCORE, RCA_POINTS, rcaTierFor } from '@/data/rca-tiers';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { RcaEvidenceVerdict, RcaResult } from '@/types/rca';

const PLACES = ['1st', '2nd', '3rd', '4th'];

function headline(r: RcaResult) {
  if (r.passed && r.placement === 1) return { title: 'Incident solved. You won!', body: 'Right cause, backed by proof.' };
  if (r.passed) return { title: 'Incident solved', body: 'Good investigation. A sharper one could take first place.' };
  if (r.causeVerdict === 'root') return { title: 'Right cause, weak proof', body: 'Pin the clues that prove it to earn the full score.' };
  if (r.causeVerdict === 'symptom') return { title: 'You found the symptom', body: 'That is what broke. Keep asking why it broke.' };
  if (r.causeVerdict === 'none') return { title: 'Time ran out', body: 'Pin clues early, then commit to a diagnosis.' };
  return { title: 'Root cause missed', body: 'See how the evidence pointed to the real cause.' };
}

const verdictLook: Record<RcaEvidenceVerdict, { icon: IconName; bg: string; fg: string; label: string }> = {
  key: { icon: 'check', bg: colors.green, fg: colors.white, label: 'Key proof' },
  decoy: { icon: 'close', bg: colors.red, fg: colors.white, label: 'Red herring' },
  context: { icon: 'info', bg: colors.surfaceAlt, fg: colors.ink, label: 'Context' },
};

function ScoreRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <View style={{ gap: 5 }}>
      <View style={styles.between}>
        <Txt variant="label">{label}</Txt>
        <Txt variant="label" color={colors.muted}>
          {value} / {max}
        </Txt>
      </View>
      <ProgressBar ratio={value / max} color={color} height={7} />
    </View>
  );
}

/** The post-round report: standings, rating change and what the evidence really showed. */
export function RoundResult({ result: r }: { result: RcaResult }) {
  const { state } = useAppStore();
  const head = headline(r);
  const mood = r.passed ? 'cheer' : r.causeVerdict === 'root' || r.causeVerdict === 'symptom' ? 'thinking' : 'sad';
  const tier = rcaTierFor(r.ratingAfter);
  const up = r.ratingDelta >= 0;
  const pool = r.percentilePool === 'players' ? 'players' : 'simulated players';
  const better = `better than ${r.percentile}% of ${pool}`;

  return (
    <View style={styles.page}>
      <View style={styles.hero}>
        <View style={styles.totalRow}>
          <Txt variant="display" color={colors.white} style={{ fontSize: 40, lineHeight: 44 }}>
            {r.breakdown.total}
            <Txt variant="h3" color={colors.subtle}>
              {` / ${RCA_MAX_SCORE}`}
            </Txt>
          </Txt>
          <View style={styles.placePill}>
            <Txt variant="kicker">
              {PLACES[r.placement - 1].toUpperCase()} OF {r.standings.length}
            </Txt>
          </View>
        </View>
        <Txt variant="title" color={colors.yellow}>
          {`B${better.slice(1)}`}
        </Txt>
        <ProgressBar ratio={r.percentile / 100} color={colors.yellow} track={colors.slate} height={6} label={better} />
        <View style={styles.heroStory}>
          <Byte size={92} pose={mood === 'cheer' ? 'cheer' : 'idle'} mood={mood === 'cheer' ? 'excited' : mood === 'thinking' ? 'thinking' : 'surprised'} />
          <View style={{ flex: 1, gap: 3 }}>
            <Txt variant="h2" color={colors.white}>
              {head.title}
            </Txt>
            <Txt variant="small" color={colors.subtle}>
              {head.body}
            </Txt>
          </View>
        </View>
      </View>

      {r.ranked ? (
        <View style={styles.rating}>
          <RankCrest rank={tier.name} size={46} />
          <View style={{ flex: 1 }}>
            <Txt variant="kicker" color={colors.muted}>
              {tier.name.toUpperCase()} RATING
            </Txt>
            <Txt variant="h2">
              {r.ratingBefore} → {r.ratingAfter}
            </Txt>
          </View>
          <View style={[styles.delta, { backgroundColor: up ? colors.greenSoft : colors.redSoft }]}>
            <Txt variant="title" color={up ? colors.green : colors.red}>
              {up ? '+' : ''}
              {r.ratingDelta}
            </Txt>
          </View>
        </View>
      ) : (
        <View style={styles.practice}>
          <Icon name="info" size={18} color={colors.violetDeep} />
          <Txt variant="small" style={{ flex: 1 }}>
            Practice replay. Only your first attempt counts for rating and rewards.
          </Txt>
        </View>
      )}

      {r.ranked && (
        <View style={styles.rewards}>
          <View style={styles.reward}>
            <StatIcon name="xp" size={22} />
            <Txt variant="title">+{r.xp} XP</Txt>
          </View>
          <View style={styles.reward}>
            <Coin size={22} />
            <Txt variant="title">+{r.coins} coins</Txt>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Txt variant="h3">Standings</Txt>
        <View style={styles.list}>
          {r.standings.map((s, i) => (
            <View key={s.id} style={[styles.standing, s.isYou && styles.standingYou]}>
              <Txt variant="title" style={{ width: 22 }}>
                {i + 1}
              </Txt>
              {s.isYou ? (
                <Avatar name={state.profile.name} avatar={state.profile.avatar} size={32} />
              ) : (
                <View style={styles.bot}>
                  <Icon name="cpu" size={17} color={colors.white} />
                </View>
              )}
              <Txt variant="bodyStrong" style={{ flex: 1 }} numberOfLines={1}>
                {s.name}
              </Txt>
              {!s.isYou && (
                <View style={styles.botTag}>
                  <Txt variant="kicker" color={colors.muted}>
                    BOT
                  </Txt>
                </View>
              )}
              <Txt variant="title">{s.score}</Txt>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={{ gap: 2 }}>
          <Txt variant="h3">Your score</Txt>
          <Txt variant="label" color={colors.muted}>
            {`${r.breakdown.total} / ${RCA_MAX_SCORE} · ${better}`}
          </Txt>
        </View>
        <View style={styles.block}>
          <ScoreRow label="Root cause" value={r.breakdown.cause} max={RCA_POINTS.cause} color={colors.orange} />
          <ScoreRow label="Evidence" value={r.breakdown.evidence} max={RCA_POINTS.evidence} color={colors.lavender} />
          <ScoreRow label="Fix" value={r.breakdown.fix} max={RCA_POINTS.fix} color={colors.green} />
          <ScoreRow label="Speed" value={r.breakdown.speed} max={RCA_POINTS.speed} color={colors.yellow} />
        </View>
      </View>

      <View style={styles.section}>
        <Txt variant="h3">What really happened</Txt>
        <View style={styles.block}>
          <Txt variant="body">{r.story}</Txt>
          <View style={{ gap: 2 }}>
            <Txt variant="kicker" color={colors.green}>
              ROOT CAUSE
            </Txt>
            <Txt variant="bodyStrong">{r.correctCause}</Txt>
          </View>
          <View style={{ gap: 2 }}>
            <Txt variant="kicker" color={colors.green}>
              BEST FIX
            </Txt>
            <Txt variant="bodyStrong">{r.correctFix}</Txt>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Txt variant="h3">Evidence review</Txt>
        <View style={styles.list}>
          {r.evidenceReview.map((e) => {
            const look = verdictLook[e.verdict];
            return (
              <View key={e.id} style={styles.review}>
                <View style={[styles.mark, { backgroundColor: look.bg }]}>
                  <Icon name={look.icon} size={12} color={look.fg} strokeWidth={3} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt variant="label">
                    {e.title}
                    <Txt variant="small" color={colors.muted}>
                      {' · '}
                      {look.label}
                      {e.pinned ? ' · you pinned this' : ''}
                    </Txt>
                  </Txt>
                  <Txt variant="small" color={colors.muted}>
                    {e.note}
                  </Txt>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hero: { gap: 8, padding: space.lg, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  placePill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: colors.orange },
  heroStory: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radii.lg, backgroundColor: colors.surface },
  delta: { paddingHorizontal: 12, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  practice: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: radii.md, backgroundColor: colors.lilacSoft },
  rewards: { flexDirection: 'row', gap: 10 },
  reward: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: radii.md,
    backgroundColor: colors.yellowSoft,
  },
  section: { gap: space.sm },
  list: { padding: 6, gap: 4, borderRadius: radii.lg, backgroundColor: colors.surface },
  standing: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: radii.sm + 4 },
  standingYou: { backgroundColor: colors.yellowSoft },
  bot: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.slate, alignItems: 'center', justifyContent: 'center' },
  botTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.surfaceAlt },
  block: { padding: 14, gap: 12, borderRadius: radii.lg, backgroundColor: colors.surface },
  review: { flexDirection: 'row', gap: 10, padding: 8 },
  mark: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
});
