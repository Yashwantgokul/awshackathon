import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { dailyQuests, QUEST_CHEST, type QuestMetric } from '@/data/quests';
import { useAppStore } from '@/state/app-store';
import { colors, radii } from '@/theme/tokens';

import { AchievementArtwork, ChapterBadge, Coin, StatIcon } from './game-icon';

const art: Record<QuestMetric, React.ReactNode> = {
  lessons: <ChapterBadge art="page" size={30} />,
  xp: <StatIcon name="xp" size={26} />,
  practice: <ChapterBadge art="terminal" size={30} />,
};

/** Today's quests with claimable coin rewards and a chest for clearing all three. */
export function DailyQuests() {
  const { state, actions } = useAppStore();
  const claimedAll = dailyQuests.every((q) => state.claimedQuests.includes(q.id));
  const chestTaken = state.claimedQuests.includes('chest');

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Txt variant="h3" color={colors.white}>
            Today&apos;s quests
          </Txt>
          <Txt variant="small" color={colors.subtle}>
            Finish all three for a bonus chest
          </Txt>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Shop. ${state.coins} coins`}
          onPress={() => router.push('/shop')}
          style={styles.wallet}>
          <Coin size={18} />
          <Txt variant="label">{state.coins}</Txt>
          <Txt variant="label" style={{ fontSize: 12 }}>
            · Shop
          </Txt>
        </Pressable>
      </View>

      {dailyQuests.map((q) => {
        const value = Math.min(q.goal, state.today[q.metric]);
        const done = value >= q.goal;
        const claimed = state.claimedQuests.includes(q.id);
        return (
          <View key={q.id} style={styles.row}>
            <View style={styles.art}>{art[q.metric]}</View>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.titleRow}>
                <Txt variant="title" color={colors.white} style={{ flex: 1 }}>
                  {q.title}
                </Txt>
                <Txt variant="small" color={colors.subtle}>
                  {value}/{q.goal}
                </Txt>
              </View>
              <ProgressBar ratio={value / q.goal} color={done ? colors.yellow : colors.orange} track={colors.slate} height={6} />
            </View>
            {claimed ? (
              <View style={[styles.claim, styles.claimed]} accessibilityLabel="Claimed">
                <Icon name="check" size={16} color={colors.white} strokeWidth={3} />
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={done ? `Claim ${q.reward} coins` : `${q.reward} coins when done`}
                disabled={!done}
                onPress={() => actions.claimQuest(q.id)}
                style={[styles.claim, done ? styles.ready : styles.waiting]}>
                <Coin size={14} style={!done && { opacity: 0.45 }} />
                <Txt variant="label" color={done ? colors.ink : colors.subtle} style={{ fontSize: 12 }}>
                  {done ? 'Claim' : q.reward}
                </Txt>
              </Pressable>
            )}
          </View>
        );
      })}

      <Pressable
        accessibilityRole="button"
        disabled={!claimedAll || chestTaken}
        onPress={() => actions.claimQuest('chest')}
        style={[styles.chest, claimedAll && !chestTaken && styles.chestReady]}>
        <AchievementArtwork art="coinStack" size={30} style={!claimedAll && { opacity: 0.4 }} />
        <Txt variant="label" color={claimedAll && !chestTaken ? colors.ink : colors.subtle} style={{ flex: 1 }}>
          {chestTaken ? 'Chest opened. See you tomorrow!' : claimedAll ? `Open the quest chest: +${QUEST_CHEST} coins` : `Quest chest: +${QUEST_CHEST} coins`}
        </Txt>
        {claimedAll && !chestTaken && <Icon name="arrowRight" size={16} color={colors.ink} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: radii.xl, backgroundColor: colors.charcoal, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    backgroundColor: colors.yellow,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  art: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.graphite, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  claim: {
    minWidth: 64,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  ready: { backgroundColor: colors.yellow, borderBottomWidth: 3, borderBottomColor: '#C9962A' },
  waiting: { backgroundColor: colors.graphite },
  claimed: { backgroundColor: colors.green },
  chest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.slate,
  },
  chestReady: { backgroundColor: colors.yellow, borderStyle: 'solid', borderColor: colors.yellow },
});
