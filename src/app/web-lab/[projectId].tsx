import { router, useLocalSearchParams } from 'expo-router';

import { EmptyState } from '@/components/common/bits';
import { ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { WebLabWorkspace } from '@/components/web-lab/web-lab-workspace';
import { findWebLabStep } from '@/data/web-lab-steps';
import { useCodeT } from '@/i18n/code-strings';

export default function WebLabScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const t = useCodeT();
  const step = findWebLabStep(projectId);
  if (!step) {
    return (
      <Screen>
        <ScreenHeader fallback="/learn" />
        <EmptyState icon="code" title={t('notFound')} body="" action={t('back')} onAction={() => router.replace('/learn')} />
      </Screen>
    );
  }
  return <WebLabWorkspace key={step.id} step={step} />;
}
