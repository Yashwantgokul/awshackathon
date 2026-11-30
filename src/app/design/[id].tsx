import { Redirect, useLocalSearchParams } from 'expo-router';

import { LiveLabScreen } from '@/components/design/live-lab-screen';
import { liveScenario } from '@/data/design-scenarios';

export default function LiveDesignScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scenario = liveScenario(id ?? '');
  if (scenario?.subject) {
    return <Redirect href={{ pathname: '/subject-labs/[subject]/[id]', params: { subject: scenario.subject, id: scenario.id } }} />;
  }
  return <LiveLabScreen scenario={scenario} catalog="/design" />;
}
