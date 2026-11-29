import { curriculumBriefs, curriculumQuizMap, curriculumTasks } from './curriculum';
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
  'lx-1-1': {
    body: 'A shell is the program inside the terminal that reads your commands and runs them.',
    points: ['You type a command.', 'The shell runs it.', 'The result appears below.'],
    tip: 'The most common shell on Linux is called bash.',
  },
  'lx-1-2': {
    body: 'Time to type real commands. You will check where you are, then make a folder.',
    points: ['pwd shows your location.', 'mkdir makes a folder.', 'ls lists what is there.'],
    tip: 'Use the help command any time to see what is available.',
  },
  'lx-1-3': {
    body: 'The prompt tells you who you are, which computer you are on and which folder you are in.',
    points: ['student is your user name.', 'uptime is the computer name.', '~ means your home folder.'],
    tip: 'The $ sign means the computer is ready for your next command.',
  },
  'lx-2-1': {
    body: 'touch creates a new, empty file. It is the quickest way to make a file from the terminal.',
    points: ['touch notes.txt creates notes.txt.', 'Run ls to see it.', 'Running it again does no harm.'],
    tip: 'File names cannot contain the / character.',
  },
  'lx-2-2': {
    body: 'ls lists the contents of a folder. Folders and files appear side by side.',
    points: ['ls lists the current folder.', 'ls Documents lists another folder.', 'Folders end with / in Uptime.'],
    tip: 'If ls shows nothing, the folder is empty.',
  },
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
};
