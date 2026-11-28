/** Every word on the site lives here, taken from the app as it is today. */

export const site = {
  name: "Uptime",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4321",
  tagline: "Learn computers by using one.",
  description:
    "Uptime puts a real Linux computer, a code editor and a cloud lab on the phone you already own. Short lessons with Byte, real commands, real checks, six stages from your first folder to system design.",
  team: "Team Stack Wars",
  repo: "https://github.com/Yashwantgokul/awshackathon",
  /** Where the buttons go. Update once the web app and APK are hosted. */
  links: {
    app: "https://github.com/Yashwantgokul/awshackathon#try-it-in-two-minutes",
    apk: "https://expo.dev/accounts/itzprodhosh/projects/learning-app/builds/42f3f8ed-117f-4fee-a83b-5e70f9b4a3e7",
    expoGo: "https://expo.dev/go",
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
  "sort -n | tail -3", "chmod +x deploy.sh", "git init", "git commit -m \"first\"", "git merge feature",
  "curl -I localhost", "ssh student@server", "tail -f /var/log/nginx/error.log", "aws s3 ls",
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
    n: "0", kicker: "Start here", title: "My First Computer",
    blurb: "For someone who has never used a computer. What an operating system is, files and folders, documents, then the first Linux commands.",
    level: "Beginner", lessons: 12, time: "1h 39m", badge: "Computer Champ", badgeArt: "screen",
    modules: ["Understanding computers", "Files and folders", "Working with documents", "Linux fundamentals"],
    screen: "s-course-basics", color: "#7F7BDE", ink: "#fff",
  },
  {
    n: "1", kicker: "Hands-on lab", title: "Linux Terminal",
    blurb: "Talk to a computer by typing. The commands engineers use every day, practised in a real container.",
    level: "Beginner", lessons: 20, time: "2h 33m", badge: "Terminal Titan", badgeArt: "terminal",
    modules: ["Hello, shell", "Making things", "Moving around", "Copy, move, delete", "Finding things", "Pipes and power", "Who can do what"],
    screen: "s-course-linux-basics", color: "#222226", ink: "#fff",
  },
  {
    n: "2", kicker: "Version control", title: "Git & GitHub",
    blurb: "Save every version of your work, undo mistakes, branch, merge, fix a conflict and open a pull request.",
    level: "Beginner", lessons: 10, time: "1h 14m", badge: "Version Voyager", badgeArt: "stack",
    modules: ["Why version control", "Your first repo", "Branches and merges", "GitHub and teamwork"],
    screen: "s-course-git", color: "#F29A5C", ink: "#1E1E22",
  },
  {
    n: "3", kicker: "The web", title: "Servers & the Web",
    blurb: "What really happens when you open a website. IP, ports, DNS, SSH, serving a page and reading the logs when it breaks.",
    level: "Intermediate", lessons: 6, time: "46m", badge: "Server Starter", badgeArt: "mug",
    modules: ["How the web works", "Run your own server"],
    screen: "s-course-servers", color: "#C9C6F5", ink: "#1E1E22",
  },
  {
    n: "4", kicker: "AWS", title: "Cloud on AWS",
    blurb: "Rent the world's computers by the minute. S3, EC2, IAM, RDS or DynamoDB, Lambda and API Gateway.",
    level: "Intermediate", lessons: 8, time: "1h 1m", badge: "Cloud Captain", badgeArt: "globe",
    modules: ["What is the cloud?", "Storage and servers", "Data and serverless"],
    screen: "s-course-aws", color: "#F7C94E", ink: "#1E1E22",
  },
  {
    n: "5", kicker: "Incidents", title: "On-Call",
    blurb: "The site is down at 2 AM. Read logs, metrics and alerts, find the root cause and fix it. RCA Arena is the practice round.",
    level: "Intermediate", lessons: 6, time: "44m", badge: "On-Call Hero", badgeArt: "keys",
    modules: ["Reading the signals", "Classic incidents"],
    screen: "s-course-oncall", color: "#BFE3CF", ink: "#1E1E22",
  },
  {
    n: "6", kicker: "Pro", title: "System Design",
    blurb: "Caches, queues, replicas and the trade-offs between them. Then deploy a design on real infrastructure and load-test it.",
    level: "Advanced", lessons: 4, time: "33m", badge: "Architect", badgeArt: "chip",
    modules: ["Thinking in systems"],
    screen: "s-course-design", color: "#2D2A6E", ink: "#fff",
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
  ["Do I need a laptop?", "No. Uptime is built for the phone you already own. The Linux machine runs in the cloud and streams to the app, and command chips and a keys bar make typing on a small screen easy. It also runs in a browser on a laptop."],
  ["I have never used a computer. Can I start?", "Yes. Stage 0, My First Computer, starts with what an operating system is and how files and folders work, before you type a single command."],
  ["Is the Linux lab a real computer?", "Yes. When you sign in with Google, each lab is a private Linux container on AWS Fargate with a terminal, a file manager and a full desktop. Without an account the lab is simulated on your device, so every lesson still works."],
  ["Is my code safe to run?", "Student programs run in an isolated Lambda inside a VPC with no internet route and a role that can only write logs. It never sees the hidden tests."],
  ["Which languages does the app speak?", "The interface is in English and Tamil. Lessons are in English for now, with full Tamil lesson content next, then Hindi."],
  ["What does it cost?", "Uptime runs on a serverless AWS backend built so that an idle app costs close to nothing. Lab sessions are capped at 30 minutes and every container is deleted when the session ends."],
];
