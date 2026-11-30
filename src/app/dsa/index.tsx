import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { labArt } from '@/components/common/lab-art';
import { useDailyProblem } from '@/components/dsa/quest-card';
import { QuestPath } from '@/components/dsa/quest-path';
import { useDsaT } from '@/i18n/dsa-strings';
import { dsaPathService } from '@/services';
import { useDsaProgress } from '@/services/mock/dsaProgressStore';
import { colors } from '@/theme/tokens';
import type { Unit } from '@/types/dsa';
import { openNode } from '@/utils/dsa-nav';

export default function DsaPathScreen() {
  const t = useDsaT();
  const progress = useDsaProgress();
  const { problem: daily, done: dailyDone } = useDailyProblem();
  const [units, setUnits] = useState<Unit[] | null>(null);

  useEffect(() => {
    let active = true;
    void dsaPathService.getPath('me').then((next) => {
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
      color={colors.orange}
      image={labArt.tree}
      units={units}
      onOpen={(node) => openNode(node)}
      daily={
        daily
          ? {
              title: daily.title,
              done: dailyDone,
              label: t('dailyProblem'),
              onPress: () => router.push({ pathname: '/dsa/problem/[id]', params: { id: daily.id } }),
            }
          : null
      }
    />
  );
}
