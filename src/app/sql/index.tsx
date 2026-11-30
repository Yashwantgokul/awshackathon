import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { CourseArt } from '@/components/common/art';
import { QuestPath } from '@/components/dsa/quest-path';
import { useDailySql } from '@/components/sql/daily';
import { useSqlT } from '@/i18n/sql-strings';
import { sqlPathService } from '@/services/mock/sqlPathService';
import { useSqlProgress } from '@/services/mock/sqlProgressStore';
import { colors } from '@/theme/tokens';
import type { Unit } from '@/types/dsa';
import { openSqlNode } from '@/utils/sql-nav';

export default function SqlPathScreen() {
  const t = useSqlT();
  const progress = useSqlProgress();
  const { problem: daily, done: dailyDone } = useDailySql();
  const [units, setUnits] = useState<Unit[] | null>(null);

  useEffect(() => {
    let active = true;
    void sqlPathService.getPath().then((next) => {
      if (active) setUnits(next);
    });
    return () => {
      active = false;
    };
  }, [progress]);

  return (
    <QuestPath
      title={t('questTitle')}
      tagline={t('questTagline')}
      color={colors.lavender}
      art={<CourseArt kind="database" width={120} />}
      units={units}
      onOpen={(node) => openSqlNode(node)}
      daily={
        daily
          ? {
              title: daily.title,
              done: dailyDone,
              label: t('dailyQuery'),
              onPress: () => router.push({ pathname: '/sql/problem/[id]', params: { id: daily.id } }),
            }
          : null
      }
    />
  );
}
