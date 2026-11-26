import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { Screen } from '@/components/common/screen';
import { ProblemWorkspace } from '@/components/dsa/problem-workspace';
import { findProblem } from '@/data/dsa';
import { useDsaT } from '@/i18n/dsa-strings';
import { dsaStore } from '@/services/mock/dsaProgressStore';
import { colors } from '@/theme/tokens';

export default function DsaProblemScreen() {
  const t = useDsaT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const problem = findProblem(id);
  const [ready, setReady] = useState(false);

  // Saved code must load before the editor opens.
  useEffect(() => {
    let active = true;
    void dsaStore.hydrate().then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!problem) {
    return (
      <Screen>
        <EmptyState icon="search" title={t('notFound')} body="" action={t('backToPath')} onAction={() => router.replace('/dsa')} />
      </Screen>
    );
  }
  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.night }} />;
  return <ProblemWorkspace key={problem.id} problem={problem} />;
}
