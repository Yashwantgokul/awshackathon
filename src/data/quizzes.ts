import type { Quiz } from '@/types/lesson';

import { courseQuizzes } from './course-quizzes';
import { curriculumQuizzes } from './curriculum';
import { linuxQuizzes } from './linux-quizzes';

export const quizzes: Quiz[] = [
  {
    id: 'quiz-linux-ls',
    title: 'Listing files',
    lessonId: 'lx-2-2',
    questions: [
      {
        id: 'q1',
        prompt: 'Which command lists the contents of a folder?',
        options: ['pwd', 'ls', 'cd', 'touch'],
        answer: 1,
        explanation: 'ls is short for "list".',
      },
      {
        id: 'q2',
        prompt: 'Which command shows the folder you are in right now?',
        options: ['pwd', 'mkdir', 'clear', 'ls'],
        answer: 0,
        explanation: 'pwd prints your working directory.',
      },
      {
        id: 'q3',
        prompt: 'What does  cd ..  do?',
        options: ['Deletes everything', 'Goes up one folder', 'Creates two folders', 'Clears the screen'],
        answer: 1,
        explanation: '.. always means the parent folder, one level up.',
      },
    ],
  },
  ...curriculumQuizzes,
  ...linuxQuizzes,
  ...courseQuizzes,
];
