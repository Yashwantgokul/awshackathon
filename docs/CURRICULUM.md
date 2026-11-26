# Curriculum: real computer skills, hands-on, from your phone

Every lesson ends with the student **doing** something in the lab: a real Linux machine, a real Git repo or real AWS. Quizzes only check understanding; the lab is the test.

**Each lesson has a fixed shape:**
1. **Ask:** the student's avatar asks a question.
2. **Explain:** Nila answers, with a diagram or example.
3. **Try:** one command or step in the lab.
4. **Mission:** a small task the auto-checker verifies.

Rewards: XP, coins, a badge per chapter and a golden badge per stage.

---

## Stage 0: Computer basics (on-ramp, optional)
*For students who have never used a computer. Keep it short; it already exists.*

| Chapter | Lessons | Lab mission |
| :--- | :--- | :--- |
| How a computer works | OS, files, apps | none |
| Files and folders | Create, name, organise | Make a `School` folder with three subjects |

## Stage 1: Linux terminal ⭐ *(build first)*
*Goal: comfortable in a shell. Key Hunt rooms are the practice for this stage.*

| Chapter | Lessons | Lab mission | Key Hunt room |
| :--- | :--- | :--- | :--- |
| 1. Hello, shell | What a terminal is · `pwd` · `ls` · `clear` | Find out where you are and what's here | The Front Desk |
| 2. Moving around | `cd` · paths (`/`, `~`, `..`) · absolute vs relative | Reach `~/projects/site` and back in two commands | The Filing Cabinet |
| 3. Making things | `mkdir` · `touch` · `echo >` · `cat` | Build a project folder with a README | — |
| 4. Hidden and moving | `ls -a` · `cp` · `mv` · `rm` (safely) | Tidy a messy Downloads folder | The Hidden Shelf |
| 5. Finding things | `grep` · `find` · `head` / `tail` | Find the line with the error in a big log | Attendance Register · Lost Parcel · Generator Log |
| 6. Pipes and power | `\|` · `sort` · `wc` · `>` and `>>` | Top 3 scorers from a marks file | Top of the Class |
| 7. Who can do what | Users · `chmod` · `sudo` (concept) | Make a script runnable | — |

**Golden badge:** Terminal Titan.

## Stage 2: Git & GitHub
*Goal: save work safely and collaborate.*

| Chapter | Lessons | Lab mission |
| :--- | :--- | :--- |
| 1. Why version control | Snapshots, history, "undo for projects" | none (story + quiz) |
| 2. First repo | `git init` · `status` · `add` · `commit` | Make three commits to a notes repo |
| 3. Time travel | `log` · `diff` · `restore` | Bring back a deleted line |
| 4. Branches | `branch` · `switch` · `merge` | Add a feature on a branch, merge it |
| 5. Conflicts | Why they happen · fixing one | Resolve a planted merge conflict |
| 6. GitHub | Remote · `push` · `pull` · pull requests (concept) | Push to a practice remote |

**Golden badge:** Version Voyager.

## Stage 3: Servers
*Goal: run something other people can open.*

| Chapter | Lessons | Lab mission |
| :--- | :--- | :--- |
| 1. What a server is | Client/server, ports, IP and DNS | none (story + quiz) |
| 2. Talking to servers | `curl` · HTTP status codes | Find which URL returns 404 |
| 3. Your first web server | Serve a folder · nginx basics | Make your page say "Hello from <name>" |
| 4. Logs and processes | `ps` · `top` · `journalctl` / log files | Find what crashed and restart it |
| 5. Environment and config | Env vars · config files | Fix a wrong port in config |

**Golden badge:** Server Starter.

## Stage 4: Cloud on AWS
*Goal: the same skills, on real cloud. This is the AWS showcase.*

| Chapter | Lessons | Lab mission |
| :--- | :--- | :--- |
| 1. What the cloud is | Regions, pay-as-you-go, shared responsibility | none |
| 2. S3 | Buckets, objects, static websites | Host your stage 3 page on S3 |
| 3. EC2 | Instances, SSH, security groups | Launch a server and open port 80 safely |
| 4. IAM | Users, roles, least privilege | Fix an over-powered policy |
| 5. Databases | RDS vs DynamoDB, when to use which | Store and read back a record |
| 6. Serverless | Lambda + API Gateway | Make an API that returns your name |

**Golden badge:** Cloud Captain. *Lab runs in sandboxed AWS accounts with hard cost limits.*

## Stage 5: Keep it running (incidents)
*Goal: debug real failures under pressure. These are the RCA rounds.*

| Chapter | Incidents |
| :--- | :--- |
| 1. Reading the signals | Logs vs metrics vs alerts |
| 2. Easy incidents | Login page down (502) · uploads failing |
| 3. Slow things | Marks page takes 9 s (missing index) |
| 4. Capacity | Disk full · out of memory |
| 5. Bad deploys | A config change broke prod; roll it back |

Format: read the clues, pin evidence, name the root cause and the fix. Score 400 cause / 300 evidence / 200 fix / 100 speed.

**Golden badge:** On-Call Hero.

## ★ Stage 6: System design lab (premium, later)
*Design → deploy → load-test with k6 → compare real latency and cost.*

Scenarios: URL shortener (indexes, caching) · news feed (replicas, cache) · order queue (async). See `NEXT_STEPS.md`.

---

## Build order

1. **Stage 1 (Linux)** with the current simulated lab. It's already 80% supported.
2. **Stage 2 (Git)** in a simulated `git` inside the lab terminal.
3. **Stage 5 sample incidents**, using Yashwant's RCA work once merged.
4. **Stages 3–4** with his Docker lab server, then on AWS.

## Ranks (job titles, fits the story)

Intern → Junior → Engineer → Senior → Architect. Each needs XP **and** a stage's golden badge, so you can't grind XP alone.
