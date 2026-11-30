import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { Screen } from '@/components/common/screen';
import { LessonPlayer, type LessonQuest } from '@/components/dsa/lesson-player';
import { findLesson } from '@/data/dsa';
import { useDsaT } from '@/i18n/dsa-strings';
import { dsaPathService } from '@/services';
import { dsaStore } from '@/services/mock/dsaProgressStore';
import { colors } from '@/theme/tokens';
import { nextAfterLesson, openNode } from '@/utils/dsa-nav';

const quest: LessonQuest = {
  name: 'DSA Quest',
  home: '/dsa',
  submitExercise: (id, answer) => dsaPathService.submitExercise(id, answer),
  finishLesson: (id, mistakes) => dsaPathService.finishLesson(id, mistakes),
  chargeWrongAnswer: () => dsaPathService.chargeWrongAnswer(),
  nextAfter: (lessonId) => {
    const next = nextAfterLesson(lessonId);
    return next ? { title: next.title, open: () => openNode(next, true) } : null;
  },
};

export default function DsaLessonScreen() {
  const t = useDsaT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = findLesson(id);
  const [ready, setReady] = useState(false);

  // Progress is read when the lesson ends, so it must be loaded first.
  useEffect(() => {
    let active = true;
    void dsaStore.hydrate().then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!lesson) {
    return (
      <Screen>
        <EmptyState icon="search" title={t('notFound')} body="" action={t('backToPath')} onAction={() => router.replace('/dsa')} />
      </Screen>
    );
  }
  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  return <LessonPlayer key={lesson.id} lesson={lesson} quest={quest} />;
}
