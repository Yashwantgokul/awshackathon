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
  // Stage 1 · Linux terminal
  'lx-2-3': {
    ask: 'How do real developers set up a new project?',
    body: 'Every project starts as a folder with a clear shape. You will build one using only the terminal.',
    points: ['mkdir makes each folder.', 'cd moves you inside.', 'touch adds the starter files.'],
    tip: 'Keep names lowercase with no spaces. It saves you trouble later.',
    secret: 'Add a docs folder with a notes.txt inside it.',
  },
  'lx-3-1': {
    ask: 'How do I move between folders?',
    body: 'cd means "change directory". Give it a folder name and you step inside, like walking into a room.',
    points: ['cd projects goes into projects.', 'cd .. goes up one level.', 'cd on its own takes you home.'],
    tip: 'Lost? Type pwd to see exactly where you are.',
  },
  'lx-3-2': {
    ask: 'What is the difference between /home/student and just projects?',
    body: 'An absolute path starts with / and works from anywhere. A relative path starts from where you are right now.',
    points: ['/ is the very top of the computer.', '~ is a shortcut for your home folder.', '. is here, .. is one level up.'],
    tip: 'Absolute paths are like a full postal address. Relative paths are like "next door".',
  },
  'lx-3-3': {
    ask: 'Can I make folders inside folders inside folders?',
    body: 'Yes. Real projects are trees of folders. You will build one and walk through it with cd.',
    points: ['Make a folder, cd into it, make the next one.', 'Use cd .. to climb back up.', 'Check your spot with pwd.'],
    tip: 'Tap the Files app to see the tree you built.',
    secret: 'Reach the deepest folder and come back home in one command: cd ~',
  },
  'lx-4-1': {
    ask: 'Are there files I cannot see?',
    body: 'Files whose names start with a dot are hidden. They usually hold settings. ls -a shows everything.',
    points: ['.bashrc holds your shell settings.', 'ls -a shows hidden files.', 'ls -l shows sizes and dates.'],
    tip: 'Flags change how a command behaves. Most start with a dash.',
  },
  'lx-4-2': {
    ask: 'How do I copy or move a file?',
    body: 'cp copies a file and keeps the original. mv moves it, and is also how you rename things.',
    points: ['cp notes.txt backup.txt makes a copy.', 'mv notes.txt docs/ moves it.', 'mv old.txt new.txt renames it.'],
    tip: 'Add -r to copy a whole folder: cp -r site site-backup',
  },
  'lx-4-3': {
    ask: 'How do I delete something safely?',
    body: 'rm deletes files for good. There is no recycle bin in the terminal, so slow down before you press enter.',
    points: ['rm file.txt deletes a file.', 'rm -r folder deletes a folder and everything inside.', 'rm -i asks before each delete.'],
    tip: 'Never run rm -rf / or anything you copied without reading it first.',
  },
  'lx-5-1': {
    ask: 'How do I find a word inside lots of files?',
    body: 'grep searches inside files and prints every line that matches. Engineers use it to hunt through logs.',
    points: ['grep error app.log finds lines with "error".', '-i ignores upper and lower case.', '-r searches a whole folder.'],
    tip: 'grep -n also shows the line number of each match.',
  },
  'lx-5-2': {
    ask: 'I forgot where I saved a file. Now what?',
    body: 'find walks through folders and lists files that match a name, type or size.',
    points: ['find . -name "*.txt" finds text files.', 'find ~ -type d lists folders.', 'Quotes stop the shell expanding *.'],
    tip: 'Start from . (here) to keep searches fast.',
  },
  'lx-5-3': {
    ask: 'A log file has 50,000 lines. Do I read all of it?',
    body: 'No. head shows the first lines and tail shows the last ones, where the newest errors usually are.',
    points: ['head -n 5 file shows the first 5 lines.', 'tail -n 20 file shows the last 20.', 'tail -f follows a log live.'],
    tip: 'Press Ctrl + C to stop tail -f.',
  },
  'lx-6-1': {
    ask: 'Can commands work together?',
    body: 'The pipe | sends the output of one command into the next. Small tools, joined together, do big jobs.',
    points: ['ls | wc -l counts your files.', 'grep error app.log | sort sorts matches.', 'sort -n | tail -3 gives the top 3.'],
    tip: 'Read pipes left to right, like a sentence.',
  },
  'lx-6-2': {
    ask: 'How do I save a command’s output to a file?',
    body: '> writes output into a file, replacing what was there. >> adds to the end instead.',
    points: ['echo hi > note.txt replaces note.txt.', 'echo more >> note.txt appends.', 'ls > files.txt saves a listing.'],
    tip: 'One > overwrites. Use >> when you want to keep what is already there.',
  },
  'lx-6-3': {
    ask: 'Can we recap pipes before the quiz?',
    body: 'You can join commands together and choose where their output goes. The quiz checks both.',
    points: ['| sends one command’s output into the next.', '> replaces a file, >> adds to the end.', 'wc -l counts lines.'],
    tip: 'Read a pipe from left to right, one step at a time.',
  },
  'lx-7-1': {
    ask: 'Why does it say "Permission denied"?',
    body: 'Every file has an owner and rules for who can read, write or run it. Linux checks them every time.',
    points: ['r is read, w is write, x is execute.', 'ls -l shows the rules, like -rw-r--r--.', 'sudo runs a command as the admin.'],
    tip: 'Use sudo only when you know why you need it.',
  },
  'lx-7-2': {
    ask: 'How do I make my script runnable?',
    body: 'chmod changes permissions. chmod +x gives everyone permission to run the file.',
    points: ['chmod +x deploy.sh makes it runnable.', './deploy.sh runs it.', 'chmod 600 secrets.txt locks it to you.'],
    tip: 'A file needs x permission before ./file will work.',
    secret: 'Work out what chmod 755 means, digit by digit.',
  },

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
