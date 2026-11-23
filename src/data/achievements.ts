import type { Achievement } from '@/types/user';

export const achievements: Achievement[] = [
  { id: 'first-step', title: 'First Step', description: 'Complete your first lesson.', art: 'sprout', tone: 'green' },
  { id: 'main-character', title: 'Main Character', description: 'Create your avatar.', art: 'mainCharacter', tone: 'lilac' },
  { id: 'explorer', title: 'Explorer', description: 'Open your first virtual computer.', art: 'pickaxe', tone: 'charcoal' },
  { id: 'linux-beginner', title: 'Hello, Terminal', description: 'Finish your first Linux lesson.', art: 'terminal', tone: 'charcoal' },
  { id: 'five-day-streak', title: 'On Fire', description: 'Learn five days in a row.', art: 'fireHand', tone: 'orange' },
  { id: 'week-warrior', title: 'Week Warrior', description: 'Keep a seven-day streak.', art: 'sun', tone: 'orange' },
  { id: 'file-master', title: 'File Master', description: 'Finish the Files and Folders module.', art: 'briefcase', tone: 'yellow' },
  { id: 'quiz-whiz', title: 'Mind Reader', description: 'Score 100% on a quiz.', art: 'orb', tone: 'lilac' },
  { id: 'locked-in', title: 'Locked In', description: 'Complete ten lessons.', art: 'flex', tone: 'yellow' },
  { id: 'badge-hunter', title: 'Badge Hunter', description: 'Earn three chapter badges.', art: 'pennant', tone: 'violet' },
  { id: 'coin-collector', title: 'Pocket Money', description: 'Save up 250 coins.', art: 'coinStack', tone: 'yellow' },
  { id: 'rising-star', title: 'Rising Star', description: 'Earn 1,000 XP.', art: 'starPerson', tone: 'violet' },
  { id: 'course-complete', title: 'Graduate', description: 'Finish every lesson in a course.', art: 'trophy', tone: 'violet' },
  { id: 'first-website', title: 'First Website', description: 'Publish your first website.', art: 'starPerson', tone: 'orange' },
];
