import type { Achievement } from '@/types/user';

export const achievements: Achievement[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Completed your first lesson.',
    sticker: 'pipRocket',
    tone: 'violet',
  },
  {
    id: 'five-day-streak',
    title: 'Five-Day Streak',
    description: 'Learned for five days in a row.',
    sticker: 'flame',
    tone: 'orange',
  },
  {
    id: 'explorer',
    title: 'Explorer',
    description: 'Opened your first virtual workspace.',
    sticker: 'globe',
    tone: 'charcoal',
  },
  {
    id: 'file-master',
    title: 'File Master',
    description: 'Completed the Files and Folders module.',
    sticker: 'pipDetective',
    tone: 'yellow',
  },
  {
    id: 'linux-beginner',
    title: 'Linux Beginner',
    description: 'Completed your first Linux lesson.',
    sticker: 'pipCoffee',
    tone: 'green',
  },
  {
    id: 'quiz-whiz',
    title: 'Quiz Whiz',
    description: 'Scored 100% on a quiz.',
    sticker: 'pipThinking',
    tone: 'lilac',
  },
  {
    id: 'course-complete',
    title: 'Graduate',
    description: 'Finished every lesson in a course.',
    sticker: 'pipWizard',
    tone: 'violet',
  },
];
