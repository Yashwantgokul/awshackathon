import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Avatar, SectionHeader } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Row, RowGroup } from '@/components/common/rows';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { AchievementBadge } from '@/components/progress/badge';
import { Coin, RankCrest, StatIcon } from '@/components/game/game-icon';
import { achievements } from '@/data/achievements';
import { courses } from '@/data/courses';
import { languages, useT } from '@/i18n/strings';
import { progressService } from '@/services';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii, space, tones } from '@/theme/tokens';

export default function ProfileScreen() {
  const t = useT();
  const { state } = useAppStore();
  const { completed, xp, coins, streak, level, rank } = useProgress();
  const { profile } = state;
  const inProgress = courses
    .map((c) => ({ course: c, ...progressService.courseProgress(c, completed) }))
    .filter((c) => c.done > 0 && c.done < c.total);
  const language = languages.find((l) => l.code === state.language);
  const badgeCount =
    state.unlocked.length +
    progressService.moduleBadges(completed).filter((b) => b.earned).length +
    progressService.courseBadges(completed).filter((b) => b.earned).length;
  const nextRank = progressService.allRanks.find((r) => r.min === rank.next)?.name ?? '';

  return (
    <Screen withTabBar>
      <View style={styles.page}>
        <View style={styles.top}>
          <Txt variant="display" style={{ fontSize: 32 }}>
            {t('profileTitle')}
          </Txt>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={() => router.push('/settings')}
            style={styles.gear}>
            <Icon name="settings" size={20} />
          </Pressable>
        </View>

        <View style={styles.card}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            onPress={() => router.push('/profile-edit')}
            style={styles.identity}>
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
                {profile.grade} · {profile.school}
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
              { label: 'Total XP', value: xp.toLocaleString(), art: <StatIcon name="xp" size={30} /> },
              { label: 'Rank', value: rank.name, art: <RankCrest rank={rank.name} size={36} /> },
              { label: 'Badges', value: badgeCount, art: <StatIcon name="badges" size={30} /> },
              {
                label: 'Day streak',
                value: streak,
                art: <StatIcon name={streak > 0 ? 'streak' : 'streakOff'} size={30} />,
              },
            ].map((s) => (
              <View key={s.label} style={styles.stat}>
                <View style={styles.statArt}>{s.art}</View>
                <View style={{ flex: 1 }}>
                  <Txt variant="h3" color={colors.white} numberOfLines={1}>
                    {s.value}
                  </Txt>
                  <Txt variant="small" color={colors.subtle} style={{ fontSize: 11.5 }}>
                    {s.label}
                  </Txt>
                </View>
              </View>
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${coins} coins. Open the shop`}
            onPress={() => router.push('/shop')}
            style={styles.wallet}>
            <Coin size={22} />
            <Txt variant="label" color={colors.white}>
              {coins} coins
            </Txt>
            <Txt variant="small" color={colors.subtle} style={{ marginLeft: 'auto' }}>
              {rank.next ? `${rank.next - xp} XP to ${nextRank}` : 'Top rank'}
            </Txt>
            <View style={styles.shopChip}>
              <Txt variant="label" style={{ fontSize: 12 }}>
                Shop
              </Txt>
            </View>
          </Pressable>
        </View>

        <Button label="Share my profile card" icon="externalLink" variant="secondary" size="md" onPress={() => router.push('/profile-card')} />

        {inProgress.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Courses in progress" />
            {inProgress.map(({ course, ratio, done, total }) => (
              <Pressable
                key={course.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}
                style={[styles.course, { backgroundColor: tones[course.tone].bg }]}>
                <View style={{ flex: 1, gap: 8 }}>
                  <Txt variant="title" color={tones[course.tone].fg}>
                    {course.title}
                  </Txt>
                  <ProgressBar
                    ratio={ratio}
                    color={tones[course.tone].fg}
                    track={tones[course.tone].fg === colors.white ? 'rgba(255,255,255,0.25)' : 'rgba(30,30,34,0.15)'}
                    height={6}
                  />
                </View>
                <Txt variant="label" color={tones[course.tone].fg}>
                  {done}/{total}
                </Txt>
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <SectionHeader title="Achievements" action="View all" onAction={() => router.push('/achievements')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {achievements
              .filter((a) => state.unlocked.includes(a.id))
              .map((a) => (
                <AchievementBadge key={a.id} achievement={a} earned size={60} />
              ))}
          </ScrollView>
        </View>

        <RowGroup title="Account">
          <Row icon="user" label="Edit profile" detail="Name, photo, school" onPress={() => router.push('/profile-edit')} bubble={colors.lilacSoft} tint={colors.violetDeep} />
          <Row icon="file" label="My certificates" detail="Download for lessons and courses" onPress={() => router.push('/certificates')} bubble={colors.yellowSoft} tint="#8A6A12" />
          <Row icon="globe" label="My Sites" detail="Links, QR codes, versions" onPress={() => router.push('/web-lab/sites')} bubble={colors.greenSoft} tint={colors.green} />
          <Row icon="translate" label="Language" value={language?.native} onPress={() => router.push({ pathname: '/onboarding/language', params: { from: 'settings' } })} bubble={colors.peach} tint={colors.orangeDeep} />
          <Row icon="bell" label="Notifications" value={state.settings.reminders ? 'On' : 'Off'} onPress={() => router.push('/settings')} bubble={colors.yellowSoft} tint="#8A6A12" />
          <Row icon="settings" label="App settings" onPress={() => router.push('/settings')} />
        </RowGroup>

        <RowGroup title="Support">
          <Row icon="help" label="Help and support" onPress={() => router.push('/help')} bubble={colors.greenSoft} tint={colors.green} />
          <Row icon="info" label="About Uptime" onPress={() => router.push('/about')} />
        </RowGroup>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, gap: space.xl },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: space.sm },
  gear: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 14,
    backgroundColor: colors.graphite,
    borderRadius: radii.md,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  stat: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 10 },
  statArt: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  shopChip: { height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: colors.yellow, justifyContent: 'center' },
  goldFrame: { padding: 3, borderRadius: 44, backgroundColor: '#F2C14E' },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    backgroundColor: colors.graphite,
  },
  section: { gap: space.md },
  course: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radii.lg },
});
