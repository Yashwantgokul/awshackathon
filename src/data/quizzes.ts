import type { Quiz } from '@/types/lesson';

import { curriculumQuizzes } from './curriculum';

export const quizzes: Quiz[] = [
  {
    id: 'quiz-folders',
    title: 'Files and folders check',
    lessonId: 'mfc-2-2',
    questions: [
      {
        id: 'q1',
        prompt: 'What is a folder used for?',
        options: [
          'Making the computer run faster',
          'Organising files into groups',
          'Connecting to the internet',
          'Charging the battery',
        ],
        answer: 1,
        explanation: 'Folders group related files together, like bags that keep your belongings organised.',
      },
      {
        id: 'q2',
        prompt: 'What does the mkdir command do?',
        options: ['Deletes a folder', 'Lists files', 'Creates a new folder', 'Shows the date'],
        answer: 2,
        explanation: 'mkdir stands for "make directory". Directory is another word for folder.',
      },
      {
        id: 'q3',
        prompt: 'Which component stores your files, even when the power is off?',
        options: ['RAM (memory)', 'The screen', 'Storage (hard drive or SSD)', 'The keyboard'],
        answer: 2,
        explanation: 'Storage keeps files permanently. RAM only holds things while the computer is on.',
      },
      {
        id: 'q4',
        prompt: 'You rename holiday.jpg. Which new name is best?',
        options: ['holiday', 'beach-trip-2025.jpg', 'beach trip!!.txt', 'IMG_1.jpg'],
        answer: 1,
        explanation: 'It describes the photo, uses dashes instead of spaces, and keeps the .jpg ending.',
      },
    ],
  },
  {
    id: 'quiz-files-basics',
    title: 'Files basics',
    lessonId: 'mfc-1-3',
    questions: [
      {
        id: 'q1',
        prompt: 'What does the ending .txt tell the computer?',
        options: ['The file is a picture', 'The file is plain text', 'The file is a folder', 'The file is hidden'],
        answer: 1,
        explanation: 'The ending, or extension, describes the file type. .txt means plain text.',
      },
      {
        id: 'q2',
        prompt: 'What is an operating system?',
        options: ['A web browser', 'The main program that runs the computer', 'A type of keyboard', 'A game'],
        answer: 1,
        explanation: 'The OS manages apps, memory, files and hardware.',
      },
      {
        id: 'q3',
        prompt: 'Why should you save your work?',
        options: ['To move it from memory to storage', 'To print it', 'To delete it', 'To make it bigger'],
        answer: 0,
        explanation: 'Saving writes your work to storage, so it is kept after you close the app.',
      },
    ],
  },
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
];
