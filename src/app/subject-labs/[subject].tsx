import { Redirect, useLocalSearchParams } from 'expo-router';

import { LabCatalog } from '@/components/design/lab-catalog';
import { labSubjects } from '@/data/lab-subjects';

export default function SubjectLabCatalog() {
  const { subject } = useLocalSearchParams<{ subject: string }>();
  const catalog = labSubjects.find((item) => item.id === subject);
  if (!catalog) return <Redirect href="/labs" />;
  return <LabCatalog key={catalog.id} subject={catalog.id} title={`${catalog.title} Lab`} />;
}
