import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { useDesktop } from '@/hooks/use-desktop';
import { Icon } from '@/components/common/icon';
import { Sticker, type StickerName } from '@/components/common/sticker';
import { Image, type ImageSource } from 'expo-image';
import { Row, RowGroup } from '@/components/common/rows';
import { TabPage } from '@/components/common/tab-page';
import { Txt } from '@/components/common/txt';
import { RankCrest } from '@/components/game/game-icon';
import { useT } from '@/i18n/strings';
import { progressService } from '@/services';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii } from '@/theme/tokens';

type Reward = { sticker?: StickerName; image?: ImageSource; label: string; value: string; what: string; link: string; href: Href; bg: string; fg: string };

/**
 * Me: who I am, then what I have earned and what each reward is for. The four reward tiles
 * answer the question new students always ask: what are XP, coins, badges and streaks?
 */
export default function ProfileScreen() {
  const t = useT();
  const desktop = useDesktop();
  const { state } = useAppStore();
  const { completed, xp, coins, streak, level, rank } = useProgress();
  const { profile } = state;
  const badgeCount =
    state.unlocked.length +
    progressService.moduleBadges(completed).filter((b) => b.earned).length +
    progressService.courseBadges(completed).filter((b) => b.earned).length;

  const rewards: Reward[] = [
    { sticker: 'sparkles', label: 'XP', value: xp.toLocaleString(), what: 'Earned from lessons, labs and quizzes. More XP means a higher level.', link: 'See progress', href: '/progress', bg: colors.yellowSoft, fg: '#8A6A12' },
    { image: require('../../../assets/game/coin.png'), label: 'Coins', value: String(coins), what: 'Earned from daily quests. Spend them in the shop on boosts.', link: 'Open the shop', href: '/shop', bg: colors.peach, fg: colors.orangeDeep },
    { sticker: 'trophy', label: 'Badges', value: String(badgeCount), what: 'Finish a module or a course to earn one. Collect them all.', link: 'See badges', href: '/achievements', bg: colors.lilacSoft, fg: colors.violetDeep },
    { sticker: 'flame', label: 'Streak', value: `${streak} ${streak === 1 ? 'day' : 'days'}`, what: 'Learn a little every day to keep it going.', link: 'See your week', href: '/progress', bg: colors.greenSoft, fg: colors.green },
  ];

  return (
    <TabPage color={colors.lilac} title={t('profileTitle')} subtitle="Your profile and rewards." sticker="trophy">
      <View style={desktop ? { flexDirection: 'row', gap: 28, alignItems: 'flex-start' } : { gap: 14 }}>
      <View style={[{ gap: 14 }, desktop && { flex: 3 }]}>
      <View style={styles.card}>
        <Pressable accessibilityRole="button" accessibilityLabel="Edit profile" onPress={() => router.push('/profile-edit')} style={styles.identity}>
          <View>
            <View style={state.inventory.frame ? styles.goldFrame : undefined}>
              <Avatar name={profile.name} avatar={profile.avatar} size={76} />
            </View>
            <View style={styles.editBadge}>
              <Icon name="edit" size={13} color={colors.ink} strokeWidth={2.2} />
            </View>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="h2" color={colors.white} numberOfLines={1}>
              {profile.name || 'Add your name'}
            </Txt>
            <Txt variant="small" color={colors.subtle} numberOfLines={1}>
              {[profile.grade, profile.school].filter(Boolean).join(' · ') || 'Add your college'}
            </Txt>
            <View style={styles.rank}>
              <RankCrest rank={rank.name} size={20} />
              <Txt variant="label" style={{ fontSize: 12 }}>
                {rank.name} · Level {level.index}
              </Txt>
            </View>
          </View>
        </Pressable>
        {profile.bio ? (
          <Txt variant="small" color="#D8D7DE">
            “{profile.bio}”
          </Txt>
        ) : null}
      </View>

      <Txt variant="kicker" color={colors.muted} style={styles.heading}>
        YOUR REWARDS
      </Txt>
      <View style={styles.grid}>
        {rewards.map((r) => (
          <Pressable key={r.label} accessibilityRole="button" accessibilityLabel={`${r.label}: ${r.value}. ${r.what}`} onPress={() => router.push(r.href)} style={[styles.tile, { backgroundColor: r.bg }]}>
            <View style={styles.tileTop}>
              {r.sticker ? <Sticker name={r.sticker} width={44} /> : <Image source={r.image} contentFit="contain" accessible={false} style={{ width: 36, height: 36 }} />}
              <Txt variant="label" color={r.fg}>
                {r.label}
              </Txt>
            </View>
            <Txt variant="stat" style={{ fontSize: 26, lineHeight: 30 }}>
              {r.value}
            </Txt>
            <Txt variant="small" color={colors.muted} style={{ fontSize: 12 }}>
              {r.what}
            </Txt>
            <Txt variant="label" color={r.fg} style={{ fontSize: 12.5 }}>
              {r.link} →
            </Txt>
          </Pressable>
        ))}
      </View>

      <Button label="Share my profile card" icon="externalLink" variant="secondary" size="md" onPress={() => router.push('/profile-card')} />

      </View>
      <View style={[{ gap: 14 }, desktop && { flex: 2 }]}>
      <RowGroup title="My stuff">
        <Row icon="chart" label="Progress" detail="Quests, streak and activity" onPress={() => router.push('/progress')} bubble={colors.lilacSoft} tint={colors.violetDeep} />
        <Row icon="file" label="Certificates" onPress={() => router.push('/certificates')} bubble={colors.peach} tint={colors.orangeDeep} />
        <Row icon="globe" label="My sites" onPress={() => router.push('/web-lab/sites')} bubble={colors.greenSoft} tint={colors.green} />
      </RowGroup>

      <RowGroup title="App">
        <Row icon="help" label="App guide" detail="A quick tour of everything" onPress={() => router.push('/guide')} bubble={colors.yellowSoft} tint="#8A6A12" />
        <Row icon="settings" label="Settings" onPress={() => router.push('/settings')} />
        <Row icon="info" label="Help and about" onPress={() => router.push('/help')} />
      </RowGroup>
      </View>
      </View>
    </TabPage>
  );
}

const styles = StyleSheet.create({
  heading: { paddingHorizontal: 4, marginTop: 4 },
  card: { padding: 18, borderRadius: radii.xl, backgroundColor: colors.charcoal, gap: 14 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  editBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.orange,
    borderWidth: 3,
    borderColor: colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rank: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: colors.lilac,
    marginTop: 6,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexGrow: 1, flexBasis: '47%', padding: 14, borderRadius: radii.lg, gap: 6 },
  tileTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  goldFrame: { padding: 3, borderRadius: 44, backgroundColor: '#F2C14E' },
});
