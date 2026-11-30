import { Redirect, useLocalSearchParams } from 'expo-router';

import { LiveLabScreen } from '@/components/design/live-lab-screen';
import { liveScenario } from '@/data/design-scenarios';
import { labSubjects } from '@/data/lab-subjects';

export default function SubjectLabActivity() {
  const { id, subject } = useLocalSearchParams<{ id: string; subject: string }>();
  const catalog = labSubjects.find((item) => item.id === subject);
  if (!catalog) return <Redirect href="/labs" />;
  const back = { pathname: '/subject-labs/[subject]', params: { subject: catalog.id } } as const;
  const scenario = liveScenario(id ?? '');
  if (!scenario || scenario.subject !== catalog.id) return <Redirect href={back} />;
  return <LiveLabScreen scenario={scenario} catalog={back} />;
}
