import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Avatar, SectionHeader } from '@/components/common/bits';
import { CircleButton } from '@/components/common/button';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { CourseCard } from '@/components/courses/course-card';
import {
  ActivityList,
  ContinueCard,
  DailyChallenge,
  QuickActions,
  StreakStrip,
} from '@/components/dashboard/sections';
import { DesignCard } from '@/components/design/design-card';
import { DsaQuestCard } from '@/components/dsa/quest-card';
import { HuntCard } from '@/components/hunt/hunt-card';
import { RcaArenaCard } from '@/components/rca/arena-card';
import { courses } from '@/data/courses';
import { useT } from '@/i18n/strings';
import { progressService } from '@/services';
import { findLessonContext } from '@/services/mock/courseService';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, space } from '@/theme/tokens';
import { greetingKey } from '@/utils/format';

const CHALLENGE_LESSON = 'mfc-2-1';

export default function HomeScreen() {
  const t = useT();
  const { state } = useAppStore();
  const { completed, xp, streak, level, levelRatio } = useProgress();
  const target = progressService.continueTarget(completed);
  const context = target ? findLessonContext(target.lesson.id) : null;
  const firstName = state.profile.name.split(' ')[0];

  const recommended = courses
    .filter((c) => c.id !== target?.course.id)
    .map((c) => ({ course: c, ...progressService.courseProgress(c, completed) }))
    .filter((c) => c.done < c.total)
    .slice(0, 3);

  const openLesson = (id: string) => router.push({ pathname: '/lesson/[id]', params: { id } });

  return (
    <Screen withTabBar>
      <View style={styles.page}>
        <View style={styles.greeting}>
          <Avatar name={state.profile.name} avatar={state.profile.avatar} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="h2" numberOfLines={1}>
              {t(greetingKey())}, {firstName}!
            </Txt>
            <Txt variant="small" color={colors.muted} numberOfLines={2}>
              {t('readyToLearn')}
            </Txt>
          </View>
          <CircleButton icon="settings" label="Settings" onPress={() => router.push('/settings')} />
        </View>

        <StreakStrip
          streak={streak}
          xp={xp}
          level={level}
          levelRatio={levelRatio}
          weekly={state.weeklyMinutes}
        />

        {target && context && (
          <ContinueCard
            course={target.course}
            lesson={target.lesson}
            moduleTitle={context.module.title}
            ratio={target.ratio}
            label={t('continueLearning')}
          />
        )}

        <DsaQuestCard />
        <RcaArenaCard />
        <HuntCard />
        <DesignCard />

        <View style={styles.section}>
          <SectionHeader title={t('quickActions')} />
          <QuickActions
            actions={[
              {
                label: t('startLesson'),
                icon: 'play',
                bg: colors.cream,
                border: colors.orange,
                blob: colors.orange,
                bubble: '#E2864A',
                onPress: () => (target ? openLesson(target.lesson.id) : router.navigate('/learn')),
              },
              {
                label: t('openLab'),
                icon: 'monitor',
                bg: colors.lilacSoft,
                border: colors.lavender,
                blob: colors.lavender,
                bubble: colors.lilacLine,
                onPress: () => router.push('/lab'),
              },
              {
                label: t('exploreCourses'),
                icon: 'grid',
                bg: '#EEF6F1',
                border: '#7CC29C',
                blob: '#9AD3B3',
                bubble: '#BFE3CF',
                onPress: () => router.navigate('/learn'),
              },
            ]}
          />
        </View>

        <DailyChallenge
          heading={t('dailyChallenge')}
          title="Create your first folder"
          body="Open the virtual lab and make a folder named MyFirstLab."
          reward={50}
          done={completed.has(CHALLENGE_LESSON)}
          onPress={() => openLesson(CHALLENGE_LESSON)}
        />
      </View>

      <View style={[styles.section, { marginTop: space.xxl }]}>
        <View style={styles.inset}>
          <SectionHeader title={t('recommended')} action={t('seeAll')} onAction={() => router.navigate('/learn')} />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rail}
          decelerationRate="fast"
          snapToInterval={262 + 12}>
          {recommended.map((r) => (
            <CourseCard key={r.course.id} course={r.course} ratio={r.ratio} compact />
          ))}
        </ScrollView>
      </View>

      <View style={[styles.page, { marginTop: space.xxl }]}>
        <SectionHeader title={t('recentActivity')} action={t('seeAll')} onAction={() => router.navigate('/progress')} />
        <ActivityList items={state.activity.slice(0, 4)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, gap: space.xl },
  inset: { paddingHorizontal: space.gutter },
  greeting: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: space.sm },
  section: { gap: space.md },
  rail: { paddingHorizontal: space.gutter, gap: 12 },
});
