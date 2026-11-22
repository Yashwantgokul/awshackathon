import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourseArt } from '@/components/common/art';
import { EmptyState, LoadingBlocks, MetaPill, SectionHeader } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar, ProgressRing } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Toast, useToast } from '@/components/common/toast';
import { Txt } from '@/components/common/txt';
import { ModuleList } from '@/components/courses/module-list';
import { ChapterBadge, CourseBadge, StatIcon } from '@/components/game/game-icon';
import { useResource } from '@/hooks/use-resource';
import { courseService, progressService } from '@/services';
import { courseMinutes, flatLessons } from '@/services/mock/courseService';
import { useProgress } from '@/state/app-store';
import { colors, radii, space, tones } from '@/theme/tokens';
import { formatMinutes } from '@/utils/format';

export default function CourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { completed } = useProgress();
  const toast = useToast();
  const { data: course, loading } = useResource(() => courseService.getCourse(id), [id]);

  if (loading && !course) {
    return (
      <Screen>
        <ScreenHeader fallback="/learn" />
        <View style={{ height: space.lg }} />
        <LoadingBlocks />
      </Screen>
    );
  }
  if (!course) {
    return (
      <Screen>
        <ScreenHeader fallback="/learn" />
        <EmptyState
          icon="book"
          title="Course not found"
          body="This course may have moved. Browse all courses instead."
          action="Browse courses"
          onAction={() => router.replace('/learn')}
        />
      </Screen>
    );
  }

  const tone = tones[course.tone];
  const lessons = flatLessons(course);
  const progress = progressService.courseProgress(course, completed);
  const states = progressService.lessonStates(course, completed);
  const next = progressService.nextLesson(course, completed);
  const nextModule = course.modules.find((m) => m.lessons.some((l) => l.id === next?.id));
  const light = tone.fg === colors.white;
  const xpInfo = progressService.courseXp(course, completed);
  const courseDone = progress.done === progress.total;
  const badgesEarned =
    course.modules.filter((m) => m.lessons.every((l) => completed.has(l.id))).length + (courseDone ? 1 : 0);

  const openLesson = (lessonId: string) => router.push({ pathname: '/lesson/[id]', params: { id: lessonId } });
  const cta = progress.done === 0 ? 'Start learning' : next ? 'Continue learning' : 'Review from the start';

  return (
    <View style={{ flex: 1 }}>
      <Screen
        edgeToEdge
        statusBar={light ? 'light' : 'dark'}
        footer={<Button label={cta} iconRight="arrowRight" onPress={() => openLesson(next?.id ?? lessons[0].id)} />}>
        <View style={[styles.hero, { backgroundColor: tone.bg, paddingTop: insets.top + space.sm }]}>
          <ScreenHeader fallback="/learn" tint={tone.fg} />
          <View style={styles.heroArt}>
            <CourseArt kind={course.art} width={176} />
          </View>
          <View style={styles.heroCopy}>
            <Txt variant="kicker" color={light ? tone.accent : tone.sub}>
              {course.kicker}
            </Txt>
            <Txt variant="h1" color={tone.fg}>
              {course.title}
            </Txt>
            <Txt variant="body" color={tone.sub}>
              {course.description}
            </Txt>
            <View style={styles.metaRow}>
              <MetaPill icon="target" label={course.difficulty} color={colors.white} bg={colors.charcoal} />
              <MetaPill icon="clock" label={formatMinutes(courseMinutes(course))} color={colors.white} bg={colors.charcoal} />
              <MetaPill icon="book" label={`${lessons.length} lessons`} color={colors.white} bg={colors.charcoal} />
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.progressCard}>
            <ProgressRing size={68} ratio={progress.ratio} stroke={5} color={colors.orange} track={colors.slate}>
              <Txt variant="title" color={colors.white}>
                {Math.round(progress.ratio * 100)}%
              </Txt>
            </ProgressRing>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="small" color={colors.subtle}>
                {progress.done} of {progress.total} lessons done
              </Txt>
              <Txt variant="title" color={colors.white} numberOfLines={2}>
                {next ? next.title : 'Course complete'}
              </Txt>
              <Txt variant="small" color={colors.subtle} numberOfLines={1}>
                {next ? `Up next · ${nextModule?.title}` : 'Every lesson finished. Brilliant work.'}
              </Txt>
            </View>
          </View>

          <View style={styles.gameRow}>
            <View style={[styles.gameCard, { backgroundColor: colors.yellowSoft }]}>
              <View style={styles.gameHead}>
                <StatIcon name="xp" size={20} />
                <Txt variant="label">XP earned</Txt>
              </View>
              <Txt variant="h2">
                {xpInfo.earned}
                <Txt variant="small" color={colors.muted}>
                  {' '}
                  / {xpInfo.total}
                </Txt>
              </Txt>
              <ProgressBar ratio={xpInfo.earned / xpInfo.total} color="#C9962A" track="#F6E3A6" height={6} />
            </View>
            <View style={[styles.gameCard, { backgroundColor: colors.peach }]}>
              <View style={styles.gameHead}>
                <StatIcon name="badges" size={20} />
                <Txt variant="label">Badges</Txt>
              </View>
              <Txt variant="h2">
                {badgesEarned}
                <Txt variant="small" color={colors.muted}>
                  {' '}
                  / {course.modules.length + 1}
                </Txt>
              </Txt>
              <Txt variant="small" color={colors.muted} style={{ fontSize: 11.5 }}>
                Collect &apos;em all
              </Txt>
            </View>
          </View>

          <View style={styles.section}>
            <SectionHeader title="Chapter badges" />
            <Txt variant="small" color={colors.muted} style={{ marginTop: -6 }}>
              Finish a module to earn its badge, and the whole course for the golden one.
            </Txt>
            <View style={styles.badgeRow}>
              {course.modules.map((m) => {
                const earned = m.lessons.every((l) => completed.has(l.id));
                return (
                  <View key={m.id} style={styles.badgeCell} accessibilityLabel={`${m.badge.name}, ${earned ? 'earned' : 'locked'}`}>
                    <View style={[styles.badgeTile, earned && { backgroundColor: colors.peach }]}>
                      <ChapterBadge art={m.badge.art} size={40} locked={!earned} />
                      {!earned && (
                        <View style={styles.lockChip}>
                        <Icon name="lock" size={11} color={colors.white} />
                      </View>
                      )}
                    </View>
                    <Txt variant="small" align="center" numberOfLines={2} color={earned ? colors.ink : colors.subtle} style={{ fontSize: 11 }}>
                      {m.badge.name}
                    </Txt>
                  </View>
                );
              })}
              <View style={styles.badgeCell} accessibilityLabel={`${course.badge.name}, course badge, ${courseDone ? 'earned' : 'locked'}`}>
                <View style={[styles.badgeTile, styles.goldTile, courseDone && { backgroundColor: colors.yellowSoft }]}>
                  <CourseBadge art={course.badge.art} size={42} locked={!courseDone} />
                  {!courseDone && (
                    <View style={styles.lockChip}>
                        <Icon name="lock" size={11} color={colors.white} />
                      </View>
                  )}
                </View>
                <Txt variant="small" align="center" numberOfLines={2} color={courseDone ? colors.ink : colors.subtle} style={{ fontSize: 11 }}>
                  {course.badge.name}
                </Txt>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <SectionHeader title="What you will learn" />
            <View style={styles.outcomes}>
              {course.outcomes.map((o) => (
                <View key={o} style={styles.outcome}>
                  <View style={styles.outcomeIcon}>
                    <Icon name="check" size={13} color={colors.ink} strokeWidth={3} />
                  </View>
                  <Txt variant="body" style={{ flex: 1 }}>
                    {o}
                  </Txt>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <SectionHeader title="Course modules" />
            <ModuleList
              modules={course.modules}
              states={states}
              onOpen={(l) => openLesson(l.id)}
              onLocked={() => toast.show(`Finish "${next?.title}" to unlock this lesson.`)}
            />
          </View>
        </View>
      </Screen>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderBottomLeftRadius: radii.xxl,
    borderBottomRightRadius: radii.xxl,
    paddingBottom: space.xxl,
    overflow: 'hidden',
  },
  heroArt: { alignItems: 'flex-end', marginTop: -6, marginRight: space.gutter, marginBottom: -12 },
  heroCopy: { paddingHorizontal: space.gutter, gap: space.sm },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.xs },
  body: { paddingHorizontal: space.gutter, paddingTop: space.xl, gap: space.xxl },
  progressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: radii.xl,
    backgroundColor: colors.charcoal,
  },
  section: { gap: space.md },
  gameRow: { flexDirection: 'row', gap: 10 },
  gameCard: { flex: 1, padding: 14, borderRadius: radii.lg, gap: 6 },
  gameHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeCell: { width: 62, alignItems: 'center', gap: 6 },
  badgeTile: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockChip: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.charcoal,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldTile: { borderWidth: 2, borderColor: '#F2D27A', borderStyle: 'dashed' },
  outcomes: { gap: 10 },
  outcome: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  outcomeIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
});
