import type { LabTask } from '@/types/lab';
import type { Quiz } from '@/types/lesson';

/** Lab tasks and quizzes for the supporting courses. Lesson text lives in the *-lessons.ts files. */
const HOME = '/home/student';

export const curriculumTasks: Record<string, LabTask> = {
  'lx-2-3': {
    id: 'task-project-folder',
    title: 'Build a project folder',
    goal: 'Create projects/site with an index.html inside',
    instructions: [
      'Open Terminal.',
      'Type  mkdir projects  (skip if it exists).',
      'Type  cd projects  then  mkdir site',
      'Type  cd site  then  touch index.html',
      'Type  ls  to see your file.',
    ],
    hint: 'Use cd to step inside each folder before creating the next thing.',
    check: { kind: 'fileExists', path: `${HOME}/projects/site/index.html` },
    secret: 'Also add a README.md in the projects folder.',
  },
  'lx-3-3': {
    id: 'task-nested-folders',
    title: 'Nested folders',
    goal: 'Create school/2026/maths, three levels deep',
    instructions: [
      'Open Terminal and type  cd ~',
      'Type  mkdir school  then  cd school',
      'Type  mkdir 2026  then  cd 2026',
      'Type  mkdir maths  then  pwd  to see the full path.',
    ],
    hint: 'If you get lost, cd ~ always takes you home.',
    check: { kind: 'dirExists', path: `${HOME}/school/2026/maths` },
    secret: 'From inside maths, get back home using only cd .. commands.',
  },
};

export const curriculumQuizMap: Record<string, string> = {
  'lx-6-3': 'quiz-pipes',
  'srv-1-3': 'quiz-http',
  'oc-2-4': 'quiz-incidents',
};

export const curriculumQuizzes: Quiz[] = [
  {
    id: 'quiz-pipes',
    title: 'Pipes and redirects',
    lessonId: 'lx-6-3',
    questions: [
      { id: 'q1', prompt: 'What does the | symbol do?', options: ['Deletes output', 'Sends one command’s output into the next', 'Makes a folder', 'Runs as admin'], answer: 1, explanation: 'A pipe connects commands, left to right.' },
      { id: 'q2', prompt: 'Which keeps the existing contents of notes.txt?', options: ['echo hi > notes.txt', 'echo hi >> notes.txt', 'rm notes.txt', 'touch notes.txt'], answer: 1, explanation: '>> appends. A single > overwrites.' },
      { id: 'q3', prompt: 'How do you count the files in a folder?', options: ['ls | wc -l', 'count ls', 'ls > wc', 'grep files'], answer: 0, explanation: 'ls lists one per line and wc -l counts lines.' },
    ],
  },
  {
    id: 'quiz-http',
    title: 'HTTP and the web',
    lessonId: 'srv-1-3',
    questions: [
      { id: 'q1', prompt: 'What does status 404 mean?', options: ['Server crashed', 'Not found', 'Success', 'Too many requests'], answer: 1, explanation: '404: the server is fine but that page does not exist.' },
      { id: 'q2', prompt: 'Which status means success?', options: ['200', '301', '500', '403'], answer: 0, explanation: '2xx codes mean it worked.' },
      { id: 'q3', prompt: 'What does DNS do?', options: ['Encrypts traffic', 'Turns names into IP addresses', 'Stores files', 'Blocks hackers'], answer: 1, explanation: 'DNS is the internet’s phone book.' },
      { id: 'q4', prompt: 'Which port does HTTPS use?', options: ['22', '80', '443', '3306'], answer: 2, explanation: '443 is HTTPS, 80 is plain HTTP, 22 is SSH.' },
    ],
  },
  {
    id: 'quiz-incidents',
    title: 'Incident check',
    lessonId: 'oc-2-4',
    questions: [
      { id: 'q1', prompt: 'Users see 502 Bad Gateway. Most likely cause?', options: ['Wrong password', 'The app behind the load balancer is down', 'DNS is slow', 'The page was deleted'], answer: 1, explanation: '502: the front door works, the app behind it does not.' },
      { id: 'q2', prompt: 'One query takes 9 s. Best first fix?', options: ['Buy a bigger server', 'Add the right index', 'Restart everything', 'Delete the table'], answer: 1, explanation: 'Missing indexes are the classic cause of slow queries.' },
      { id: 'q3', prompt: 'What should you check first in an outage?', options: ['What changed recently', 'Your email', 'The office Wi-Fi', 'Nothing, wait'], answer: 0, explanation: 'Most outages follow a change, often a deploy.' },
      { id: 'q4', prompt: 'Which command shows free disk space?', options: ['df -h', 'ls -a', 'pwd', 'git status'], answer: 0, explanation: 'df -h shows disk usage in readable sizes.' },
    ],
  },
];
