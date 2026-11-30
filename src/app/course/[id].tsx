import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourseArt } from '@/components/common/art';
import { EmptyState, LoadingBlocks, SectionHeader } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressRing } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Toast, useToast } from '@/components/common/toast';
import { Txt } from '@/components/common/txt';
import { ModuleList } from '@/components/courses/module-list';
import { useResource } from '@/hooks/use-resource';
import { courseService, progressService } from '@/services';
import { courseMinutes, flatLessons } from '@/services/mock/courseService';
import { verifyUrl } from '@/services/cloud/certificateService';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii, space, tones } from '@/theme/tokens';
import { CERTIFICATE_SIZE, certificateFor } from '@/utils/certificate';
import { renderCertificate } from '@/utils/certificate-art';
import { formatMinutes } from '@/utils/format';

/** A closed row that opens a sample of the certificate this course earns, so students see what they are working towards. */
function CertificatePreview({ courseId, title, lessons, modules }: { courseId: string; title: string; lessons: number; modules: number }) {
  const { state } = useAppStore();
  const [open, setOpen] = useState(false);
  const earned = certificateFor('course', courseId, state);
  const svg = useMemo(
    () =>
      renderCertificate({ kind: 'course', id: courseId, title, detail: `all ${lessons} lessons`, courseId }, 'Your Name', new Date(), {
        id: 'UPT-AB12-CD34',
        url: verifyUrl('UPT-AB12-CD34'),
        sample: true,
      }),
    [courseId, title, lessons],
  );
  const promise = `Completing all ${modules} modules will earn you a certificate.`;
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`Certificate. ${promise} Tap to preview.`} onPress={() => setOpen(true)} style={({ pressed }) => [styles.certRow, pressed && { opacity: 0.85 }]}>
        <View style={styles.certIcon}>
          <Icon name="file" size={20} color={colors.violetDeep} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="title">Certificate</Txt>
          <Txt variant="small" color={colors.muted}>
            {promise}
          </Txt>
        </View>
        <Icon name="chevronRight" size={16} color={colors.muted} strokeWidth={2.2} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel="Close preview" />
          <View style={styles.sheet}>
            <View style={styles.sheetHead}>
              <Txt variant="h3" style={{ flex: 1 }}>
                Certificate preview
              </Txt>
              <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={() => setOpen(false)}>
                <Icon name="close" size={20} strokeWidth={2.4} />
              </Pressable>
            </View>
            <View style={styles.certificate} accessibilityLabel={`Sample certificate for ${title}`}>
              <SvgXml xml={svg} width="100%" height="100%" />
            </View>
            <Txt variant="body" color={colors.muted}>
              {promise}
            </Txt>
            {earned && (
              <Button
                label="Get your certificate"
                icon="file"
                variant="accent"
                onPress={() => {
                  setOpen(false);
                  router.push({ pathname: '/certificate', params: { course: courseId } });
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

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
          <View style={styles.heroCopy}>
            <View style={styles.heroTop}>
              <View style={{ flex: 1, gap: 6 }}>
                <Txt variant="kicker" color={light ? tone.accent : tone.sub}>
                  {course.kicker}
                </Txt>
                <Txt variant="h1" color={tone.fg}>
                  {course.title}
                </Txt>
              </View>
              <View style={styles.heroArt} pointerEvents="none">
                <CourseArt kind={course.art} width={132} />
              </View>
            </View>
            <Txt variant="body" color={tone.sub}>
              {course.description}
            </Txt>
            <Txt variant="label" color={tone.sub}>
              {course.difficulty} · {lessons.length} lessons · {formatMinutes(courseMinutes(course))}
            </Txt>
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

          <View style={styles.section}>
            <SectionHeader title="Modules" />
            <ModuleList
              modules={course.modules}
              states={states}
              onOpen={(l) => openLesson(l.id)}
              onLocked={() => toast.show(`Finish "${next?.title}" to unlock this lesson.`)}
            />
          </View>

          <CertificatePreview courseId={course.id} title={course.title} lessons={lessons.length} modules={course.modules.length} />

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
        </View>
      </Screen>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  certRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radii.lg, backgroundColor: colors.lilacSoft },
  certIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  backdrop: { flex: 1, justifyContent: 'center', padding: space.lg, backgroundColor: 'rgba(13,13,15,0.6)' },
  sheet: { gap: space.md, padding: space.lg, borderRadius: radii.xl, backgroundColor: colors.white },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  certificate: { width: '100%', aspectRatio: CERTIFICATE_SIZE.width / CERTIFICATE_SIZE.height, borderRadius: radii.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.hairline },
  hero: {
    borderBottomLeftRadius: radii.xxl,
    borderBottomRightRadius: radii.xxl,
    paddingBottom: space.xl,
    overflow: 'hidden',
  },
  heroCopy: { paddingHorizontal: space.gutter, gap: space.sm },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroArt: { marginRight: -10, marginTop: -4, transform: [{ rotate: '5deg' }] },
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
