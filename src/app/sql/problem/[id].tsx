import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { Screen } from '@/components/common/screen';
import { SqlWorkspace } from '@/components/sql/sql-workspace';
import { findSqlProblem } from '@/data/sql';
import { useDsaT } from '@/i18n/dsa-strings';
import { dsaStore } from '@/services/mock/dsaProgressStore';
import { sqlStore } from '@/services/mock/sqlProgressStore';
import { colors } from '@/theme/tokens';

export default function SqlProblemScreen() {
  const t = useDsaT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const problem = findSqlProblem(id);
  const [ready, setReady] = useState(false);

  // The saved query and wallet must load before the editor opens.
  useEffect(() => {
    let active = true;
    void Promise.all([sqlStore.hydrate(), dsaStore.hydrate()]).then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!problem) {
    return (
      <Screen>
        <EmptyState icon="search" title={t('notFound')} body="" action={t('backToPath')} onAction={() => router.replace('/sql')} />
      </Screen>
    );
  }
  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.night }} />;
  return <SqlWorkspace key={problem.id} problem={problem} />;
}
