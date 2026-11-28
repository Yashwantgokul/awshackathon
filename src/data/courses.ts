import type { Category, Course } from '@/types/course';

export const categories: Category[] = [
  { id: 'fundamentals', title: 'Computer Basics', short: 'Basics' },
  { id: 'linux', title: 'Linux', short: 'Linux' },
  { id: 'git', title: 'Git & GitHub', short: 'Git' },
  { id: 'servers', title: 'Servers & Web', short: 'Servers' },
  { id: 'cloud', title: 'Cloud & AWS', short: 'Cloud' },
  { id: 'ops', title: 'On-Call', short: 'On-call' },
  { id: 'coding', title: 'Web Development', short: 'Web dev' },
  { id: 'dsa', title: 'DSA & Coding', short: 'DSA' },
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
    title: 'Linux Terminal',
    kicker: 'STAGE 1 · HANDS-ON LAB',
    description: 'Talk to a computer by typing. The commands real engineers use every single day.',
    category: 'linux',
    difficulty: 'Beginner',
    tone: 'charcoal',
    art: 'terminal',
    outcomes: [
      'Move around any computer without a mouse',
      'Create, copy, move and delete files safely',
      'Search files and logs with grep and find',
      'Chain commands with pipes like a pro',
    ],
    modules: [
      {
        id: 'lx-1',
        badge: { name: 'Shell Explorer', art: 'ruby' },
        title: 'Hello, shell',
        lessons: [
          { id: 'lx-1-1', title: 'What is a shell?', minutes: 6, kind: 'read' },
          { id: 'lx-1-2', title: 'Your first commands', minutes: 10, kind: 'lab' },
          { id: 'lx-1-3', title: 'Reading the prompt', minutes: 6, kind: 'read' },
        ],
      },
      {
        id: 'lx-2',
        badge: { name: 'File Forger', art: 'chalice' },
        title: 'Making things',
        lessons: [
          { id: 'lx-2-1', title: 'Creating files with touch', minutes: 9, kind: 'lab' },
          { id: 'lx-2-2', title: 'Listing with ls', minutes: 7, kind: 'quiz' },
          { id: 'lx-2-3', title: 'Build a project folder', minutes: 10, kind: 'lab' },
        ],
      },
      {
        id: 'lx-3',
        badge: { name: 'Pathfinder', art: 'planet' },
        title: 'Moving around',
        lessons: [
          { id: 'lx-3-1', title: 'cd and paths', minutes: 7, kind: 'read' },
          { id: 'lx-3-2', title: 'Absolute vs relative', minutes: 7, kind: 'read' },
          { id: 'lx-3-3', title: 'Deep dive: nested folders', minutes: 10, kind: 'lab' },
        ],
      },
      {
        id: 'lx-4',
        badge: { name: 'Tidy Operator', art: 'crate' },
        title: 'Copy, move, delete',
        lessons: [
          { id: 'lx-4-1', title: 'Hidden files with ls -a', minutes: 6, kind: 'read' },
          { id: 'lx-4-2', title: 'cp and mv', minutes: 8, kind: 'read' },
          { id: 'lx-4-3', title: 'rm without regret', minutes: 7, kind: 'read' },
        ],
      },
      {
        id: 'lx-5',
        badge: { name: 'Log Detective', art: 'orb' },
        title: 'Finding things',
        lessons: [
          { id: 'lx-5-1', title: 'grep: search inside files', minutes: 8, kind: 'read' },
          { id: 'lx-5-2', title: 'find: search for files', minutes: 8, kind: 'read' },
          { id: 'lx-5-3', title: 'head, tail and big logs', minutes: 7, kind: 'read' },
        ],
      },
      {
        id: 'lx-6',
        badge: { name: 'Pipe Master', art: 'loop' },
        title: 'Pipes and power',
        lessons: [
          { id: 'lx-6-1', title: 'The pipe |', minutes: 8, kind: 'read' },
          { id: 'lx-6-2', title: 'Redirects > and >>', minutes: 7, kind: 'read' },
          { id: 'lx-6-3', title: 'Pipes quiz', minutes: 6, kind: 'quiz' },
        ],
      },
      {
        id: 'lx-7',
        badge: { name: 'Gatekeeper', art: 'crest' },
        title: 'Who can do what',
        lessons: [
          { id: 'lx-7-1', title: 'Users and permissions', minutes: 8, kind: 'read' },
          { id: 'lx-7-2', title: 'chmod and running scripts', minutes: 8, kind: 'read' },
        ],
      },
    ],
  },
  {
    id: 'git-github',
    badge: { name: 'Version Voyager', art: 'stack' },
    title: 'Git & GitHub',
    kicker: 'STAGE 2',
    description: 'Save every version of your work, undo mistakes and build with a team.',
    category: 'git',
    difficulty: 'Beginner',
    tone: 'orange',
    art: 'folders',
    outcomes: [
      'Track a project with commits',
      'Travel back in history to undo mistakes',
      'Work on branches and merge them',
      'Fix a merge conflict without panicking',
    ],
    modules: [
      {
        id: 'git-1',
        badge: { name: 'Snapshot Taker', art: 'capsule' },
        title: 'Why version control',
        lessons: [
          { id: 'git-1-1', title: 'Undo for whole projects', minutes: 6, kind: 'read' },
          { id: 'git-1-2', title: 'Repos, commits and history', minutes: 7, kind: 'read' },
        ],
      },
      {
        id: 'git-2',
        badge: { name: 'First Commit', art: 'page' },
        title: 'Your first repo',
        lessons: [
          { id: 'git-2-1', title: 'git init and git status', minutes: 7, kind: 'read' },
          { id: 'git-2-2', title: 'add and commit', minutes: 8, kind: 'read' },
          { id: 'git-2-3', title: 'Time travel with log and restore', minutes: 8, kind: 'read' },
        ],
      },
      {
        id: 'git-3',
        badge: { name: 'Branch Walker', art: 'chip' },
        title: 'Branches and merges',
        lessons: [
          { id: 'git-3-1', title: 'Branches are parallel worlds', minutes: 7, kind: 'read' },
          { id: 'git-3-2', title: 'Merging and conflicts', minutes: 9, kind: 'read' },
          { id: 'git-3-3', title: 'Git quiz', minutes: 6, kind: 'quiz' },
        ],
      },
      {
        id: 'git-4',
        badge: { name: 'Open Sourcerer', art: 'bubble' },
        title: 'GitHub and teamwork',
        lessons: [
          { id: 'git-4-1', title: 'Remotes, push and pull', minutes: 8, kind: 'read' },
          { id: 'git-4-2', title: 'Pull requests and reviews', minutes: 8, kind: 'read' },
        ],
      },
    ],
  },
  {
    id: 'servers',
    badge: { name: 'Server Starter', art: 'mug' },
    title: 'Servers & the Web',
    kicker: 'STAGE 3',
    description: 'What really happens when you open a website, and how to run one yourself.',
    category: 'servers',
    difficulty: 'Intermediate',
    tone: 'lilac',
    art: 'computer',
    outcomes: [
      'Explain clients, servers, ports and DNS',
      'Read HTTP status codes like a doctor',
      'Run a web server and read its logs',
    ],
    modules: [
      {
        id: 'srv-1',
        badge: { name: 'Packet Pilot', art: 'signal' },
        title: 'How the web works',
        lessons: [
          { id: 'srv-1-1', title: 'Clients and servers', minutes: 7, kind: 'read' },
          { id: 'srv-1-2', title: 'IP, ports and DNS', minutes: 8, kind: 'read' },
          { id: 'srv-1-3', title: 'HTTP and status codes', minutes: 8, kind: 'quiz' },
        ],
      },
      {
        id: 'srv-2',
        badge: { name: 'Host Hero', art: 'screen' },
        title: 'Run your own server',
        lessons: [
          { id: 'srv-2-1', title: 'SSH: a terminal far away', minutes: 7, kind: 'read' },
          { id: 'srv-2-2', title: 'Serving a web page', minutes: 8, kind: 'read' },
          { id: 'srv-2-3', title: 'Logs and processes', minutes: 8, kind: 'read' },
        ],
      },
    ],
  },
  {
    id: 'aws-cloud',
    badge: { name: 'Cloud Captain', art: 'globe' },
    title: 'Cloud on AWS',
    kicker: 'STAGE 4 · AWS',
    description: 'Rent the world’s computers by the minute. Host sites, launch servers, store data.',
    category: 'cloud',
    difficulty: 'Intermediate',
    tone: 'yellow',
    art: 'globe',
    outcomes: [
      'Explain regions, pay-as-you-go and the free tier',
      'Host a static website on S3',
      'Launch an EC2 server and lock it down',
      'Build an API with Lambda',
    ],
    modules: [
      {
        id: 'aws-1',
        badge: { name: 'Sky Walker', art: 'bubble' },
        title: 'What is the cloud?',
        lessons: [
          { id: 'aws-1-1', title: 'Someone else’s computer', minutes: 6, kind: 'read' },
          { id: 'aws-1-2', title: 'Regions and the free tier', minutes: 7, kind: 'read' },
        ],
      },
      {
        id: 'aws-2',
        badge: { name: 'Bucket Boss', art: 'cabinet' },
        title: 'Storage and servers',
        lessons: [
          { id: 'aws-2-1', title: 'S3: files in the cloud', minutes: 8, kind: 'read' },
          { id: 'aws-2-2', title: 'EC2: a server in minutes', minutes: 9, kind: 'read' },
          { id: 'aws-2-3', title: 'IAM: who can do what', minutes: 8, kind: 'read' },
        ],
      },
      {
        id: 'aws-3',
        badge: { name: 'Serverless Sage', art: 'bug' },
        title: 'Data and serverless',
        lessons: [
          { id: 'aws-3-1', title: 'RDS or DynamoDB?', minutes: 8, kind: 'read' },
          { id: 'aws-3-2', title: 'Lambda and API Gateway', minutes: 9, kind: 'read' },
          { id: 'aws-3-3', title: 'Cloud quiz', minutes: 6, kind: 'quiz' },
        ],
      },
    ],
  },
  {
    id: 'on-call',
    badge: { name: 'On-Call Hero', art: 'keys' },
    title: 'On-Call: Keep It Running',
    kicker: 'STAGE 5 · INCIDENTS',
    description: 'The site is down at 2 AM. Read the signals, find the root cause, fix it fast.',
    category: 'ops',
    difficulty: 'Intermediate',
    tone: 'green',
    art: 'keyboard',
    outcomes: [
      'Tell logs, metrics and alerts apart',
      'Debug the five most common outages',
      'Write a calm, blameless incident report',
    ],
    modules: [
      {
        id: 'oc-1',
        badge: { name: 'Signal Reader', art: 'chart' },
        title: 'Reading the signals',
        lessons: [
          { id: 'oc-1-1', title: 'Logs, metrics and alerts', minutes: 7, kind: 'read' },
          { id: 'oc-1-2', title: 'How to debug calmly', minutes: 7, kind: 'read' },
        ],
      },
      {
        id: 'oc-2',
        badge: { name: 'Firefighter', art: 'brush' },
        title: 'Classic incidents',
        lessons: [
          { id: 'oc-2-1', title: 'The 502: server down', minutes: 8, kind: 'read' },
          { id: 'oc-2-2', title: 'Slow page: the missing index', minutes: 8, kind: 'read' },
          { id: 'oc-2-3', title: 'Disk full and out of memory', minutes: 8, kind: 'read' },
          { id: 'oc-2-4', title: 'Incident quiz', minutes: 6, kind: 'quiz' },
        ],
      },
    ],
  },
  {
    id: 'system-design',
    badge: { name: 'Architect', art: 'trophy' },
    title: 'System Design',
    kicker: 'STAGE 6 · PRO',
    description: 'Design systems for millions of users. Caches, queues, replicas and the trade-offs between them.',
    category: 'cloud',
    difficulty: 'Advanced',
    tone: 'violet',
    art: 'docs',
    outcomes: [
      'Scale a service from 1 to 1 million users',
      'Know when to add a cache, queue or replica',
      'Reason about latency, cost and trade-offs',
    ],
    modules: [
      {
        id: 'sd-1',
        badge: { name: 'Scale Seeker', art: 'palette' },
        title: 'Thinking in systems',
        lessons: [
          { id: 'sd-1-1', title: 'Latency, throughput and cost', minutes: 8, kind: 'read' },
          { id: 'sd-1-2', title: 'Caching: the fastest fix', minutes: 8, kind: 'read' },
          { id: 'sd-1-3', title: 'Queues: do it later', minutes: 8, kind: 'read' },
          { id: 'sd-1-4', title: 'Replicas and sharding', minutes: 9, kind: 'read' },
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
