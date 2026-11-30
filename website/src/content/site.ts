/** Every word on the site lives here, taken from the app as it is today. */

export const site = {
  name: "Uptime",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://uptime.gowreesh.me",
  tagline: "Learn computers by using one.",
  description:
    "Uptime is a hands-on platform for core computer science. Real Linux, operating systems, networks, DBMS, SQL and system design labs on the phone you already own, with short lessons, real checks and a game that brings you back.",
  team: "Team Stack Wars",
  repo: "https://github.com/Yashwantgokul/awshackathon",
  /** Where the buttons go. Update once the web app and APK are hosted. */
  links: {
    app: "https://d3vphkmxw5h4ug.cloudfront.net",
    apk: "https://expo.dev/accounts/itzprodhosh/projects/learning-app/builds/42f3f8ed-117f-4fee-a83b-5e70f9b4a3e7",
    expoGo: "https://expo.dev/go",
    video: "https://drive.google.com/file/d/11VG-UQdpGy4yyg8u_UkdZ9I-DnXK9Hej/view?usp=sharing",
    brief: "https://drive.google.com/file/d/1i0MIxHcnyfTuxf46zhjqvCtrlENMwymA/view?usp=drive_link",
    build: "https://drive.google.com/file/d/1aYaMiX-OzEFOKCBB0O2iKywQdfrA6dHr/view?usp=drive_link",
  },
};

export const nav = [
  { href: "/#tour", label: "Tour" },
  { href: "/#path", label: "Learning path" },
  { href: "/#arena", label: "Practice" },
  { href: "/#cloud", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export const commands = [
  "pwd", "ls -a", "cd ~/projects", "mkdir site", "grep error app.log", "cat note.txt | unlock",
  "sort -n | tail -3", "chmod +x deploy.sh",
  "curl -I localhost", "ssh student@server", "tail -f /var/log/nginx/error.log",
];

/** The sticky scrollytelling tour: one real screen per step. */
export const tour = [
  {
    k: "01",
    title: "Ask the question first.",
    body: "Every lesson is a short conversation. You ask what you actually want to know, and Byte answers in plain words, one idea at a time, with key points and a tip.",
    screen: "s-lesson-grep",
    tone: "lilac",
    chip: "LINUX TERMINAL · FINDING THINGS",
    points: ["Every section opens with your question", "Plain words, key points and a tip", "Secret missions for students who want more"],
    art: "/art/byte-point.webp",
  },
  {
    k: "02",
    title: "Then type it on a real machine.",
    body: "Tap Start and a private Linux container starts in AWS and streams to your phone. Command chips and a keys bar make a small keyboard feel big.",
    screen: "s-hunt-terminal",
    tone: "ink",
    chip: "student@kurinji:~$ cat note.txt",
    points: ["A private container on AWS, just for you", "Command chips and a keys bar for small screens", "Safe to break. It is deleted when you finish"],
    art: "/art/prop-terminal.webp",
  },
  {
    k: "03",
    title: "Get checked, not graded on vibes.",
    body: "Code checks the work inside your container. Pass and the room unlocks, with XP, coins and the one-line explanation of what you just learned.",
    screen: "s-hunt-cleared",
    tone: "yellow",
    chip: "Room unlocked · +30 XP",
    points: ["The check runs inside your container", "XP and coins for every pass", "What you learned, in one line"],
    art: "/art/trophy.png",
  },
  {
    k: "04",
    title: "Write and run code anywhere.",
    body: "A phone code editor with Python and JavaScript that runs on the device, offline. DSA Quest runs your answer against public and hidden tests.",
    screen: "s-dsa-accepted",
    tone: "peach",
    chip: "Accepted · 9 of 9 tests passed",
    points: ["Python and JavaScript run offline", "Public and hidden tests on every submit", "A keys bar for brackets and tabs"],
    art: "/art/byte-cheer.webp",
  },
  {
    k: "05",
    title: "Build a page. Share the link.",
    body: "Web Lab teaches HTML and CSS step by step with a live preview, then publishes your site to its own link and QR code.",
    screen: "s-web-lab",
    tone: "mint",
    chip: "Deploy · Check my work",
    points: ["HTML, CSS and JS with a live preview", "Each step checked before the next", "Publish to a link and a QR code"],
    art: "/art/prop-laptop.webp",
  },
  {
    k: "06",
    title: "Come back tomorrow.",
    body: "Daily quests, a streak to protect, a learning heatmap and a badge for every chapter. Just enough game to make five minutes a habit.",
    screen: "s-progress",
    tone: "orange",
    chip: "Daily quests · Clear all three for a chest",
    points: ["Three daily quests and a bonus chest", "A heatmap of every day you learned", "Streak freezes from the coin shop"],
    art: "/art/flame.png",
  },
] as const;

export type Stage = {
  n: string;
  kicker: string;
  title: string;
  blurb: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  lessons: number;
  time: string;
  badge: string;
  badgeArt: string;
  modules: string[];
  screen: string;
  color: string;
  ink: string;
};

export const stages: Stage[] = [
  {
    n: "1", kicker: "Hands-on lab", title: "Linux Terminal",
    blurb: "Talk to a computer by typing. The commands engineers use every day, practised in a real container.",
    level: "Beginner", lessons: 40, time: "5h 2m", badge: "Terminal Titan", badgeArt: "terminal",
    modules: ["Hello, shell", "Making things", "Moving around", "Copy, move, delete", "Finding things", "Pipes and power", "Who can do what"],
    screen: "s-course-linux-basics", color: "#222226", ink: "#fff",
  },
  {
    n: "2", kicker: "The web", title: "Servers & the Web",
    blurb: "What really happens when you open a website. IP, ports, DNS, SSH, serving a page and reading the logs when it breaks.",
    level: "Intermediate", lessons: 11, time: "1h 21m", badge: "Server Starter", badgeArt: "mug",
    modules: ["How the web works", "Run your own server"],
    screen: "s-course-servers", color: "#C9C6F5", ink: "#1E1E22",
  },
  {
    n: "3", kicker: "Incidents", title: "On-Call",
    blurb: "The site is down at 2 AM. Read logs, metrics and alerts, find the root cause and fix it. RCA Arena is the practice round.",
    level: "Intermediate", lessons: 11, time: "1h 19m", badge: "On-Call Hero", badgeArt: "keys",
    modules: ["Reading the signals", "Classic incidents"],
    screen: "s-course-oncall", color: "#BFE3CF", ink: "#1E1E22",
  },
  {
    n: "4", kicker: "Pro", title: "System Design",
    blurb: "Caches, queues, replicas and the trade-offs between them. Then deploy a design on real infrastructure and load-test it.",
    level: "Advanced", lessons: 16, time: "2h 8m", badge: "Architect", badgeArt: "chip",
    modules: ["Thinking in systems"],
    screen: "s-course-design", color: "#2D2A6E", ink: "#fff",
  },
  {
    n: "5", kicker: "Web development", title: "Build Your First Website",
    blurb: "Learn HTML and CSS on your phone, then publish a real website you can share with a link and a QR code.",
    level: "Beginner", lessons: 12, time: "1h 50m", badge: "Web Builder", badgeArt: "screen",
    modules: ["Your first page", "Style it", "Publish it"],
    screen: "s-course-basics", color: "#F5A86C", ink: "#1E1E22",
  },
];

export type Arena = {
  id: string;
  name: string;
  tag: string;
  title: string;
  body: string;
  facts: [string, string][];
  screens: [string, string, string];
};

export const arenas: Arena[] = [
  {
    id: "hunt", name: "Key Hunt", tag: "Linux wargame",
    title: "Kurinji Key Hunt",
    body: "The old school server is locked. Find each key with real Linux commands to wake Kurinji up. Every student gets different keys, so answers cannot be copied from a friend.",
    facts: [["10", "rooms to clear"], ["Unique", "keys per student"], ["Real", "Linux containers"]],
    screens: ["s-hunt", "s-hunt-terminal", "s-hunt-cleared"],
  },
  {
    id: "rca", name: "RCA Arena", tag: "Incident game",
    title: "RCA Arena",
    body: "A timed incident round. Read the clues, pin the ones that prove your theory, name the root cause and the fix. Proof is worth more than a lucky guess.",
    facts: [["3:00", "per round"], ["400 / 300 / 200 / 100", "cause, proof, fix, speed"], ["Bronze to Diamond", "rating"]],
    screens: ["s-rca-case", "s-rca-investigate", "s-rca-result"],
  },
  {
    id: "dsa", name: "DSA Quest", tag: "Coding path",
    title: "DSA Quest",
    body: "From Big-O to interview problems in short daily sessions. Your code runs against public and hidden tests in a sandbox with no internet.",
    facts: [["Big-O", "to interview problems"], ["Hidden", "tests on every submit"], ["No internet", "in the sandbox"]],
    screens: ["s-dsa", "s-dsa-problem", "s-dsa-accepted"],
  },
  {
    id: "sql", name: "SQL Quest", tag: "Databases",
    title: "SQL Quest",
    body: "Learn SQL by querying real tables, from SELECT to joins, one short level at a time. The engine is SQLite running on your phone, and every answer is checked against hidden data.",
    facts: [["Real", "SQLite on the phone"], ["Hidden", "datasets on every submit"], ["3 units", "and more coming"]],
    screens: ["s-sql", "s-sql-lesson", "s-sql-result"],
  },
  {
    id: "core", name: "Core subjects", tag: "OS, networks, DBMS",
    title: "Core subject labs",
    body: "Computer Networks, DBMS and Operating Systems each get a live lab: a video premiere that keeps buffering, a viral post that overloads one database shard, a print shop where one big job blocks everyone. More challenges are on the way.",
    facts: [["3", "subject labs"], ["Live", "real servers on AWS"], ["More", "challenges coming soon"]],
    screens: ["s-subject-cn", "s-subject-dbms", "s-subject-os"],
  },
  {
    id: "design", name: "Design Lab", tag: "System design",
    title: "System Design Lab",
    body: "Do not guess. Measure. Pick a design, and the lab deploys it on real containers with Postgres, Redis and Nginx, hits it with k6 and shows p95 latency and cost.",
    facts: [["150 req/s", "URL shortener"], ["p95", "measured with k6"], ["$/hour", "real cost"]],
    screens: ["s-design", "s-design-builder", "s-lab"],
  },
  {
    id: "web", name: "Web Lab", tag: "Build and publish",
    title: "Web Lab",
    body: "Write HTML, CSS and JavaScript on a phone with a live preview. Each step is checked, and your finished site publishes to a link and a QR code you can share.",
    facts: [["HTML, CSS, JS", "editor"], ["Live", "preview"], ["Link + QR", "publish"]],
    screens: ["s-web-lab", "s-web-preview", "s-ide-run"],
  },
];

export const faqs: [string, string][] = [
  ["What does Uptime teach?", "Core computer science by doing: Linux, operating systems, computer networks, databases and SQL, system design, DSA and incident response. Short lessons ask a question after every idea, and labs let you run and break real systems."],
  ["Do I need a laptop?", "No. Uptime is built for the phone you already own. The Linux machine runs in the cloud and streams to the app, and command chips and a keys bar make typing on a small screen easy. It also runs in a browser on a laptop, where it switches to a wider layout with a sidebar."],
  ["I have never used a terminal. Can I start?", "Yes. Stage 1, Linux Terminal, starts with what a shell is and your first command, with a checked task after each short lesson."],
  ["Is the Linux lab a real computer?", "Yes. When you sign in with Google, each lab is a private Linux container on AWS Fargate with a terminal, a file manager and a full desktop. Without an account the lab is simulated on your device, so every lesson still works."],
  ["Is my code safe to run?", "Student programs run in an isolated Lambda inside a VPC with no internet route and a role that can only write logs. It never sees the hidden tests."],
  ["What does it cost?", "Uptime runs on a serverless AWS backend built so that an idle app costs close to nothing. A 30-minute Linux lab session costs about ₹1.93 in AWS compute, and every container is deleted when the session ends."],
];
