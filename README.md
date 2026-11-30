<div align="center">

<img src="docs/uptime-banner.png" alt="UPTIME" width="480">

<br>

<img src="docs/byte.png" alt="Byte, the Uptime mascot, waving" width="120">

# Learn core computer science by running and breaking real systems.
### A competitive, hands-on CS platform for the phone you already own.

![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-serverless-FF9900?logo=amazonaws&logoColor=white)
![Region](https://img.shields.io/badge/region-ap--south--1%20Mumbai-232F3E?logo=amazonaws&logoColor=white)



**Built by Team Stack Wars**

### [▶ Open the live app](https://d3vphkmxw5h4ug.cloudfront.net) · [🌐 Landing page](https://uptime.gowreesh.me)

<sub>Runs in any browser, on the same AWS stack as the Android app. Sign in with Google.</sub>

### [📄 Idea Brief (PDF)](docs/Uptime-Idea-Brief.pdf) · [📄 Build Summary (PDF)](docs/Uptime-Build-Summary.pdf)

<sub>The Idea Brief covers the problem, the research and the solution. The Build Summary covers how we built it, the architecture, the cost model and the challenges.</sub>

### [▶ Watch the demo video](https://drive.google.com/file/d/11VG-UQdpGy4yyg8u_UkdZ9I-DnXK9Hej/view?usp=sharing)

<img src="docs/hero.png" alt="Uptime screens: Me, Labs, Home, SQL Quest map and Learn" width="900">

</div>

---

## The 30 second pitch

**Learn operating systems, networks, databases and system design by running and breaking real systems, from your phone.**

Most students learn system design by memorising it. They can draw the boxes and say "add a cache, add a load balancer" in an interview, but they have never watched a real server run out of memory at 10 AM on results day. Nothing in college lets them. A laptop, a cloud account and a bill stand in the way.

**Uptime removes all three.** A student starts a live system on AWS from their phone, sends a crowd at it, watches it crash, changes the design and deploys the fix while it runs. Around that sit short lessons with a question after every idea, a real Linux computer, coding and incident challenges, and a game of XP, streaks and badges that makes them come back tomorrow.

Most of us own a laptop too, but we do not always want to open one just to try something. Uptime is for those moments: a few minutes of real, hands-on computer science, every day, in your hand.

| | |
| --- | --- |
| **5 courses, 90 lessons** | Linux, Servers, On-Call, System Design and Web. A quick check after every idea (123 in all) and 13 quizzes. |
| **Core CS labs** | Live scenarios for **Computer Networks**, **DBMS** and **Operating Systems**, plus four System Design scenarios: Results Day, Tatkal Booking, Fee Payment and Live Train Tracker. |
| **Practice tools** | A real Linux computer, RCA Arena, DSA Quest, **SQL Quest** (real SQLite on the phone), Key Hunt, Web Lab and a code editor. |
| **A game that sticks** | XP, levels, five ranks, coins and a shop, 19 achievements, module badges, streaks, daily quests, certificates and a shareable profile card. |
| **Real AWS, not a mock** | Cognito, API Gateway, Lambda, DynamoDB, ECS Fargate, EC2, S3 and CloudFront in one SAM stack. |

## How Uptime meets the judging criteria

| Criteria | What to look at |
| --- | --- |
| **Bharat impact** (30%) | The problem is access. Many students own a smartphone and nothing else, so reading about Linux and cloud never turns into doing. Uptime puts a real computer, a code runner and a cloud lab on that phone, with a layout made for one hand and a weak connection. Lessons, scenarios and the Results Day and Tatkal labs use situations Indian students know. |
| **Working AWS build** (25%) | Live, signed-in and deployed: Linux labs on **ECS Fargate**, the System Design bench on **EC2**, progress in **DynamoDB**, sign-in with **Cognito**, code in a no-internet **Lambda** sandbox, the web app on **S3 and CloudFront**. See [How it runs on AWS](#how-it-runs-on-aws). |
| **Innovation** (25%) | Students do not read about system design. They **run** it: a real site on Postgres, Redis and Nginx with a simulated crowd, and a score that comes from real measurements. A real Linux desktop streams to a phone. |
| **Demo and storytelling** (20%) | One idea, told in three screens: learn a concept, run it for real, earn the reward. The [product tour](#product-tour) below follows that path. |

## Why students mug it up

- **It is taught as diagrams.** Boxes and arrows on a whiteboard have no consequences, so students memorise answers instead of building judgement.
- **Nobody has seen a system fail.** Cache stampedes, double bookings and out-of-memory crashes are things you remember only after you have caused one.
- **The tools are out of reach.** Running a real server takes a laptop, a cloud account, a card and the nerve to risk a surprise bill.
- **Practice has no feedback.** Reading about indexes is easy to forget. Nothing tells you whether you really understood.
- **Solo learning fades.** With no class, no streak and nobody checking in, most people stop in the first week.

## What we built

| The student wants to | Uptime gives them |
| --- | --- |
| Learn a concept | Short lessons with Byte. One idea, a quick check, an example, a second check, one thing to remember |
| Practise Linux | A private Linux computer in the cloud, terminal or full desktop, with automatic task checks |
| Learn system design | A live site they deploy, load with a crowd, break and fix, scored on measured results. Four live scenarios: Results Day, Tatkal Booking, Fee Payment and Live Train Tracker |
| Learn the core subjects by doing | Subject labs for Computer Networks (Premiere Night, CDNs and buffering), DBMS (Celebrity Hotspot, sharding and caching) and Operating Systems (Print Shop, scheduling and starvation) |
| Think like an on-call engineer | RCA Arena: read the clues, pin the proof, name the cause and the fix |
| Prepare for interviews | DSA Quest and SQL Quest: game maps of problems with hidden tests, hints and a visualiser. SQL runs on real SQLite on the device |
| Build something | Web Lab with a live preview that publishes to a link and a QR code, and a code editor in five languages |
| Stay motivated | XP, ranks, coins, badges, streaks, daily quests, certificates, home screen widgets and a shareable profile card |

## Product tour

All screens below show a sample student, **Asha Menon**. A real account starts at zero.

### Meet Byte

Signing in is one tap. Byte says hi, then asks a few questions (name, college, year) and a short spotlight tour lights up each tab and says what it is for. On a laptop browser the app switches to a wider layout with a sidebar.

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/sign-in.png" width="190" alt="Sign in screen with Byte"><br><sub><b>Welcome</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/onboarding-profile.png" width="190" alt="Tell us about you"><br><sub><b>About you</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/guide.png" width="190" alt="App tour"><br><sub><b>App tour</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/home.png" width="190" alt="Home"><br><sub><b>Home</b></sub></td></tr></table>

### Learn

Every lesson is a short chat. Byte explains an idea, then a **quick check** appears. You answer it before you can continue, so the idea sticks. Modules end with a quiz and a badge.

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/learn.png" width="190" alt="Learn tab"><br><sub><b>Courses</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/course.png" width="190" alt="Linux Terminal course"><br><sub><b>Course map</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/lesson-idea.png" width="190" alt="Lesson idea"><br><sub><b>The idea</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/lesson-check.png" width="190" alt="Quick check"><br><sub><b>Quick check</b></sub></td></tr></table>

Five courses: **Linux Terminal** (40 lessons), **Servers and the Web** (11), **On-Call** (11), **System Design** (16) and **Build Your First Website** (12).

### Labs: do it for real

The Labs tab holds every hands-on challenge as one big card, with a **Core subjects** section for Computer Networks, DBMS and Operating Systems. The System Design Lab is the headline.

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/labs.png" width="190" alt="Labs tab"><br><sub><b>Labs</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/design.png" width="190" alt="System Design Lab"><br><sub><b>System Design</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/design-start.png" width="190" alt="Results Day"><br><sub><b>Results Day</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/rca.png" width="190" alt="RCA Arena"><br><sub><b>RCA Arena</b></sub></td></tr></table>

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/dsa-map.png" width="190" alt="DSA Quest map"><br><sub><b>DSA Quest</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/dsa-problem.png" width="190" alt="DSA problem"><br><sub><b>Problem</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/hunt.png" width="190" alt="Kurinji Key Hunt"><br><sub><b>Key Hunt</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/ide.png" width="190" alt="Code editor"><br><sub><b>Code editor</b></sub></td></tr></table>

**Core subjects and SQL Quest.** Computer Networks, DBMS and Operating Systems each have their own lab, with more challenges marked coming soon. SQL Quest teaches SQL on real tables, in the style of DSA Quest. The engine is SQLite compiled to WebAssembly, so queries run on the phone and add nothing to the AWS bill.

<table width="100%"><tr>
<td align="center" width="25%"><img src="docs/screenshots/labs-core.png" width="190" alt="Core subjects on the Labs tab"><br><sub><b>Core subjects</b></sub></td>
<td align="center" width="25%"><img src="docs/screenshots/subject-dbms.png" width="190" alt="DBMS lab with a live scenario and coming soon cards"><br><sub><b>DBMS lab</b></sub></td>
<td align="center" width="25%"><img src="docs/screenshots/sql-map.png" width="190" alt="SQL Quest map"><br><sub><b>SQL Quest</b></sub></td>
<td align="center" width="25%"><img src="docs/screenshots/sql-result.png" width="190" alt="A SQL result checked against the expected rows"><br><sub><b>Checked result</b></sub></td>
</tr></table>

**On the real machines.** These two were captured from a real Linux container on AWS: the Key Hunt terminal with a key to find, and the full desktop streamed to the phone.

<table width="100%"><tr>
<td align="center" width="25%"><img src="docs/screenshots/hunt-terminal.png" width="190" alt="Key Hunt terminal on a real Linux container"><br><sub><b>Key Hunt terminal</b></sub></td>
<td align="center" width="25%"><img src="docs/screenshots/desktop-real.png" width="190" alt="Real Linux desktop streamed to a phone"><br><sub><b>Linux desktop</b></sub></td>
<td align="center" width="25%"><img src="docs/screenshots/web-editor.png" width="190" alt="Web Lab editor"><br><sub><b>Web Lab editor</b></sub></td>
<td align="center" width="25%"><img src="docs/screenshots/web-preview.png" width="190" alt="Web Lab live preview"><br><sub><b>Live preview</b></sub></td>
</tr></table>

### Rewards that explain themselves

The Me tab says what XP, coins, badges and streaks are for, and links each one to its screen.

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/me.png" width="190" alt="Me tab"><br><sub><b>Me</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/progress.png" width="190" alt="Progress and quests"><br><sub><b>Progress</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/shop.png" width="190" alt="Shop"><br><sub><b>Shop</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/achievements.png" width="190" alt="Achievements"><br><sub><b>Achievements</b></sub></td></tr></table>

### Certificates, profile card and more

- **Certificates.** Finish a lab or a whole course and you get one, with an ID and a QR code that opens a public page proving it is real. Modules earn badges.
- **Profile card.** A live image link for your GitHub README: name, avatar, rank and progress, never your college, year, bio or email.
- **Settings, privacy and the app tour** live under Me.

<table width="100%"><tr>
<td align="center" valign="middle" width="70%"><img src="docs/certificate-lab.png" width="440" alt="A verified Uptime lab certificate with an ID and a QR code"><br><sub><b>A real lab certificate, issued by the live app</b></sub></td>
<td align="center" valign="middle" width="30%"><img src="docs/screenshots/profile-card.png" width="150" alt="Profile card screen"><br><sub><b>Profile card</b></sub></td>
</tr></table>

### Home screen widgets

Four native widgets keep the habit in sight. They are built with `expo-widgets` (SwiftUI on iOS, Jetpack Compose on Android) and refresh whenever progress changes.

<table width="100%"><tr>
<td align="center" width="25%"><img src="docs/widget-streak.png" width="150" alt="Streak widget"><br><sub><b>Streak</b></sub></td>
<td align="center" width="25%"><img src="docs/widget-profile.png" width="150" alt="Profile widget"><br><sub><b>Profile</b></sub></td>
<td align="center" width="25%"><img src="docs/widget-continue.png" width="230" alt="Continue learning widget"><br><sub><b>Continue</b></sub></td>
<td align="center" width="25%"><img src="docs/widget-heatmap.png" width="230" alt="Learning heatmap widget"><br><sub><b>Heatmap</b></sub></td>
</tr></table>

<sub>Widget images are previews rendered from the same layouts. Widgets are native, so install the Android APK to see them. Expo Go does not show them.</sub>

## What early users said

We tested Uptime with around **25 students**, and many of them tried the app themselves. This is a summary of the feedback, paraphrased:

- **People liked the concept**: making technical learning accessible directly from a phone. Many of us have laptops, but most of the time we do not want to open one just to try something.
- **Enthusiasts can have fun every day** with the interactive labs, coding tools and structured learning paths.
- **The hands-on approach suits beginners**, who do not have to set anything up.
- **Testers called it an innovative way** to put learning right in your hands, and said the hands-on experience was executed very well.
- **It ran smoothly on an older phone.** One tester used an Android version older than Android 11 and did not expect it to run so smoothly. Uptime does the heavy work on AWS and streams the result.

Testing also turned up UI bugs that we fixed round by round. This is informal feedback from a small group, not a controlled study. The [Idea Brief](docs/Uptime-Idea-Brief.pdf) lists the research behind the design, with links.

## What makes it different

- **You run it, you do not read about it.** The Linux machine is a real container. The design lab runs a live site on Postgres, Redis, Nginx and app servers, which students break and fix while a simulated crowd uses it, and the score comes from real measurements.
- **Learning that sticks.** Content, then a question, then content, then a question. A wrong answer gets one more try and an explanation. Every module ends with a quiz and a badge.
- **Built for a phone.** Four labelled tabs, big tap targets, command chips, a keys bar and a layout that works one handed.
- **A reason to return.** Daily quests, streaks, a shop and verified certificates, all explained inside the app.
- **Safe and cheap by design.** Lab sessions are capped, student code runs with no internet, and the expensive test bench only runs while someone uses it.
- **Built from research.** Active learning, testing, spaced practice, productive failure, mobile learning and gamification all shaped the design. See the [Idea Brief](docs/Uptime-Idea-Brief.pdf).

## Built on AWS

One CloudFormation (SAM) stack in `ap-south-1` (Mumbai), defined in [`backend/template.yaml`](backend/template.yaml) and deployed with [`backend/deploy.sh`](backend/deploy.sh). The app is React Native with Expo, so one codebase runs on iOS, Android and the web.

```mermaid
flowchart LR
    student(["Student<br/>phone or browser"])

    subgraph signin["1. Sign in"]
        direction TB
        cognito["Amazon Cognito"]
        google["Google"]
        cognito --- google
    end

    subgraph web["2. App delivery"]
        direction TB
        cf["CloudFront"]
        webS3[("S3<br/>web app")]
        cf --> webS3
    end

    subgraph backend["3. Backend"]
        direction TB
        apigw["API Gateway<br/>JWT authorizer"]
        stateFn["State"]
        labFn["Lab"]
        codeFn["Code and judge"]
        sitesFn["Sites"]
        cardFn["Cards and certificates"]
        designFn["Design"]
        apigw --> stateFn
        apigw --> labFn
        apigw --> codeFn
        apigw --> sitesFn
        apigw --> cardFn
        apigw --> designFn
    end

    subgraph targets["4. Where the work happens"]
        direction TB
        ddb[("DynamoDB<br/>progress, certificates")]
        labTask["Linux lab<br/>ECS Fargate"]
        runner["Code runner<br/>Lambda, no internet"]
        sitesS3[("S3<br/>student sites, cards")]
        bench["Design bench<br/>EC2 + Docker"]
    end

    gateway["Terminal and desktop<br/>gateway on Fargate"]

    student --> signin
    student --> web
    student --> apigw
    cf -->|"live terminal, desktop"| gateway --> labTask

    stateFn --> ddb
    cardFn --> ddb
    cardFn --> sitesS3
    labFn --> labTask
    codeFn --> runner
    sitesFn --> sitesS3
    designFn --> bench

    classDef user fill:#F29B5B,stroke:#B5602B,color:#1d1d20
    classDef aws fill:#EFEAFF,stroke:#7C79E0,color:#1d1d20
    classDef store fill:#FFF3D6,stroke:#C9A227,color:#1d1d20
    class student user
    class cognito,google,cf,apigw,stateFn,labFn,codeFn,sitesFn,cardFn,designFn,labTask,runner,bench,gateway aws
    class webS3,ddb,sitesS3 store
```

| Layer | What we use | What it does |
| --- | --- | --- |
| **App** | React Native 0.88, Expo SDK 58, Expo Router, TypeScript | One app for iOS, Android and web, with a custom design system and the Byte mascot |
| **Code editor** | CodeMirror 6 in a WebView | A real editor on a phone, bundled so it works offline |
| **On-device code** | JavaScript natively, Python through Pyodide | Runs small programs without a network |
| **Widgets** | `expo-widgets` with SwiftUI and Jetpack Compose | Four home screen widgets that refresh as progress changes |
| **Sign-in** | Amazon Cognito with Google | OAuth sign-in. No passwords stored. Issues the token every API call carries |
| **API** | API Gateway (HTTP API) with a JWT authorizer | One front door, so only signed-in students reach the backend |
| **Backend** | AWS Lambda (Node.js 22, arm64) | State, Lab, Code and judge, Sites, Cards and certificates, and Design functions |
| **Database** | Amazon DynamoDB (on demand) | Each student's progress, XP, streak, heatmap, quests, and issued certificates |
| **Linux lab** | ECS on Fargate, Debian with XFCE, noVNC, Application Load Balancer | A private Linux computer per student, streamed to the phone, deleted after the session |
| **Code sandbox** | Lambda in a VPC with no internet route | Runs JavaScript, Python, C, C++ and Java safely, and never sees the hidden tests |
| **System design bench** | EC2 with Docker, Postgres, Redis and Nginx | The live systems students break and fix. Starts on demand and stops when idle |
| **Hosting** | S3 and CloudFront | HTTPS delivery of the web app, live lab streaming, and student sites on their own domain |
| **Containers and secrets** | Amazon ECR, AWS Secrets Manager | Lab, gateway and runner images, and the token shared with the design bench |
| **Infrastructure as code** | AWS CloudFormation through AWS SAM | Describes and deploys everything above |

**How a lab session works**

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant A as API Gateway
    participant L as Lab Lambda
    participant E as ECS Fargate
    participant G as Gateway
    S->>A: Start virtual lab (JWT)
    A->>L: Forward the request (JWT already verified)
    L->>L: Check session limits
    L->>E: Run a new lab task
    E-->>L: Task is ready
    L-->>S: Session id
    S->>G: Open terminal or desktop through CloudFront
    G->>E: Stream to the student's container
    S->>A: Check my work
    A->>L: Run the verify check in the container
    L-->>S: Pass or fail, with XP
    Note over E: Container is deleted at the end of the session
```


**How progress and certificates are saved**

```mermaid
flowchart LR
    play["Student learns something"] --> local["Saved on the device first<br/>works offline"]
    local --> sync{"Signed in?"}
    sync -->|"Yes"| put["PUT /me/state"]
    put --> ddb[("DynamoDB<br/>USER#id, STATE")]
    sync -->|"No"| keep["Stays on the device"]
    login["Sign in on a new phone"] --> get["GET /me/state"]
    get --> ddb
    get --> merge["Merged into the app"]
    done["Finishes a lab or course"] --> cert["POST /me/certificate"]
    cert --> check{"Saved progress<br/>agrees?"}
    ddb --> check
    check -->|"Yes"| record[("DynamoDB<br/>CERT#id")]
    qr["QR code scanned"] --> verify["GET /verify/id"]
    verify --> record
```

Progress is saved on the device first, so the app works on a weak connection. When the student is signed in, the same snapshot goes to DynamoDB, and signing in on another phone brings it back. A certificate is only issued when the saved progress shows the lab or course is really finished, and anyone can check it from its QR code.

**Scale, cost and safety**

- **Scale.** API Gateway, Lambda and DynamoDB on-demand bill per request, so there is nothing to size or patch. The web app is static files on S3 behind CloudFront. Lab computers are Fargate tasks, one per student, so capacity grows by running more tasks.
- **Cost.** A lab stops after 30 minutes, or after 10 idle minutes, and every container is deleted when its session ends. The design bench is one on-demand EC2 machine that stops when idle. The numbers are in the table below.

| Measure | Before GST | With 18% GST |
| --- | --- | --- |
| One full 30-minute Linux lab session | ₹1.64 | ₹1.93 |
| 1,000 full sessions | ₹1,639 | ₹1,934 |
| Shared always-on parts (gateway, load balancer), per 30 days | ₹3,096 | ₹3,653 |
| All-in cost per session at 1,000 sessions a month | ₹4.74 | |
| All-in cost per session at 5,000 sessions a month | ₹2.26 | |

One lab computer is an ARM Fargate task in Mumbai (1 vCPU, 2 GB, a public IP) at ₹3.17 an hour, so any other length costs ₹3.17 × billed minutes ÷ 60. Prices are AWS on-demand list prices at ₹93.15 per US dollar, with no free tier or credits. The System Design Lab bench and the app's other AWS services are not included. The full breakdown is in the [Build Summary](docs/Uptime-Build-Summary.pdf).
- **Safety.** Every API call is checked by a JWT authorizer. Student programs run in a Lambda with no internet route and a role that can only write logs. Published sites live on their own CloudFront domain with a strict content policy, so a student page can never read the app's data. Buckets are private and only readable through CloudFront.

## Try it

| You have | Do this |
| --- | --- |
| Any browser | [Open the live app](https://d3vphkmxw5h4ug.cloudfront.net) and sign in with Google |
| An Android phone | [Download the APK](https://expo.dev/accounts/itzprodhosh/projects/learning-app/builds/42f3f8ed-117f-4fee-a83b-5e70f9b4a3e7), open it and allow installs from unknown sources |
| An iPhone | Install **Expo Go**, run `npx expo start` on a computer, scan the QR code |
| A computer | `npm install`, then `npx expo start`, and press `w` |

Sign in with **Google**. Every account starts at zero, and progress is saved to your account in DynamoDB, so it follows you to any phone or laptop. The live Linux lab, Key Hunt rooms and System Design Lab run on AWS for signed-in students.

```bash
npm install
npx expo start      # press w for web, i for iOS, a for Android, or scan with Expo Go
npx expo lint       # lint
npx tsc --noEmit    # typecheck
```

To build your own APK: `npx eas-cli@latest build -p android --profile preview`. The AWS stack is described in [`backend/template.yaml`](backend/template.yaml) and deployed with `backend/deploy.sh`. The web app goes out with `backend/deploy-web.sh`.

## Project structure

```
backend/          CloudFormation template, Lambda code, lab, gateway and runner images
lab-server/       Local Docker Lab API for development
src/
  app/            Screens and navigation (Expo Router): tabs, labs, lessons, guide, settings
  components/     Shared UI, lesson blocks, the Byte mascot and lab sticker art
  data/           Courses, lesson text and quick checks, quizzes, DSA problems, achievements
  services/       Service contracts, with mock, local and AWS implementations
  state/          App store: progress, XP, streak, heatmap history, cloud sync
  widgets/        Home screen widgets (iOS and Android)
  theme/          Design tokens
docs/             Screenshots, widget previews and planning notes
```

## Business model

Learning stays free. The part that costs money to run is the hosted Linux computer, so that is the part we charge for. These are proposed India launch prices; the full model is in [revenue model.md](revenue%20model.md).

| Plan | Price | Includes |
| --- | --- | --- |
| **Free** | ₹0 | The whole learning catalog (lessons, quizzes, on-device practice) and 1 hosted Linux session every month. Optional rewarded ads and labelled sponsor placements, never inside learning activities |
| **Student Plus** | ₹149 a month | 8 hosted Linux sessions every billing month (up to 4 hours), ad-free |
| **Lab Pack** | ₹49 one time | 4 extra sessions, valid for 90 days |
| **Classroom Pilot** | ₹15,000 for 8 weeks | 400 shared sessions for up to 50 learners, a weekly progress report and scheduled lab time, ad-free. Schools, NGOs and companies can sponsor a cohort |

Each offer covers its own AWS cost, using the lab cost model above (a full 30-minute session is about ₹1.64 before GST):

| Offer | Proceeds after tax and fees | Linux cost at full usage | Headroom |
| --- | --- | --- | --- |
| Student Plus | ₹107.33 | ₹37.88 for 8 sessions | ₹69.45 |
| Lab Pack | ₹35.30 | ₹18.94 for 4 sessions | ₹16.36 |
| Classroom Pilot | ₹12,711.86 | ₹6,847.50 for 400 sessions and two months of shared infrastructure | ₹5,864.37 |

In a month with 100 Student Plus subscribers using all eight sessions and 200 free sessions, proceeds are ₹10,733 against a Linux bill of ₹4,735 before GST, leaving ₹5,998. We budget ₹0 from ads. The System Design Lab (EC2) and hosted core subject activities need their own cost model, which we will measure in the first paid pilot.

## Where we go next

Uptime is built and in use. We are planning to connect with colleges and ease Uptime into their curriculum, working with teachers on courses, teaching and evaluation, and we will keep evolving the product with feedback from students and teachers.

## Team

<!-- team:start -->
<div align="center">

<img src="docs/team.png" alt="Team Stack Wars: Yashwant Gokul, Prodhosh VS, Sri Saidhakshini and Gowreesh VT" width="900">

</div>
<!-- team:end -->

---

<div align="center">

**Uptime**. Because everyone should get to touch a real computer.

</div>
