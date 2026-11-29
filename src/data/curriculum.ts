import type { LabTask } from '@/types/lab';
import type { Quiz } from '@/types/lesson';

/**
 * Lesson content for stages 1–6. Each lesson is a short conversation:
 * the student asks, the companion explains, then key points, a tip and an
 * optional secret mission for students who want more.
 */
export interface Brief {
  ask: string;
  body: string;
  points: string[];
  tip: string;
  /** Optional stretch goal, shown after the lesson. */
  secret?: string;
}

const HOME = '/home/student';

export const curriculumBriefs: Record<string, Brief> = {
  // Stage 2 · Servers & the web
  'srv-1-1': {
    ask: 'What actually happens when I open a website?',
    body: 'Your browser (the client) asks another computer (the server) for a page. The server sends it back. That is the web.',
    points: ['Client asks, server answers.', 'Servers run all day, waiting for requests.', 'One server can answer thousands of clients.'],
    tip: 'A server is just a computer running a program that listens for requests.',
  },
  'srv-1-2': {
    ask: 'How does my phone find google.com?',
    body: 'Every computer online has an IP address. DNS is the phone book that turns names into IPs. Ports pick which program answers.',
    points: ['DNS turns google.com into an IP.', 'Port 80 is HTTP, 443 is HTTPS.', 'Port 22 is SSH.'],
    tip: 'IP address = building. Port = flat number inside it.',
  },
  'srv-1-3': {
    ask: 'What do numbers like 200 and 404 mean?',
    body: 'HTTP is how browsers and servers talk. Every reply carries a status code that says how the request went.',
    points: ['200 means it worked.', '404 means the page was not found. 403 means you are not allowed.', '500 means the server itself failed.'],
    tip: '2xx worked, 3xx moved, 4xx check the request, 5xx check the server.',
  },
  'srv-2-1': {
    ask: 'How do I control a server that is far away?',
    body: 'SSH gives you a secure terminal on another computer. Everything you learnt in Linux works there too.',
    points: ['ssh student@server-ip connects.', 'Keys are safer than passwords.', 'exit closes the connection.'],
    tip: 'Your Linux stage was training for exactly this.',
  },
  'srv-2-2': {
    ask: 'How do I put my own page online?',
    body: 'A web server like nginx reads files from a folder and sends them to anyone who asks.',
    points: ['Put index.html in the web folder.', 'Start the web server.', 'Open the server’s address in a browser.'],
    tip: 'curl http://localhost lets you test from the terminal.',
    secret: 'Make your page say "Hello from" and your name.',
  },
  'srv-2-3': {
    ask: 'My site stopped working. Where do I look?',
    body: 'Servers write logs: a diary of every request and error. Processes are the programs currently running.',
    points: ['ps aux lists running programs.', 'Logs usually live in /var/log.', 'tail -f the error log while you test.'],
    tip: 'Read the log before guessing. It usually tells you the answer.',
  },

  // Stage 3 · On-call
  'oc-1-1': {
    ask: 'How do I know something is broken?',
    body: 'Logs tell you what happened. Metrics show numbers over time, like latency. Alerts wake you up when a number crosses a line.',
    points: ['Logs: detailed events.', 'Metrics: trends and graphs.', 'Alerts: "look now!"'],
    tip: 'A good alert tells you what is broken and who is affected.',
  },
  'oc-1-2': {
    ask: 'Everything is on fire. What do I do first?',
    body: 'Stay calm and follow a loop: confirm the problem, find what changed, form a theory, test it, then fix.',
    points: ['What changed recently?', 'Is it everyone or just some users?', 'Fix first, then find the root cause.'],
    tip: 'Most outages come right after a change. Check recent deploys first.',
  },
  'oc-2-1': {
    ask: 'Users see "502 Bad Gateway". What does that mean?',
    body: 'The front door (the load balancer) is up, but the app behind it is not answering. Usually the app crashed or is restarting.',
    points: ['Check whether the app process is running.', 'Read the app’s last log lines.', 'Restart, then find out why it died.'],
    tip: '502 and 503 point at the server side. 4xx codes usually point at the request.',
  },
  'oc-2-2': {
    ask: 'Why does the marks page take 9 seconds?',
    body: 'A database without the right index reads every row to find one. Add an index and the same query can take milliseconds.',
    points: ['Find the slow query in the logs.', 'EXPLAIN shows how the DB runs it.', 'Add an index on the column you search by.'],
    tip: 'Slow often means "doing too much work", not "too little hardware".',
  },
  'oc-2-3': {
    ask: 'Why did the server just stop?',
    body: 'Two classic killers: a full disk (often from huge log files) and running out of memory, when Linux kills the biggest program.',
    points: ['df -h shows disk space.', 'free -h shows memory.', 'Rotate or clean old logs.'],
    tip: 'Set alerts at 80% disk, not 100%.',
  },
  'oc-2-4': {
    ask: 'The pager is ringing. What should I remember?',
    body: 'Many outages are one of a few classics. Stay calm, find what changed, then read the signals.',
    points: ['502: the app behind the load balancer is not answering.', 'One slow query: look for a missing index.', 'df -h shows disk space, free -h shows memory.'],
    tip: 'Most outages come right after a change, often a deploy.',
  },

  // Stage 4 · System design
  'sd-1-1': {
    ask: 'What makes a system "good"?',
    body: 'Three numbers: latency (how fast one request is), throughput (how many per second) and cost. Design is trading them off.',
    points: ['p95 latency: 95% of requests are faster than this.', 'Throughput: requests per second.', 'Every speed-up has a price.'],
    tip: 'Measure before you optimise. Guesses are usually wrong.',
  },
  'sd-1-2': {
    ask: 'What is the fastest way to make reads faster?',
    body: 'A cache keeps popular answers in fast memory, like Redis, so you skip the slow database most of the time.',
    points: ['Cache hit: fast.', 'Cache miss: go to the database.', 'Hard part: keeping the cache fresh.'],
    tip: 'Cache what is read often and changes rarely.',
  },
  'sd-1-3': {
    ask: 'What if a job takes too long for a web request?',
    body: 'A queue lets you accept the job now and do it later. Workers pick jobs off the queue at their own pace.',
    points: ['The user gets an instant reply.', 'Workers handle the heavy lifting.', 'Spikes wait in line instead of crashing you.'],
    tip: 'Emails, video processing and reports are classic queue jobs.',
  },
  'sd-1-4': {
    ask: 'One database is not enough. Now what?',
    body: 'Read replicas copy the database so reads can spread out. Sharding splits data across machines so writes can spread out too.',
    points: ['Replicas: more reads.', 'Sharding: more writes and more storage.', 'Both add complexity, so do it last.'],
    tip: 'Most apps never need sharding. Caching and replicas go a long way.',
  },
};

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
