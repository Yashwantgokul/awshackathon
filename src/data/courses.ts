import type { Category, Course } from '@/types/course';

export const categories: Category[] = [
  { id: 'linux', title: 'Linux', short: 'Linux' },
  { id: 'servers', title: 'Servers & Web', short: 'Servers' },
  { id: 'design', title: 'System Design', short: 'Design' },
  { id: 'ops', title: 'On-Call', short: 'On-call' },
  { id: 'coding', title: 'Web Development', short: 'Web dev' },
  { id: 'dsa', title: 'DSA & Coding', short: 'DSA' },
];

export const courses: Course[] = [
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
    id: 'servers',
    badge: { name: 'Server Starter', art: 'mug' },
    title: 'Servers & the Web',
    kicker: 'STAGE 2',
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
    id: 'on-call',
    badge: { name: 'On-Call Hero', art: 'keys' },
    title: 'On-Call: Keep It Running',
    kicker: 'STAGE 3 · INCIDENTS',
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
    kicker: 'STAGE 4 · PRO',
    description: 'Design systems for millions of users. Caches, queues, replicas and the trade-offs between them.',
    category: 'design',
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
