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

  // Stage 2 · Git & GitHub
  'git-1-1': {
    ask: 'Why not just save files as final_v2_REAL.docx?',
    body: 'Git keeps every version of your project for you, with a note about what changed and why. No more final_final.',
    points: ['Go back to any earlier version.', 'See who changed what, and when.', 'Try ideas without breaking the main copy.'],
    tip: 'Almost every software company in the world uses Git.',
  },
  'git-1-2': {
    ask: 'What is a commit?',
    body: 'A repo is a project Git is watching. A commit is a saved snapshot of it, with a message describing the change.',
    points: ['repo = the project plus its history.', 'commit = one snapshot.', 'history = all the commits in order.'],
    tip: 'Good commit messages say why, not just what.',
  },
  'git-2-1': {
    ask: 'How do I start tracking a project?',
    body: 'git init turns a folder into a repo. git status tells you what changed since the last commit.',
    points: ['git init starts a repo.', 'git status shows new and changed files.', 'Run status often. It never changes anything.'],
    tip: 'git status is the git version of pwd: use it whenever you are unsure.',
  },
  'git-2-2': {
    ask: 'How do I save a snapshot?',
    body: 'First git add picks the changes to include. Then git commit saves them with a message.',
    points: ['git add notes.txt stages one file.', 'git add . stages everything.', 'git commit -m "Add notes" saves it.'],
    tip: 'Small, frequent commits are easier to undo than huge ones.',
    secret: 'Make three commits, each with a clear message.',
  },
  'git-2-3': {
    ask: 'I broke my file. Can I go back?',
    body: 'git log lists your commits. git diff shows what changed. git restore brings a file back to its last saved state.',
    points: ['git log --oneline shows short history.', 'git diff shows line-by-line changes.', 'git restore file undoes unsaved edits.'],
    tip: 'Commit before experimenting. Then you can always get back.',
  },
  'git-3-1': {
    ask: 'What is a branch?',
    body: 'A branch is a parallel copy of your project where you can try something new without touching the main version.',
    points: ['git branch feature makes one.', 'git switch feature moves onto it.', 'main stays safe while you work.'],
    tip: 'Name branches after what they do: fix-login, add-dark-mode.',
  },
  'git-3-2': {
    ask: 'What happens when two people change the same line?',
    body: 'Merging joins branches. If both changed the same line, Git cannot guess, so it marks a conflict for you to fix.',
    points: ['git merge feature brings it into main.', 'Conflicts show <<<<<<< and >>>>>>> markers.', 'Pick the right lines, delete the markers, commit.'],
    tip: 'Conflicts are normal. They are a question from Git, not an error.',
  },
  'git-3-3': {
    ask: 'Can we recap Git before the quiz?',
    body: 'Git saves your project as a series of snapshots. You pick the changes, commit them, then share them.',
    points: ['git add picks changes, git commit saves them.', 'git push uploads your commits, git pull brings new ones down.', 'A conflict means two branches changed the same lines.'],
    tip: 'Run git status whenever you are unsure.',
  },
  'git-4-1': {
    ask: 'How do I put my code on GitHub?',
    body: 'GitHub hosts a copy of your repo online, called a remote. push uploads your commits; pull downloads others’.',
    points: ['git remote add origin <url> links it.', 'git push sends your commits up.', 'git pull brings new commits down.'],
    tip: 'Pull before you start work so you begin with the latest version.',
  },
  'git-4-2': {
    ask: 'How do teams agree on changes?',
    body: 'A pull request asks to merge your branch. Teammates review it, comment and approve before it joins main.',
    points: ['One branch per change.', 'Open a pull request on GitHub.', 'Reviews catch bugs and share knowledge.'],
    tip: 'Your GitHub profile is a portfolio. Recruiters really do look at it.',
    secret: 'Create a profile README on your own GitHub account.',
  },

  // Stage 3 · Servers & the web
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

  // Stage 4 · Cloud on AWS
  'aws-1-1': {
    ask: 'What is "the cloud", honestly?',
    body: 'The cloud is other people’s computers that you rent by the minute. AWS has millions of them in data centres around the world.',
    points: ['No hardware to buy.', 'Pay only for what you use.', 'Scale from one server to thousands.'],
    tip: 'AWS is the biggest cloud provider. Netflix and Swiggy run on clouds like it.',
  },
  'aws-1-2': {
    ask: 'Where are these computers?',
    body: 'AWS groups data centres into regions, like Mumbai (ap-south-1). Pick the one closest to your users.',
    points: ['Closer region = faster site.', 'The free tier lets you learn for free.', 'Always set a billing alarm.'],
    tip: 'Delete what you are not using. Idle servers still cost money.',
  },
  'aws-2-1': {
    ask: 'Where do I store files in the cloud?',
    body: 'S3 stores files, called objects, inside buckets. It can even host a whole website with no server at all.',
    points: ['A bucket is a top-level folder.', 'Objects can be any file.', 'S3 can serve a static website.'],
    tip: 'Keep buckets private unless you really mean to share them.',
    secret: 'Plan how you would host your Stage 3 page on S3.',
  },
  'aws-2-2': {
    ask: 'Can I get my own Linux server?',
    body: 'EC2 gives you a virtual server in minutes. You SSH in and use the same commands you already know.',
    points: ['Choose an image, like Ubuntu.', 'Choose a size, like t3.micro.', 'Security groups decide which ports are open.'],
    tip: 'Only open the ports you need: 22 for SSH, 80 and 443 for the web.',
  },
  'aws-2-3': {
    ask: 'Who is allowed to touch my cloud?',
    body: 'IAM controls who can do what. Give people and programs only the permissions they need, and nothing more.',
    points: ['Users are people, roles are for programs.', 'Policies list what is allowed.', 'Least privilege: start with nothing.'],
    tip: 'Never share your root account. Turn on MFA on day one.',
  },
  'aws-3-1': {
    ask: 'Which database should I pick?',
    body: 'RDS runs classic SQL databases with tables and joins. DynamoDB is a key-value store that scales almost without limits.',
    points: ['RDS: structured data, complex queries.', 'DynamoDB: huge scale, simple lookups.', 'Both are managed, so AWS handles backups.'],
    tip: 'Choose by how you will read the data, not by what is trendy.',
  },
  'aws-3-2': {
    ask: 'Can I run code without a server?',
    body: 'Lambda runs your function only when it is called. API Gateway gives it a web address. You pay per request.',
    points: ['No server to manage.', 'Scales to zero when idle.', 'Great for APIs and small jobs.'],
    tip: 'This app’s backend is designed to run on Lambda.',
  },
  'aws-3-3': {
    ask: 'Can we recap the cloud before the quiz?',
    body: 'AWS has a separate service for each kind of job. Picking the right one is a big part of the skill.',
    points: ['S3 stores files and can host a static website.', 'IAM decides who can do what.', 'Lambda runs code only when called, so you pay per use.'],
    tip: 'Least privilege: give only the access that is needed.',
  },

  // Stage 5 · On-call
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

  // Stage 6 · System design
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
  'git-3-3': 'quiz-git',
  'srv-1-3': 'quiz-http',
  'aws-3-3': 'quiz-aws',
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
    id: 'quiz-git',
    title: 'Git check',
    lessonId: 'git-3-3',
    questions: [
      { id: 'q1', prompt: 'Which command saves a snapshot?', options: ['git status', 'git commit', 'git log', 'git init'], answer: 1, explanation: 'commit records the staged changes as a snapshot.' },
      { id: 'q2', prompt: 'What must you do before committing a new file?', options: ['git push', 'git add', 'git merge', 'Nothing'], answer: 1, explanation: 'git add stages the file so the commit includes it.' },
      { id: 'q3', prompt: 'A merge conflict means…', options: ['Git crashed', 'Both branches changed the same lines', 'Your repo is deleted', 'You need a new branch'], answer: 1, explanation: 'Git needs you to choose which lines to keep.' },
      { id: 'q4', prompt: 'Which command uploads your commits to GitHub?', options: ['git pull', 'git push', 'git clone', 'git add'], answer: 1, explanation: 'push sends commits to the remote.' },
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
    id: 'quiz-aws',
    title: 'Cloud check',
    lessonId: 'aws-3-3',
    questions: [
      { id: 'q1', prompt: 'Where would you host a static website with no server?', options: ['EC2', 'S3', 'IAM', 'RDS'], answer: 1, explanation: 'S3 can serve static files directly.' },
      { id: 'q2', prompt: 'Which service controls permissions?', options: ['IAM', 'Lambda', 'S3', 'DynamoDB'], answer: 0, explanation: 'IAM decides who can do what.' },
      { id: 'q3', prompt: 'What is "least privilege"?', options: ['Give everyone admin', 'Give only the access needed', 'Use the cheapest region', 'Delete old users'], answer: 1, explanation: 'Start with nothing and add only what is needed.' },
      { id: 'q4', prompt: 'You pay for Lambda…', options: ['Per month, always', 'Per request and run time', 'Per user', 'Never'], answer: 1, explanation: 'Lambda is pay-per-use and costs nothing when idle.' },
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
