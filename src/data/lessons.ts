import { curriculumQuizMap, curriculumTasks } from './curriculum';
import { designLessons } from './design-lessons';
import { linuxLessons } from './linux-lessons';
import { oncallLessons } from './oncall-lessons';
import { serversLessons } from './servers-lessons';
import { webLessons } from './web-lessons';
import type { LabTask } from '@/types/lab';
import type { LessonSection } from '@/types/lesson';

const HOME = '/home/student';

export const labTasks: Record<string, LabTask> = {
  ...curriculumTasks,
  'lx-1-2': {
    id: 'task-projects-dir',
    title: 'Your first command',
    goal: 'Create a folder named projects using mkdir',
    instructions: [
      'Open Terminal.',
      'Type  pwd  to see where you are.',
      'Type  mkdir projects  and press Run.',
      'Type  ls  to confirm it is there.',
    ],
    hint: 'Commands are lowercase. Leave one space between mkdir and the folder name.',
    check: { kind: 'dirExists', path: `${HOME}/projects` },
  },
  'lx-10-2': {
    id: 'task-first-script',
    title: 'Create your script file',
    goal: 'Create a file named hello.sh in your home folder',
    instructions: [
      'Open Terminal.',
      'Type  touch hello.sh  and press Run.',
      'Type  ls  and look for hello.sh.',
      'In the Linux computer lab you can also add the lines and run it with ./hello.sh',
    ],
    hint: 'Scripts usually end in .sh. Run  pwd  if you are not sure you are in your home folder.',
    check: { kind: 'fileExists', path: `${HOME}/hello.sh` },
  },
  'lx-2-1': {
    id: 'task-notes-file',
    title: 'Create an empty file',
    goal: 'Create a file named notes.txt in your home folder',
    instructions: [
      'Open Terminal.',
      'Type  touch notes.txt  and press Run.',
      'Type  ls  and look for notes.txt.',
    ],
    hint: 'touch creates an empty file. Do not forget the .txt ending.',
    check: { kind: 'fileExists', path: `${HOME}/notes.txt` },
  },

};

export function getLessonSections(lessonId: string): LessonSection[] | null {
  const authored = linuxLessons[lessonId] ?? serversLessons[lessonId] ?? oncallLessons[lessonId] ?? designLessons[lessonId] ?? webLessons[lessonId];
  if (authored) return authored;
  return null;
}

export const lessonQuizzes: Record<string, string> = {
  ...curriculumQuizMap,
  'lx-2-2': 'quiz-linux-ls',
  'lx-5-4': 'quiz-find',
  'lx-7-3': 'quiz-permissions',
  'lx-8-4': 'quiz-system',
  'lx-9-4': 'quiz-network',
  'lx-10-5': 'quiz-scripts',
  'srv-3-4': 'quiz-servers',
  'oc-3-3': 'quiz-oncall',
  'sd-4-4': 'quiz-design',
  'wd-3-3': 'quiz-web',
};
