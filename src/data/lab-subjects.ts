import type { LabSubject } from '@/types/design';

export const labSubjects = [
  { id: 'cn', title: 'Computer Networks', detail: 'Video delivery and network performance', icon: 'globe' },
  { id: 'dbms', title: 'DBMS', detail: 'Sharding, caching and database performance', icon: 'layers' },
  { id: 'os', title: 'Operating Systems', detail: 'Scheduling, queues and resource management', icon: 'monitor' },
] as const satisfies readonly { id: LabSubject; title: string; detail: string; icon: string }[];

/** More challenges planned for each subject lab. They show as "coming soon" cards under the live scenario. */
export const upcomingLabs: Record<LabSubject, { title: string; tagline: string; moment: string }[]> = {
  cn: [
    { title: 'Match Day Packet Loss', tagline: 'TCP, retransmission and congestion', moment: 'During the final over the stream freezes for thousands of viewers at once.' },
    { title: 'The DNS Blackout', tagline: 'DNS, caching and failover', moment: 'The site is up, but nobody can reach it by name.' },
  ],
  dbms: [
    { title: 'Month-End Slow Query', tagline: 'Indexes and query plans', moment: 'The marks report takes nine seconds, and only on the last day of the month.' },
    { title: 'The Double Booking', tagline: 'Transactions and locks', moment: 'Two students book the last seat at the same instant, and both get a ticket.' },
  ],
  os: [
    { title: 'Exam Server Out of Memory', tagline: 'Memory, paging and swapping', moment: 'Half way through the exam the server starts killing processes at random.' },
    { title: 'Deadlock at the Library', tagline: 'Locks, deadlock and recovery', moment: 'Two services each wait for the other, and neither ever finishes.' },
  ],
};
