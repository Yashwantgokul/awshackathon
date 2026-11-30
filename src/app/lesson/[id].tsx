import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState, LoadingBlocks, MetaPill } from '@/components/common/bits';
import { Button, CircleButton } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { LessonChat, splitSection } from '@/components/companion/lesson-chat';
import { LessonBlockView } from '@/components/lessons/blocks';
import { ExerciseCard } from '@/components/lessons/exercise-card';
import { TaskCard } from '@/components/lessons/task-card';
import { useResource } from '@/hooks/use-resource';
import { webStepForLesson } from '@/data/web-lab-steps';
import { courseService } from '@/services';
import { findLessonContext } from '@/services/mock/courseService';
import { useAppStore } from '@/state/app-store';
import { colors, space } from '@/theme/tokens';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, actions } = useAppStore();
  const { data: lesson, loading } = useResource(() => courseService.getLesson(id), [id]);
  // Section index is remembered per lesson, so moving to another lesson starts at the top.
  const [position, setPosition] = useState({ id, page: 0 });
  const page = position.id === id ? position.page : 0;
  const setPage = (next: number) => setPosition({ id, page: next });
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  // Quick checks the student has finished, so Next stays locked until each one is answered.
  const [solved, setSolved] = useState<Record<string, boolean>>({});

  if (loading && !lesson) {
    return (
      <Screen>
        <ScreenHeader icon="close" />
        <View style={{ height: space.lg }} />
        <LoadingBlocks />
      </Screen>
    );
  }
  if (!lesson) {
    return (
      <Screen>
        <ScreenHeader icon="close" />
        <EmptyState icon="book" title="Lesson not found" body="Pick a lesson from your courses." action="Go to Learn" onAction={() => router.replace('/learn')} />
      </Screen>
    );
  }

  const ctx = findLessonContext(lesson.id);
  const total = lesson.sections.length;
  const section = lesson.sections[page];
  const last = page === total - 1;
  const done = state.completed.includes(lesson.id);
  const moduleNo = (ctx?.course.modules.findIndex((m) => m.id === lesson.moduleId) ?? 0) + 1;
  const labRunning = state.lab.status === 'ready';
  const chat = splitSection(section);
  const webStep = webStepForLesson(lesson.id);

  const pending = chat.blocks.some((b, i) => b.type === 'exercise' && !solved[`${lesson.id}:${page}:${i}`]);

  const go = (next: number) => {
    setPage(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const finish = () => {
    if (webStep) {
      router.push({ pathname: '/web-lab/[projectId]', params: { projectId: webStep.id } });
      return;
    }
    if (lesson.task) {
      if (labRunning) {
        actions.startLab(lesson.id);
        router.push('/lab/workspace');
      } else router.push({ pathname: '/lab/launching', params: { lessonId: lesson.id } });
      return;
    }
    if (lesson.quizId) {
      router.push({ pathname: '/quiz/[id]', params: { id: lesson.quizId } });
      return;
    }
    actions.completeLesson(lesson.id, lesson.xp);
    router.replace('/complete');
  };

  const finishLabel = webStep
    ? 'Open in Web Lab'
    : lesson.task
    ? labRunning
      ? 'Return to virtual computer'
      : 'Start virtual computer'
    : lesson.quizId
      ? 'Take the quiz'
      : done
        ? 'Mark as reviewed'
        : 'Complete lesson';

  return (
    <Screen
      scroll={false}
      columnMax={780}
      footer={
        <View style={styles.nav}>
          <CircleButton
            icon="arrowLeft"
            label="Previous section"
            size={56}
            onPress={() => (page === 0 ? goBack(`/course/${lesson.courseId}`) : go(page - 1))}
          />
          <View style={{ flex: 1 }}>
            {last ? (
              <Button
                label={pending ? 'Answer the check to continue' : finishLabel}
                icon={webStep ? 'code' : lesson.task ? 'monitor' : lesson.quizId ? 'target' : undefined}
                iconRight={webStep || lesson.task || lesson.quizId ? undefined : 'check'}
                variant={webStep || lesson.task ? 'accent' : 'primary'}
                disabled={pending}
                onPress={finish}
              />
            ) : (
              <Button label={pending ? 'Answer the check to continue' : 'Next'} iconRight={pending ? undefined : 'arrowRight'} disabled={pending} onPress={() => go(page + 1)} />
            )}
          </View>
        </View>
      }>
      <ScreenHeader
        icon="close"
        fallback={`/course/${lesson.courseId}`}
        title={`Module ${moduleNo} · ${page + 1} of ${total}`}
        right={<View style={{ width: 46 }} />}
      />
      <View style={styles.segments} accessibilityLabel={`Section ${page + 1} of ${total}`}>
        {lesson.sections.map((s, i) => (
          <View key={s.heading} style={[styles.segment, i <= page && styles.segmentOn]} />
        ))}
      </View>

      <ScrollView ref={scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {page === 0 && (
          <View style={styles.intro}>
            <Txt variant="kicker" color={colors.violetDeep}>
              {ctx?.course.title.toUpperCase()} · {ctx?.module.title.toUpperCase()}
            </Txt>
            <Txt variant="h1">{lesson.title}</Txt>
            <View style={styles.meta}>
              <MetaPill icon="clock" label={`${lesson.minutes} min`} />
              <MetaPill icon="bolt" label={`${done ? 10 : lesson.xp} XP`} color={colors.orangeDeep} bg={colors.peach} />
              {lesson.task && <MetaPill icon="monitor" label="Virtual computer" color={colors.white} bg={colors.charcoal} />}
              {lesson.quizId && <MetaPill icon="target" label="Quiz" color={colors.violetDeep} bg={colors.lilacSoft} />}
            </View>
          </View>
        )}

        <Txt variant="kicker" color={colors.muted}>
          {section.heading.toUpperCase()}
        </Txt>
        <LessonChat key={`${lesson.id}-${page}`} section={section} line={chat.line} />
        {chat.blocks.map((block, i) =>
          block.type === 'exercise' ? (
            <ExerciseCard
              key={`${lesson.id}-${page}-${i}`}
              prompt={block.prompt}
              options={block.options}
              answer={block.answer}
              explanation={block.explanation}
              onSolved={() => setSolved((current) => ({ ...current, [`${lesson.id}:${page}:${i}`]: true }))}
            />
          ) : (
            <LessonBlockView key={`${page}-${i}`} block={block} />
          ),
        )}
        {last && lesson.task && <TaskCard task={lesson.task} />}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  segments: { flexDirection: 'row', gap: 6, paddingHorizontal: space.gutter, paddingTop: space.md },
  segment: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.surfaceAlt },
  segmentOn: { backgroundColor: colors.orange },
  content: { paddingHorizontal: space.gutter, paddingTop: space.xl, paddingBottom: space.xxl, gap: space.lg },
  intro: { gap: space.sm, marginBottom: space.sm },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.xs },
  nav: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
