import { curriculumBriefs, curriculumQuizMap, curriculumTasks } from './curriculum';
import { linuxLessons } from './linux-lessons';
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

/** Short-form content for the supporting courses. */
const briefs: Record<string, { body: string; points: string[]; tip: string }> = {
  'wd-1-1': {
    body: 'Every website is built from HTML. Tags tell the browser what each piece of the page is.',
    points: ['<h1> makes the biggest heading.', '<p> makes a paragraph.', 'Most tags need a closing tag, like </p>.'],
    tip: 'Open the Web Lab, type your tags, and watch the Preview tab update.',
  },
  'wd-1-2': {
    body: 'Pages become useful when they have pictures, links and lists.',
    points: ['<img> shows a picture. Its alt text describes it.', '<a href="..."> links to another page.', '<ul> holds a list of <li> items.'],
    tip: 'Good alt text helps people who use screen readers.',
  },
  'wd-1-3': {
    body: 'CSS controls how a page looks. A rule picks an element, then sets its properties.',
    points: ['color changes the text colour.', 'background-color fills the area behind it.', 'padding adds space inside an element.'],
    tip: 'Write CSS in the CSS tab. Your page already links to it.',
  },
  'wd-1-4': {
    body: 'Every element is a box. Flexbox arranges the boxes inside a parent.',
    points: ['display: flex puts children in a row.', 'gap adds space between them.', 'border-radius rounds the corners.'],
    tip: 'Once this card looks good, tap Deploy to publish it and share the link.',
  },
};

export function getLessonSections(lessonId: string): LessonSection[] | null {
  const linux = linuxLessons[lessonId];
  if (linux) return linux;
  const lesson = curriculumBriefs[lessonId];
  if (lesson) {
    return [
      {
        heading: 'The idea',
        ask: lesson.ask,
        blocks: [
          { type: 'text', body: lesson.body },
          { type: 'steps', title: 'Key points', items: lesson.points },
        ],
      },
      {
        heading: 'Remember',
        blocks: [
          { type: 'tip', body: lesson.tip },
          ...(lesson.secret ? [{ type: 'analogy' as const, title: 'Secret mission', body: lesson.secret }] : []),
        ],
      },
    ];
  }
  const brief = briefs[lessonId];
  if (!brief) return null;
  return [
    {
      heading: 'The idea',
      blocks: [
        { type: 'text', body: brief.body },
        { type: 'steps', title: 'Key points', items: brief.points },
      ],
    },
    { heading: 'Remember', blocks: [{ type: 'tip', body: brief.tip }] },
  ];
}

export const lessonQuizzes: Record<string, string> = {
  ...curriculumQuizMap,
  'lx-2-2': 'quiz-linux-ls',
  'lx-5-4': 'quiz-find',
  'lx-7-3': 'quiz-permissions',
  'lx-8-4': 'quiz-system',
  'lx-9-4': 'quiz-network',
  'lx-10-5': 'quiz-scripts',
};
