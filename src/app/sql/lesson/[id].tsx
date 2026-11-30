import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { Screen } from '@/components/common/screen';
import { LessonPlayer, type LessonQuest } from '@/components/dsa/lesson-player';
import { findSqlLesson } from '@/data/sql';
import { useDsaT } from '@/i18n/dsa-strings';
import { dsaStore } from '@/services/mock/dsaProgressStore';
import { sqlPathService } from '@/services/mock/sqlPathService';
import { sqlStore } from '@/services/mock/sqlProgressStore';
import { colors } from '@/theme/tokens';
import { nextAfterSqlLesson } from '@/utils/sql-nav';

const quest: LessonQuest = {
  name: 'SQL Quest',
  home: '/sql',
  submitExercise: (id, answer) => sqlPathService.submitExercise(id, answer),
  finishLesson: (id) => sqlPathService.finishLesson(id),
  chargeWrongAnswer: () => sqlPathService.chargeWrongAnswer(),
  nextAfter: nextAfterSqlLesson,
};

export default function SqlLessonScreen() {
  const t = useDsaT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = findSqlLesson(id);
  const [ready, setReady] = useState(false);

  // Progress and the wallet are read when the lesson ends, so both must be loaded first.
  useEffect(() => {
    let active = true;
    void Promise.all([sqlStore.hydrate(), dsaStore.hydrate()]).then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!lesson) {
    return (
      <Screen>
        <EmptyState icon="search" title={t('notFound')} body="" action={t('backToPath')} onAction={() => router.replace('/sql')} />
      </Screen>
    );
  }
  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  return <LessonPlayer key={lesson.id} lesson={lesson} quest={quest} />;
}
