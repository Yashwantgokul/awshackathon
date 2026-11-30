import type { LabSubject } from '@/types/design';

export const labSubjects = [
  { id: 'cn', title: 'Computer Networks', detail: 'Video delivery and network performance', icon: 'globe' },
  { id: 'dbms', title: 'DBMS', detail: 'Sharding, caching and database performance', icon: 'layers' },
  { id: 'os', title: 'Operating Systems', detail: 'Scheduling, queues and resource management', icon: 'monitor' },
] as const satisfies readonly { id: LabSubject; title: string; detail: string; icon: string }[];
