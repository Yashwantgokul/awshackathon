import type { Category, Course } from '@/types/course';

export const categories: Category[] = [
  { id: 'fundamentals', title: 'Computer Fundamentals', short: 'Fundamentals' },
  { id: 'files', title: 'File Management', short: 'Files' },
  { id: 'linux', title: 'Linux Basics', short: 'Linux' },
  { id: 'productivity', title: 'Productivity Skills', short: 'Productivity' },
  { id: 'digital', title: 'Digital Literacy', short: 'Digital life' },
  { id: 'coding', title: 'Web Development', short: 'Web dev' },
];

export const courses: Course[] = [
  {
    id: 'my-first-computer',
    badge: { name: 'Computer Champ', art: 'trophy' },
    title: 'My First Computer',
    kicker: 'START HERE',
    description:
      'Learn the fundamentals of using a computer through simple, practical exercises.',
    category: 'fundamentals',
    difficulty: 'Beginner',
    tone: 'violet',
    art: 'computer',
    outcomes: [
      'Know what an operating system does',
      'Create, rename and organise folders',
      'Write and save your first document',
      'Run your first Linux commands',
    ],
    modules: [
      {
        id: 'mfc-1',
        badge: { name: 'Computer Whisperer', art: 'screen' },
        title: 'Understanding Computers',
        lessons: [
          { id: 'mfc-1-1', title: 'What is an operating system?', minutes: 6, kind: 'read' },
          { id: 'mfc-1-2', title: 'Understanding the desktop', minutes: 7, kind: 'read' },
          { id: 'mfc-1-3', title: 'Getting familiar with files', minutes: 8, kind: 'quiz' },
        ],
      },
      {
        id: 'mfc-2',
        badge: { name: 'Folder Keeper', art: 'cabinet' },
        title: 'Files and Folders',
        lessons: [
          { id: 'mfc-2-1', title: 'Creating your first folder', minutes: 10, kind: 'lab' },
          { id: 'mfc-2-2', title: 'Renaming files', minutes: 7, kind: 'quiz' },
          { id: 'mfc-2-3', title: 'Moving and organising files', minutes: 9, kind: 'read' },
        ],
      },
      {
        id: 'mfc-3',
        badge: { name: 'Wordsmith', art: 'page' },
        title: 'Working with Documents',
        lessons: [
          { id: 'mfc-3-1', title: 'Creating documents', minutes: 8, kind: 'read' },
          { id: 'mfc-3-2', title: 'Editing text', minutes: 8, kind: 'read' },
          { id: 'mfc-3-3', title: 'Saving your work', minutes: 6, kind: 'read' },
        ],
      },
      {
        id: 'mfc-4',
        badge: { name: 'Shell Starter', art: 'capsule' },
        title: 'Linux Fundamentals',
        lessons: [
          { id: 'mfc-4-1', title: 'Understanding the terminal', minutes: 8, kind: 'read' },
          { id: 'mfc-4-2', title: 'Basic Linux commands', minutes: 12, kind: 'lab' },
          { id: 'mfc-4-3', title: 'Navigating directories', minutes: 10, kind: 'read' },
        ],
      },
    ],
  },
  {
    id: 'linux-basics',
    badge: { name: 'Terminal Titan', art: 'terminal' },
    title: 'Linux Terminal Basics',
    kicker: 'HANDS-ON LAB',
    description: 'Talk to a computer by typing. Learn the commands real engineers use every day.',
    category: 'linux',
    difficulty: 'Beginner',
    tone: 'charcoal',
    art: 'terminal',
    outcomes: [
      'Read and understand the terminal prompt',
      'Create files and folders with commands',
      'Move around folders without a mouse',
    ],
    modules: [
      {
        id: 'lx-1',
        badge: { name: 'Shell Explorer', art: 'ruby' },
        title: 'Meet the shell',
        lessons: [
          { id: 'lx-1-1', title: 'What is a shell?', minutes: 6, kind: 'read' },
          { id: 'lx-1-2', title: 'Your first commands', minutes: 10, kind: 'lab' },
          { id: 'lx-1-3', title: 'Reading the prompt', minutes: 6, kind: 'read' },
        ],
      },
      {
        id: 'lx-2',
        badge: { name: 'File Forger', art: 'chalice' },
        title: 'Working with files',
        lessons: [
          { id: 'lx-2-1', title: 'Creating files with touch', minutes: 9, kind: 'lab' },
          { id: 'lx-2-2', title: 'Listing with ls', minutes: 7, kind: 'quiz' },
        ],
      },
    ],
  },
  {
    id: 'organise-like-a-pro',
    badge: { name: 'Master Organiser', art: 'stack' },
    title: 'Organise Like a Pro',
    kicker: 'FILE MANAGEMENT',
    description: 'Build folder habits that keep school work easy to find, months later.',
    category: 'files',
    difficulty: 'Beginner',
    tone: 'orange',
    art: 'folders',
    outcomes: [
      'Plan a folder structure for school work',
      'Name files so you can always find them',
      'Copy, move and delete files safely',
    ],
    modules: [
      {
        id: 'org-1',
        badge: { name: 'Tidy Mind', art: 'crate' },
        title: 'Folder thinking',
        lessons: [
          { id: 'org-1-1', title: 'Why structure matters', minutes: 5, kind: 'read' },
          { id: 'org-1-2', title: 'Naming things well', minutes: 6, kind: 'read' },
          { id: 'org-1-3', title: 'A home for school work', minutes: 10, kind: 'lab' },
        ],
      },
      {
        id: 'org-2',
        badge: { name: 'File Juggler', art: 'loop' },
        title: 'Everyday file tasks',
        lessons: [
          { id: 'org-2-1', title: 'Copy or move?', minutes: 6, kind: 'read' },
          { id: 'org-2-2', title: 'Deleting safely', minutes: 5, kind: 'read' },
        ],
      },
    ],
  },
  {
    id: 'write-edit-save',
    badge: { name: 'Published Author', art: 'mug' },
    title: 'Write, Edit, Save',
    kicker: 'PRODUCTIVITY',
    description: 'Create clean documents for assignments, applications and notes.',
    category: 'productivity',
    difficulty: 'Beginner',
    tone: 'yellow',
    art: 'docs',
    outcomes: [
      'Open a text editor and start a document',
      'Edit, select and format text',
      'Save and share your work',
    ],
    modules: [
      {
        id: 'doc-1',
        badge: { name: 'Page Maker', art: 'brush' },
        title: 'Documents 101',
        lessons: [
          { id: 'doc-1-1', title: 'Opening a text editor', minutes: 5, kind: 'read' },
          { id: 'doc-1-2', title: 'Typing and selecting', minutes: 7, kind: 'read' },
          { id: 'doc-1-3', title: 'Headings and lists', minutes: 7, kind: 'read' },
        ],
      },
    ],
  },
  {
    id: 'safe-and-smart',
    badge: { name: 'Net Navigator', art: 'globe' },
    title: 'Safe & Smart Online',
    kicker: 'DIGITAL LITERACY',
    description: 'Protect your accounts, spot scams and judge what you read online.',
    category: 'digital',
    difficulty: 'Beginner',
    tone: 'green',
    art: 'globe',
    outcomes: [
      'Create strong, memorable passwords',
      'Recognise common online scams',
      'Check if a source can be trusted',
    ],
    modules: [
      {
        id: 'web-1',
        badge: { name: 'Web Guardian', art: 'planet' },
        title: 'Staying safe',
        lessons: [
          { id: 'web-1-1', title: 'Strong passwords', minutes: 6, kind: 'read' },
          { id: 'web-1-2', title: 'Spotting scams', minutes: 7, kind: 'read' },
          { id: 'web-1-3', title: 'Is this source reliable?', minutes: 7, kind: 'read' },
        ],
      },
    ],
  },
  {
    id: 'keyboard-confidence',
    badge: { name: 'Speed Typist', art: 'keys' },
    title: 'Keyboard Confidence',
    kicker: 'FUNDAMENTALS',
    description: 'Find your way around a physical keyboard and learn time-saving shortcuts.',
    category: 'fundamentals',
    difficulty: 'Intermediate',
    tone: 'lilac',
    art: 'keyboard',
    outcomes: ['Type using the home row', 'Use copy, paste and undo shortcuts'],
    modules: [
      {
        id: 'kb-1',
        badge: { name: 'Key Master', art: 'chip' },
        title: 'Finding your keys',
        lessons: [
          { id: 'kb-1-1', title: 'The home row', minutes: 6, kind: 'read' },
          { id: 'kb-1-2', title: 'Shortcuts that save time', minutes: 7, kind: 'read' },
        ],
      },
    ],
  },
  {
    id: 'web-dev',
    badge: { name: 'Web Maker', art: 'globe' },
    title: 'Build Your First Website',
    kicker: 'WEB DEVELOPMENT',
    description: 'Learn HTML and CSS on your phone, then publish a real website you can share.',
    category: 'coding',
    difficulty: 'Beginner',
    tone: 'orange',
    art: 'globe',
    outcomes: [
      'Write real HTML pages',
      'Style them with CSS',
      'Build a layout with flexbox',
      'Publish a site with its own link',
    ],
    modules: [
      {
        id: 'wd-1',
        badge: { name: 'Page Builder', art: 'screen' },
        title: 'Your first web pages',
        lessons: [
          { id: 'wd-1-1', title: 'Hello page', minutes: 10, kind: 'lab' },
          { id: 'wd-1-2', title: 'About-me page', minutes: 12, kind: 'lab' },
          { id: 'wd-1-3', title: 'Make it pretty', minutes: 12, kind: 'lab' },
          { id: 'wd-1-4', title: 'Profile card', minutes: 14, kind: 'lab' },
        ],
      },
    ],
  },
];
