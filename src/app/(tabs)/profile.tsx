import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { Row, RowGroup } from '@/components/common/rows';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { RankCrest, StatIcon } from '@/components/game/game-icon';
import { achievements } from '@/data/achievements';
import { useT } from '@/i18n/strings';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

/**
 * Me: who I am at the top, then two short lists. "My stuff" is things I made or earned; "App"
 * is settings and help. Settings lives only here, so there is one place to look for it.
 */
export default function ProfileScreen() {
  const t = useT();
  const { state } = useAppStore();
  const { xp, coins, streak, level, rank } = useProgress();
  const { profile } = state;

  return (
    <Screen withTabBar>
      <View style={styles.page}>
        <Txt variant="display" style={{ fontSize: 32 }}>
          {t('profileTitle')}
        </Txt>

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
                {profile.name}
              </Txt>
              <Txt variant="small" color={colors.subtle} numberOfLines={1}>
                {[profile.grade, profile.school].filter(Boolean).join(' · ') || 'Add your college'}
              </Txt>
              <View style={styles.levelChip}>
                <Icon name="sparkle" size={12} color={colors.ink} />
                <Txt variant="label" style={{ fontSize: 12 }}>
                  {level.name} · Level {level.index}
                </Txt>
              </View>
            </View>
          </Pressable>
          {profile.bio ? (
            <Txt variant="small" color="#D8D7DE">
              “{profile.bio}”
            </Txt>
          ) : null}
          <View style={styles.stats}>
            {[
              { label: 'XP', value: xp.toLocaleString(), art: <StatIcon name="xp" size={28} /> },
              { label: 'Rank', value: rank.name, art: <RankCrest rank={rank.name} size={32} /> },
              { label: 'Streak', value: String(streak), art: <StatIcon name={streak > 0 ? 'streak' : 'streakOff'} size={28} /> },
            ].map((s) => (
              <View key={s.label} style={styles.stat}>
                {s.art}
                <Txt variant="h3" color={colors.white} numberOfLines={1}>
                  {s.value}
                </Txt>
                <Txt variant="small" color={colors.subtle} style={{ fontSize: 11.5 }}>
                  {s.label}
                </Txt>
              </View>
            ))}
          </View>
        </View>

        <Button label="Share my profile card" icon="externalLink" variant="secondary" size="md" onPress={() => router.push('/profile-card')} />

        <RowGroup title="My stuff">
          <Row icon="chart" label="Progress" detail="Daily quests, streak, activity" onPress={() => router.push('/progress')} bubble={colors.lilacSoft} tint={colors.violetDeep} />
          <Row icon="trophy" label="Achievements" value={`${state.unlocked.length} of ${achievements.length}`} onPress={() => router.push('/achievements')} bubble={colors.yellowSoft} tint="#8A6A12" />
          <Row icon="file" label="Certificates" onPress={() => router.push('/certificates')} bubble={colors.peach} tint={colors.orangeDeep} />
          <Row icon="globe" label="My sites" onPress={() => router.push('/web-lab/sites')} bubble={colors.greenSoft} tint={colors.green} />
          <Row icon="star" label="Shop" value={`${coins} coins`} onPress={() => router.push('/shop')} bubble={colors.yellowSoft} tint="#8A6A12" />
        </RowGroup>

        <RowGroup title="App">
          <Row icon="settings" label="Settings" onPress={() => router.push('/settings')} />
          <Row icon="help" label="Help" onPress={() => router.push('/help')} />
          <Row icon="info" label="About Uptime" onPress={() => router.push('/about')} />
        </RowGroup>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, gap: space.xl },
  card: { padding: 18, borderRadius: radii.xl, backgroundColor: colors.charcoal, gap: 16 },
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
  levelChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: colors.lilac,
    marginTop: 6,
  },
  stats: { flexDirection: 'row', backgroundColor: colors.graphite, borderRadius: radii.md, paddingVertical: 14 },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  goldFrame: { padding: 3, borderRadius: 44, backgroundColor: '#F2C14E' },
});
